import { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Calendar, Clock, MapPin, CheckCircle, XCircle } from 'lucide-react';
import { useAppStore } from '../../store';
import { appointmentService } from '../../services/appointmentService';
import type { Appointment } from '../../services/appointmentService';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export const PatientAppointments = () => {
  const { user } = useAppStore();
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('upcoming');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  // Reschedule Modal State
  const [rescheduleAppt, setRescheduleAppt] = useState<Appointment | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('10:00 AM');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const unsub = appointmentService.subscribePatientAppointments(user.uid, (data) => {
      setAppointments(data);
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await appointmentService.cancelAppointment(id);
      toast.success('Appointment cancelled successfully.');
    } catch (err) {
      console.error(err);
      toast.error('Failed to cancel appointment.');
    }
  };

  const handleConfirmReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleAppt?.id || !newDate) return;

    // Check if new date is in the past
    if (new Date(`${newDate} ${newTime}`) < new Date()) {
      return toast.error('You cannot reschedule to a past date/time.');
    }

    setIsSubmitting(true);
    try {
      await appointmentService.rescheduleAppointment(rescheduleAppt.id, newDate, newTime);
      toast.success('Appointment rescheduled successfully!');
      setRescheduleAppt(null);
    } catch (err) {
      console.error(err);
      toast.error('Failed to reschedule appointment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredAppointments = appointments.filter(app => {
    if (filter === 'upcoming') return app.status === 'booked' || app.status === 'waiting' || app.status === 'in-consultation';
    if (filter === 'completed') return app.status === 'completed';
    if (filter === 'cancelled') return app.status === 'cancelled';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">My Appointments</h1>
          <p className="text-text-secondary mt-1">Manage your live upcoming, past, and cancelled consultations.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'upcoming' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => setFilter('upcoming')}
        >
          Upcoming ({appointments.filter(a => a.status === 'booked' || a.status === 'waiting').length})
        </button>
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'completed' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => setFilter('completed')}
        >
          Completed ({appointments.filter(a => a.status === 'completed').length})
        </button>
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'cancelled' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => setFilter('cancelled')}
        >
          Cancelled ({appointments.filter(a => a.status === 'cancelled').length})
        </button>
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'all' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => setFilter('all')}
        >
          All ({appointments.length})
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-text-secondary">Loading appointments...</div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.length > 0 ? (
            filteredAppointments.map(app => (
              <Card key={app.id} className="flex flex-col md:flex-row md:items-center justify-between p-6">
                <div className="flex items-start mb-4 md:mb-0">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 shrink-0 ${
                    app.status === 'completed' ? 'bg-success/10 text-success' :
                    app.status === 'cancelled' ? 'bg-danger/10 text-danger' :
                    'bg-primary/10 text-primary'
                  }`}>
                    {app.status === 'completed' ? <CheckCircle className="w-6 h-6" /> :
                     app.status === 'cancelled' ? <XCircle className="w-6 h-6" /> :
                     <Calendar className="w-6 h-6" />}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-bold text-text-primary">{app.doctorName}</h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                        app.status === 'completed' ? 'bg-success/20 text-success' :
                        app.status === 'cancelled' ? 'bg-danger/20 text-danger' :
                        'bg-primary/20 text-primary'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                    <p className="text-primary text-sm font-medium mb-2">{app.reason || 'General Consultation'}</p>

                    <div className="flex flex-wrap gap-4 text-sm text-text-secondary">
                      <span className="flex items-center"><Calendar className="w-4 h-4 mr-1" /> {app.date}</span>
                      <span className="flex items-center"><Clock className="w-4 h-4 mr-1" /> {app.time}</span>
                      <span className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" /> Hospital: {app.hospitalId || 'MedPlus Central'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(app.status === 'booked' || app.status === 'waiting') && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setRescheduleAppt(app);
                          setNewDate(app.date);
                          setNewTime(app.time);
                        }}
                      >
                        Reschedule
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-danger border-danger/30 hover:bg-danger/10"
                        onClick={() => app.id && handleCancel(app.id)}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                  {app.status === 'completed' && (
                    <Link to="/patient/records"><Button variant="outline" size="sm">View records</Button></Link>
                  )}
                </div>
              </Card>
            ))
          ) : (
            <div className="text-center py-12 text-text-secondary bg-white rounded-2xl border border-border">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-text-primary">No {filter !== 'all' ? filter : ''} appointments found.</p>
              <p className="text-xs text-text-secondary mt-1">Book an appointment online to see it here live.</p>
            </div>
          )}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleAppt && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <Card className="max-w-md w-full p-6 bg-white shadow-2xl">
            <h3 className="text-xl font-bold text-text-primary mb-2">Reschedule Appointment</h3>
            <p className="text-sm text-text-secondary mb-4">
              Selecting a new date & time for consultation with <strong className="text-text-primary">{rescheduleAppt.doctorName}</strong>.
            </p>

            <form onSubmit={handleConfirmReschedule} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">New Preferred Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full rounded-xl border border-border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">New Preferred Time</label>
                <select
                  required
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full rounded-xl border border-border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="04:15 PM">04:15 PM</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setRescheduleAppt(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting} className="flex-1">
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};
