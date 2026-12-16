import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAppStore } from '../../store';
import { Calendar, Clock, FileText, Pill, Languages, ScanLine } from 'lucide-react';
import { Link } from 'react-router-dom';
import { appointmentService } from '../../services/appointmentService';
import type { Appointment } from '../../services/appointmentService';
import { prescriptionService } from '../../services/prescriptionService';
import { labService } from '../../services/labService';

export const PatientDashboard = () => {
  const { user } = useAppStore();
  const [upcomingAppt, setUpcomingAppt] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);

  const [activePrescriptions, setActivePrescriptions] = useState(0);
  const [newLabs, setNewLabs] = useState(0);

  useEffect(() => {
    if (user?.uid) {
      const unsubAppointments = appointmentService.subscribePatientAppointments(user.uid, (appointments) => {
        const today = new Date().toISOString().split('T')[0];
        const upcoming = appointments
          .filter((item) => (item.status === 'booked' || item.status === 'waiting') && item.date >= today)
          .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0];
        setUpcomingAppt(upcoming || null);
        setLoading(false);
      });
      const unsubPrescriptions = prescriptionService.subscribePatientPrescriptions(user.uid, (prescriptions) => {
        setActivePrescriptions(prescriptions.filter(p => p.status === 'pending').length);
      });

      const unsubLabs = labService.subscribePatientLabs(user.uid, (labs) => {
        setNewLabs(labs.filter(l => l.status === 'completed').length);
      });

      return () => {
        unsubAppointments();
        unsubPrescriptions();
        unsubLabs();
      };
    }
  }, [user]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">Welcome back, {user?.displayName?.split(' ')[0] || 'Patient'}!</h1>
          <p className="text-text-secondary mt-1">Here is your health overview for today.</p>
        </div>
        <div className="mt-4 md:mt-0 flex flex-wrap gap-3">
          <Link to="/patient/analysis">
            <Button variant="outline" className="border-primary/30 text-primary">NLP Record Analysis</Button>
          </Link>
          <Link to="/book">
            <Button>Book Appointment</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Upcoming Appointment */}
        <Card className="md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-text-primary">Upcoming Appointment</h2>
            <Link to="/patient/appointments" className="text-sm font-medium text-primary hover:underline">View all</Link>
          </div>
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 flex flex-col sm:flex-row items-center sm:items-start justify-between">
            {loading ? (
              <p className="text-text-secondary">Loading...</p>
            ) : upcomingAppt ? (
              <>
                <div className="flex items-start mb-4 sm:mb-0">
                  <div className="w-12 h-12 bg-primary/20 text-primary rounded-xl flex items-center justify-center mr-4">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-text-primary">{upcomingAppt.doctorName}</h3>
                    <p className="text-primary text-sm font-medium">Consultation</p>
                    <div className="flex items-center text-sm text-text-secondary mt-2">
                      <Clock className="w-4 h-4 mr-1" /> {upcomingAppt.date}, {upcomingAppt.time}
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2 w-full sm:w-auto">
                  <Link to="/patient/appointments">
                    <Button variant="outline" className="flex-1 sm:flex-none">Reschedule</Button>
                  </Link>
                  <Link to="/patient/appointments">
                    <Button className="flex-1 sm:flex-none">Manage</Button>
                  </Link>
                </div>
              </>
            ) : (
              <p className="text-text-secondary">No upcoming appointments.</p>
            )}
          </div>
        </Card>

        {/* Quick Stats */}
        <div className="space-y-6">
          <Card className="flex items-center p-4">
            <div className="w-12 h-12 bg-warning/10 text-warning rounded-xl flex items-center justify-center mr-4">
              <Pill className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-text-secondary">Active Prescriptions</p>
              <p className="text-2xl font-bold font-heading">{activePrescriptions}</p>
            </div>
          </Card>
          <Card className="flex items-center p-4">
            <div className="w-12 h-12 bg-success/10 text-success rounded-xl flex items-center justify-center mr-4">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-text-secondary">New Lab Reports</p>
              <p className="text-2xl font-bold font-heading">{newLabs}</p>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <Card>
          <h2 className="text-xl font-bold text-text-primary mb-4">Understand your documents</h2>
          <p className="text-sm leading-6 text-text-secondary">Use clear explanations as a discussion aid. Always confirm medicines, results, and next steps with your care team.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link to="/patient/analysis" className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 font-semibold text-primary hover:border-primary/40"><Languages className="h-5 w-5" /> Explain a record</Link>
            <Link to="/patient/scan" className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 font-semibold text-primary hover:border-primary/40"><ScanLine className="h-5 w-5" /> Scan prescription</Link>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-bold text-text-primary mb-4">Latest updates</h2>
          <div className="space-y-4 text-sm">
            {upcomingAppt && <div className="flex items-start gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" /><div><p className="font-semibold">Appointment scheduled</p><p className="mt-1 text-text-secondary">{upcomingAppt.date} at {upcomingAppt.time}</p></div></div>}
            {newLabs > 0 && <div className="flex items-start gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-success" /><div><p className="font-semibold">{newLabs} lab {newLabs === 1 ? 'report is' : 'reports are'} available</p><Link to="/patient/records" className="mt-1 inline-block font-medium text-primary">Open records</Link></div></div>}
            {activePrescriptions > 0 && <div className="flex items-start gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-warning" /><div><p className="font-semibold">{activePrescriptions} prescription {activePrescriptions === 1 ? 'is' : 'are'} being prepared</p></div></div>}
            {!upcomingAppt && newLabs === 0 && activePrescriptions === 0 && <p className="text-text-secondary">No new care updates.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
};
