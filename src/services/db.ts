import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query,
  QueryConstraint
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export const dbService = {
  // Generic Get Document
  getDoc: async <T>(colName: string, id: string): Promise<T | null> => {
    const docRef = doc(db, colName, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as T;
    }
    return null;
  },

  // Generic Get Collection
  getCollection: async <T>(colName: string, ...queryConstraints: QueryConstraint[]): Promise<T[]> => {
    const colRef = collection(db, colName);
    const q = query(colRef, ...queryConstraints);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as T);
  },

  // Generic Create/Set Document
  setDoc: async (colName: string, id: string, data: any) => {
    const docRef = doc(db, colName, id);
    await setDoc(docRef, { ...data, updatedAt: new Date().toISOString() }, { merge: true });
  },

  // Generic Update Document
  updateDoc: async (colName: string, id: string, data: any) => {
    const docRef = doc(db, colName, id);
    await updateDoc(docRef, { ...data, updatedAt: new Date().toISOString() });
  },

  // Generic Delete Document
  deleteDoc: async (colName: string, id: string) => {
    const docRef = doc(db, colName, id);
    await deleteDoc(docRef);
  }
};
