import { db } from '../lib/firebase';
import { collection, addDoc, updateDoc, doc, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { getBlob, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../lib/firebase';

export interface LabRequest {
  id?: string;
  hospitalId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  testName: string;
  status: 'pending' | 'completed';
  reportUrl?: string;
  reportPath?: string;
  createdAt: string;
  completedAt?: string;
}

const LABS_COLLECTION = 'laboratory';

export const labService = {
  // Create a new lab request
  async createRequest(data: Omit<LabRequest, 'id' | 'createdAt' | 'status'>) {
    const docRef = await addDoc(collection(db, LABS_COLLECTION), {
      ...data,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  },

  // Upload report and mark completed
  async uploadReport(id: string, reportPath: string) {
    const docRef = doc(db, LABS_COLLECTION, id);
    await updateDoc(docRef, {
      status: 'completed',
      reportPath,
      completedAt: new Date().toISOString()
    });
  },

  async uploadReportFile(request: LabRequest, file: File) {
    if (!request.id) throw new Error('The lab request ID is missing.');
    if (file.type !== 'application/pdf') throw new Error('Lab reports must be PDF files.');
    if (file.size > 10 * 1024 * 1024) throw new Error('The report must be smaller than 10 MB.');
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const fileRef = ref(storage, `reports/${request.hospitalId}/${request.id}/${Date.now()}-${safeName}`);
    await uploadBytes(fileRef, file, { contentType: 'application/pdf' });
    await this.uploadReport(request.id, fileRef.fullPath);
  },

  async getReportObjectUrl(reportPath: string) {
    const blob = await getBlob(ref(storage, reportPath));
    return URL.createObjectURL(blob);
  },

  // Subscribe to pending requests
  subscribePendingRequests(hospitalId: string, callback: (requests: LabRequest[]) => void) {
    const q = query(
      collection(db, LABS_COLLECTION),
      where('hospitalId', '==', hospitalId),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'asc')
    );

    return onSnapshot(q, (snapshot) => {
      const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LabRequest));
      callback(requests);
    });
  },

  // Subscribe to completed reports
  subscribeCompletedReports(hospitalId: string, callback: (requests: LabRequest[]) => void) {
    const q = query(
      collection(db, LABS_COLLECTION),
      where('hospitalId', '==', hospitalId),
      where('status', '==', 'completed'),
      orderBy('completedAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LabRequest));
      callback(requests);
    });
  },

  // Subscribe to all labs for a specific patient
  subscribePatientLabs(patientId: string, callback: (requests: LabRequest[]) => void) {
    const q = query(
      collection(db, LABS_COLLECTION),
      where('patientId', '==', patientId),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LabRequest));
      callback(requests);
    });
  }
};
