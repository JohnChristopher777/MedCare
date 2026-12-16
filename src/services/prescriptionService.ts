import { db } from '../lib/firebase';
import { collection, addDoc, updateDoc, doc, query, where, orderBy, onSnapshot } from 'firebase/firestore';

export interface PrescriptionItem {
  med: string;
  dose: string;
  freq: string;
}

export interface Prescription {
  id?: string;
  hospitalId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  items: PrescriptionItem[];
  status: 'pending' | 'issued';
  createdAt: string;
}

const PRESCRIPTIONS_COLLECTION = 'prescriptions';

export const prescriptionService = {
  // Create a new prescription
  async createPrescription(data: Omit<Prescription, 'id' | 'createdAt' | 'status'>) {
    const docRef = await addDoc(collection(db, PRESCRIPTIONS_COLLECTION), {
      ...data,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  },

  // Mark a prescription as issued (used by pharmacy)
  async issuePrescription(id: string) {
    const docRef = doc(db, PRESCRIPTIONS_COLLECTION, id);
    await updateDoc(docRef, { status: 'issued' });
  },

  // Subscribe to all pending prescriptions (used by pharmacy)
  subscribePendingPrescriptions(hospitalId: string, callback: (prescriptions: Prescription[]) => void) {
    const q = query(
      collection(db, PRESCRIPTIONS_COLLECTION),
      where('hospitalId', '==', hospitalId),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'asc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const prescriptions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Prescription));
      callback(prescriptions);
    });
  },
  
  // Subscribe to patient's history
  subscribePatientPrescriptions(patientId: string, callback: (prescriptions: Prescription[]) => void) {
    const q = query(
      collection(db, PRESCRIPTIONS_COLLECTION),
      where('patientId', '==', patientId),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const prescriptions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Prescription));
      callback(prescriptions);
    });
  }
};
