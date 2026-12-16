import { db } from '../lib/firebase';
import { collection, addDoc, updateDoc, doc, query, where, orderBy, onSnapshot } from 'firebase/firestore';

export interface Bill {
  id?: string;
  hospitalId: string;
  patientId: string;
  patientName: string;
  amount: number;
  description: string;
  status: 'pending' | 'paid' | 'overdue';
  createdAt: string;
  dueDate: string;
  paidAt?: string;
  paymentMethod?: string;
}

const BILLING_COLLECTION = 'billing';

export const billingService = {
  // Create a new bill
  async createBill(data: Omit<Bill, 'id' | 'createdAt' | 'status'>) {
    const docRef = await addDoc(collection(db, BILLING_COLLECTION), {
      ...data,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  },

  // Mark a bill as paid
  async payBill(id: string, paymentMethod: string) {
    const docRef = doc(db, BILLING_COLLECTION, id);
    await updateDoc(docRef, { 
      status: 'paid',
      paymentMethod,
      paidAt: new Date().toISOString()
    });
  },

  // Subscribe to patient's bills
  subscribePatientBills(patientId: string, callback: (bills: Bill[]) => void) {
    const q = query(
      collection(db, BILLING_COLLECTION),
      where('patientId', '==', patientId),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const bills = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bill));
      callback(bills);
    });
  },

  // Subscribe to all bills (for Admin)
  subscribeAllBills(hospitalId: string, callback: (bills: Bill[]) => void) {
    const q = query(
      collection(db, BILLING_COLLECTION),
      where('hospitalId', '==', hospitalId),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const bills = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bill));
      callback(bills);
    });
  }
};
