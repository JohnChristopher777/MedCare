import { db } from '../lib/firebase';
import { collection, addDoc, updateDoc, doc, getDocs, query, where, orderBy, onSnapshot } from 'firebase/firestore';

export interface Appointment {
  id?: string;
  hospitalId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'booked' | 'waiting' | 'in-consultation' | 'completed' | 'cancelled';
  token?: string;
  reason?: string;
  createdAt: string;
}

const APPOINTMENTS_COLLECTION = 'appointments';

export const appointmentService = {
  // Create a new appointment
  async createAppointment(data: Omit<Appointment, 'id' | 'createdAt'>) {
    const docRef = await addDoc(collection(db, APPOINTMENTS_COLLECTION), {
      ...data,
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  },

  // Update appointment status
  async updateStatus(id: string, status: Appointment['status']) {
    const docRef = doc(db, APPOINTMENTS_COLLECTION, id);
    await updateDoc(docRef, { status });
  },

  // Cancel appointment
  async cancelAppointment(id: string) {
    const docRef = doc(db, APPOINTMENTS_COLLECTION, id);
    await updateDoc(docRef, { status: 'cancelled' });
  },

  // Reschedule appointment
  async rescheduleAppointment(id: string, newDate: string, newTime: string) {
    const docRef = doc(db, APPOINTMENTS_COLLECTION, id);
    await updateDoc(docRef, { date: newDate, time: newTime, status: 'booked' });
  },

  // Get all appointments for a specific doctor
  async getDoctorAppointments(doctorId: string, hospitalId: string) {
    const q = query(
      collection(db, APPOINTMENTS_COLLECTION),
      where('doctorId', '==', doctorId),
      where('hospitalId', '==', hospitalId),
      orderBy('date', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
  },

  subscribeDoctorAppointments(doctorId: string, hospitalId: string, callback: (appointments: Appointment[]) => void) {
    const q = query(collection(db, APPOINTMENTS_COLLECTION), where('doctorId', '==', doctorId), where('hospitalId', '==', hospitalId), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => callback(snapshot.docs.map(item => ({ id: item.id, ...item.data() } as Appointment))), (error) => {
      console.error('Doctor appointment subscription failed', error);
      callback([]);
    });
  },

  // Get all appointments for a patient
  async getPatientAppointments(patientId: string) {
    const q = query(
      collection(db, APPOINTMENTS_COLLECTION),
      where('patientId', '==', patientId),
      orderBy('date', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
  },

  // Subscribe to real-time patient appointments
  subscribePatientAppointments(patientId: string, callback: (appointments: Appointment[]) => void) {
    const q = query(
      collection(db, APPOINTMENTS_COLLECTION),
      where('patientId', '==', patientId),
      orderBy('date', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const appointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
      callback(appointments);
    }, (err) => {
      console.warn("Patient appointments snapshot listener fallback:", err);
      callback([]);
    });
  },

  // Subscribe to live queue for a specific day (used by reception)
  subscribeLiveQueue(date: string, hospitalId: string, callback: (appointments: Appointment[]) => void) {
    const q = query(
      collection(db, APPOINTMENTS_COLLECTION),
      where('hospitalId', '==', hospitalId),
      where('date', '==', date),
      orderBy('time', 'asc')
    );

    return onSnapshot(q, (snapshot) => {
      const appointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
      callback(appointments);
    });
  }
};
