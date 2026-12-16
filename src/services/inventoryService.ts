import { db } from '../lib/firebase';
import { collection, updateDoc, doc, query, where, orderBy, onSnapshot } from 'firebase/firestore';

export interface Medicine {
  id?: string;
  hospitalId: string;
  name: string;
  stock: number;
  status: 'ok' | 'low' | 'critical';
  updatedAt: string;
}

const INVENTORY_COLLECTION = 'inventory';

export const inventoryService = {
  // Update stock level
  async updateStock(id: string, newStock: number) {
    const docRef = doc(db, INVENTORY_COLLECTION, id);
    let status = 'ok';
    if (newStock <= 10) status = 'critical';
    else if (newStock <= 50) status = 'low';

    await updateDoc(docRef, { 
      stock: newStock,
      status,
      updatedAt: new Date().toISOString()
    });
  },

  // Subscribe to all inventory
  subscribeInventory(hospitalId: string, callback: (inventory: Medicine[]) => void) {
    const q = query(
      collection(db, INVENTORY_COLLECTION),
      where('hospitalId', '==', hospitalId),
      orderBy('name', 'asc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const inventory = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Medicine));
      callback(inventory);
    });
  }
};
