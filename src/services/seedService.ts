import { db } from '../lib/firebase';
import { doc, setDoc, getDocs, collection } from 'firebase/firestore';
import { appointmentService } from './appointmentService';
import { prescriptionService } from './prescriptionService';
import { labService } from './labService';

export const seedDatabase = async () => {
  try {
    // 1. Seed Inventory
    const inventorySnapshot = await getDocs(collection(db, 'inventory'));
    if (inventorySnapshot.empty) {
      await setDoc(doc(db, 'inventory', 'MED-001'), { hospitalId: 'medplus-main', name: 'Amoxicillin 500mg', stock: 120, status: 'ok', updatedAt: new Date().toISOString() });
      await setDoc(doc(db, 'inventory', 'MED-002'), { hospitalId: 'medplus-main', name: 'Lisinopril 10mg', stock: 15, status: 'low', updatedAt: new Date().toISOString() });
      await setDoc(doc(db, 'inventory', 'MED-003'), { hospitalId: 'medplus-main', name: 'Metformin 500mg', stock: 50, status: 'ok', updatedAt: new Date().toISOString() });
      await setDoc(doc(db, 'inventory', 'MED-004'), { hospitalId: 'medplus-main', name: 'Ibuprofen 400mg', stock: 2, status: 'critical', updatedAt: new Date().toISOString() });
    }

    // 2. Seed Appointments
    const apptsSnapshot = await getDocs(collection(db, 'appointments'));
    if (apptsSnapshot.empty) {
      await appointmentService.createAppointment({
        hospitalId: 'medplus-main',
        patientId: 'PAT-1',
        patientName: 'John Doe',
        doctorId: 'DOC-1',
        doctorName: 'Dr. Sarah Jenkins',
        date: new Date().toISOString().split('T')[0],
        time: '10:00',
        status: 'waiting',
        token: 'A-101'
      });
      await appointmentService.createAppointment({
        hospitalId: 'medplus-main',
        patientId: 'PAT-2',
        patientName: 'Alice Smith',
        doctorId: 'DOC-2',
        doctorName: 'Dr. Michael Chen',
        date: new Date().toISOString().split('T')[0],
        time: '10:15',
        status: 'in-consultation',
        token: 'A-102'
      });
    }

    // 3. Seed Prescriptions
    const rxSnapshot = await getDocs(collection(db, 'prescriptions'));
    if (rxSnapshot.empty) {
      await prescriptionService.createPrescription({
        hospitalId: 'medplus-main',
        patientId: 'PAT-1',
        patientName: 'John Doe',
        doctorId: 'DOC-1',
        doctorName: 'Dr. Sarah Jenkins',
        items: [{ med: 'Amoxicillin 500mg', dose: '1 pill', freq: 'Twice daily' }]
      });
    }

    // 4. Seed Lab Requests
    const labSnapshot = await getDocs(collection(db, 'laboratory'));
    if (labSnapshot.empty) {
      await labService.createRequest({
        hospitalId: 'medplus-main',
        patientId: 'PAT-2',
        patientName: 'Alice Smith',
        doctorId: 'DOC-2',
        doctorName: 'Dr. Michael Chen',
        testName: 'Complete Blood Count (CBC)'
      });
    }

    // 5. Seed Doctors
    const doctorsSnapshot = await getDocs(collection(db, 'doctors'));
    if (doctorsSnapshot.empty) {
      await setDoc(doc(db, 'doctors', 'DOC-1'), {
        name: 'Dr. Sarah Jenkins',
        specialty: 'Cardiology',
        experience: 15,
        rating: 4.9,
        reviews: 124,
        image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
        available: true,
        createdAt: new Date().toISOString()
      });
      await setDoc(doc(db, 'doctors', 'DOC-2'), {
        name: 'Dr. Michael Chen',
        specialty: 'Neurology',
        experience: 12,
        rating: 4.8,
        reviews: 98,
        image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400',
        available: true,
        createdAt: new Date().toISOString()
      });
    }

    // 6. Seed Blogs
    const blogsSnapshot = await getDocs(collection(db, 'blogs'));
    if (blogsSnapshot.empty) {
      await setDoc(doc(db, 'blogs', 'BLOG-1'), {
        title: 'The Future of Telemedicine',
        excerpt: 'How digital health is transforming patient care in the modern era.',
        content: 'Telemedicine has grown exponentially in recent years. By leveraging digital tools, we can now offer remote consultations, continuous monitoring, and quick AI triaging. Med+ is at the forefront of this revolution.',
        author: 'Dr. Sarah Jenkins',
        category: 'Technology',
        readTime: '5 min read',
        image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=800',
        date: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString()
      });
    }
    
    // 7. Seed Departments
    const depsSnapshot = await getDocs(collection(db, 'departments'));
    if (depsSnapshot.empty) {
      await setDoc(doc(db, 'departments', 'DEP-1'), { name: 'Cardiology', description: 'Heart and cardiovascular care.', icon: 'Activity', head: 'Dr. Sarah Jenkins' });
      await setDoc(doc(db, 'departments', 'DEP-2'), { name: 'Neurology', description: 'Brain and nervous system.', icon: 'Activity', head: 'Dr. Michael Chen' });
      await setDoc(doc(db, 'departments', 'DEP-3'), { name: 'Pediatrics', description: 'Childrens healthcare.', icon: 'Activity', head: 'Dr. John Doe' });
    }
    
    // 8. Seed Hospitals (for multi-tenant mapping)
    const hospSnapshot = await getDocs(collection(db, 'hospitals'));
    if (hospSnapshot.empty) {
      await setDoc(doc(db, 'hospitals', 'HOSP-1'), { name: 'MedCare Chennai', address: '123 Health Ave', distance: '1.8 km', hasEmergency: true, rating: 4.8, coords: { lat: 13.0827, lng: 80.2707 } });
      await setDoc(doc(db, 'hospitals', 'HOSP-2'), { name: 'City Hospital', address: '456 Central St', distance: '3.1 km', hasEmergency: false, rating: 4.5, coords: { lat: 13.0600, lng: 80.2400 } });
      await setDoc(doc(db, 'hospitals', 'HOSP-3'), { name: 'Apollo Branch', address: '789 Main Rd', distance: '4.4 km', hasEmergency: true, rating: 4.9, coords: { lat: 13.0400, lng: 80.2500 } });
    }

    return true;
  } catch (error) {
    console.error('Error seeding database:', error);
    return false;
  }
};
