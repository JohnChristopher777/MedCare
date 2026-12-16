import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAppStore } from '../../store';
import { Users, Clock, FileText, Activity, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { appointmentService } from '../../services/appointmentService';
import type { Appointment } from '../../services/appointmentService';
import { useEffect, useState } from 'react';
import { labService } from '../../services/labService';
import type { LabRequest } from '../../services/labService';

export const DoctorDashboard = () => {
  const { user, userHospitalId } = useAppStore();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [labResults, setLabResults] = useState<LabRequest[]>([]);

  useEffect(() => {
    if (!user?.uid || !userHospitalId) return;
    return appointmentService.subscribeDoctorAppointments(user.uid, userHospitalId, (data) => {
      setAppointments(data);
      setLoading(false);
    });
  }, [user, userHospitalId]);

  useEffect(() => {
    if (!userHospitalId) return;
    return labService.subscribeCompletedReports(userHospitalId, setLabResults);
  }, [userHospitalId]);

  const today = new Date().toISOString().split('T')[0];
  const todaysAppointments = appointments.filter(a => a.date === today);
  const pendingConsults = todaysAppointments.filter(a => a.status === 'booked' || a.status === 'waiting');
  const completedToday = todaysAppointments.filter(a => a.status === 'completed');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">Dr. {user?.displayName?.split(' ')[0] || 'Doctor'}</h1>
          <p className="text-text-secondary mt-1">Here is your daily overview and schedule.</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Link to="/doctor/settings"><Button variant="outline">Manage availability</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mr-4">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Today's Patients</p>
            <p className="text-2xl font-bold font-heading">{todaysAppointments.length}</p>
          </div>
        </Card>
        
        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-warning/10 text-warning rounded-xl flex items-center justify-center mr-4">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Pending Consults</p>
            <p className="text-2xl font-bold font-heading">{pendingConsults.length}</p>
          </div>
        </Card>

        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-success/10 text-success rounded-xl flex items-center justify-center mr-4">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Lab Results Ready</p>
            <p className="text-2xl font-bold font-heading">{labResults.length}</p>
          </div>
        </Card>

        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-danger/10 text-danger rounded-xl flex items-center justify-center mr-4">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Completed Today</p>
            <p className="text-2xl font-bold font-heading">{completedToday.length}</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Today's Schedule */}
        <Card className="lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-text-primary">Today's Schedule</h2>
            <Link to="/doctor/calendar" className="text-sm text-primary font-medium hover:underline">View Calendar</Link>
          </div>
          <div className="space-y-4">
            {loading ? (
              <p className="text-text-secondary p-4">Loading schedule...</p>
            ) : todaysAppointments.length === 0 ? (
              <p className="text-text-secondary p-4">No appointments scheduled for today.</p>
            ) : (
              todaysAppointments.map((appt) => (
                <div key={appt.id} className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 rounded-xl border border-border ${appt.status === 'completed' ? 'opacity-60' : ''}`}>
                  <div className="flex items-center mb-3 sm:mb-0">
                    <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold mr-4 uppercase">
                      {appt.patientName.substring(0, 2)}
                    </div>
                    <div>
                      <h3 className="font-bold text-text-primary">{appt.patientName}</h3>
                      <p className="text-xs text-text-secondary">{appt.reason || 'General consult'} · {appt.status}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium flex items-center text-text-secondary">
                      <Clock className="w-4 h-4 mr-1" /> {appt.time}
                    </span>
                    {appt.status !== 'completed' ? (
                      <Link to={`/doctor/consultation?patient=${encodeURIComponent(appt.patientId)}&name=${encodeURIComponent(appt.patientName)}`}>
                        <Button size="sm">Start Consult</Button>
                      </Link>
                    ) : (
                      <Link to={`/doctor/consultation?patient=${encodeURIComponent(appt.patientId)}&name=${encodeURIComponent(appt.patientName)}`}>
                        <Button size="sm" variant="ghost">View notes</Button>
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Quick Actions & Recent Activity */}
        <div className="space-y-6">
          <Card>
            <h2 className="text-xl font-bold text-text-primary mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/doctor/patients" className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-border hover:bg-primary/5 hover:border-primary/30 transition-colors text-center group">
                <Users className="w-6 h-6 text-text-secondary group-hover:text-primary mb-2" />
                <span className="text-xs font-medium">Search Patient</span>
              </Link>
              <Link to="/doctor/patients" className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-border hover:bg-primary/5 hover:border-primary/30 transition-colors text-center group">
                <FileText className="w-6 h-6 text-text-secondary group-hover:text-primary mb-2" />
                <span className="text-xs font-medium">Write Note</span>
              </Link>
              <Link to="/doctor/patients" className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-border hover:bg-primary/5 hover:border-primary/30 transition-colors text-center group">
                <Activity className="w-6 h-6 text-text-secondary group-hover:text-primary mb-2" />
                <span className="text-xs font-medium">Order Labs</span>
              </Link>
              <Link to="/doctor/calendar" className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-border hover:bg-primary/5 hover:border-primary/30 transition-colors text-center group">
                <Calendar className="w-6 h-6 text-text-secondary group-hover:text-primary mb-2" />
                <span className="text-xs font-medium">Calendar</span>
              </Link>
            </div>
          </Card>
          
          <Card>
            <h2 className="text-lg font-bold text-text-primary mb-4">Recent Lab Results</h2>
            <div className="space-y-3">
              {labResults.slice(0, 3).map((result) => <div key={result.id} className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-medium">{result.patientName}</p><p className="truncate text-xs text-text-secondary">{result.testName}</p></div><Link to={`/doctor/consultation?patient=${encodeURIComponent(result.patientId)}&name=${encodeURIComponent(result.patientName)}`}><Button size="sm" variant="ghost">Review</Button></Link></div>)}
              {labResults.length === 0 && <p className="text-sm text-text-secondary">No completed lab reports yet.</p>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
