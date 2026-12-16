import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAppStore } from '../store';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { labService } from '../services/labService';

export const Dashboard = () => {
  const [stats, setStats] = useState({
    patients: 0,
    doctors: 0,
    pendingLabs: 0
  });

  const { userRole, userHospitalId } = useAppStore();

  useEffect(() => {
    let usersQuery = collection(db, 'users') as any;

    // If not super_admin, we must filter by hospitalId to pass Firestore rules
    if (userRole !== 'super_admin' && userHospitalId) {
      usersQuery = query(collection(db, 'users'), where('hospitalId', '==', userHospitalId));
    } else if (userRole !== 'super_admin') {
      // If we don't have a hospital ID and aren't super admin, we can't query all users
      return;
    }

    const unsub = onSnapshot(usersQuery, (usersSnap: any) => {
      let patients = 0;
      let doctors = 0;
      usersSnap.forEach((doc: any) => {
        const data = doc.data();
        if (data.role === 'patient') patients++;
        if (data.role === 'doctor') doctors++;
      });

      setStats(prev => ({
        ...prev,
        patients,
        doctors
      }));
    }, (err) => {
      console.error("Failed to listen to dashboard stats", err);
    });

    let unsubLabs = () => {};
    if (userHospitalId) {
      unsubLabs = labService.subscribePendingRequests(userHospitalId, (requests) => {
        setStats(prev => ({
          ...prev,
          pendingLabs: requests.length
        }));
      });
    }

    return () => {
      unsub();
      unsubLabs();
    };
  }, [userRole, userHospitalId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">Welcome to Med+</h1>
          <p className="text-text-secondary mt-1">Here is what's happening at your hospital today.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">Download Report</Button>
          <Button>New Appointment</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card hoverable className="border-l-4 border-l-primary">
          <h3 className="text-lg font-medium text-text-secondary">Total Patients</h3>
          <p className="text-3xl font-bold mt-2">{stats.patients}</p>
          <p className="text-sm text-success mt-2">+Active members</p>
        </Card>
        <Card hoverable className="border-l-4 border-l-success">
          <h3 className="text-lg font-medium text-text-secondary">Available Doctors</h3>
          <p className="text-3xl font-bold mt-2">{stats.doctors}</p>
          <p className="text-sm text-text-secondary mt-2">Registered in system</p>
        </Card>
        <Card hoverable className="border-l-4 border-l-warning">
          <h3 className="text-lg font-medium text-text-secondary">Pending Lab Results</h3>
          <p className="text-3xl font-bold mt-2">{stats.pendingLabs}</p>
          <p className="text-sm text-warning mt-2">Requires attention</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 min-h-100">
          <h2 className="text-xl font-bold mb-4">Activity Overview</h2>
          <div className="h-full flex items-center justify-center text-text-secondary">
            Chart Placeholder
          </div>
        </Card>
        <Card className="min-h-100">
          <h2 className="text-xl font-bold mb-4">Upcoming Appointments</h2>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-border">
                <div>
                  <p className="font-medium">Patient Name {i}</p>
                  <p className="text-xs text-text-secondary">Cardiology • 10:30 AM</p>
                </div>
                <Button variant="ghost" size="sm">View</Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
