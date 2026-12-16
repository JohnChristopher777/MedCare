import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Clock, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAppStore } from '../../store';
import { appointmentService } from '../../services/appointmentService';
import type { Appointment } from '../../services/appointmentService';

export const DoctorCalendar = () => {
  const { user, userHospitalId } = useAppStore();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !userHospitalId) return;
    return appointmentService.subscribeDoctorAppointments(user.uid, userHospitalId, (items) => {
      setAppointments(items);
      setLoading(false);
    });
  }, [user, userHospitalId]);

  const groups = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return appointments.filter((item) => item.date >= today && item.status !== 'cancelled').sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)).reduce<Record<string, Appointment[]>>((result, item) => {
      (result[item.date] ||= []).push(item);
      return result;
    }, {});
  }, [appointments]);

  return <div className="space-y-6">
    <div><p className="text-sm font-bold uppercase tracking-[0.12em] text-primary">Live schedule</p><h1 className="mt-2 text-3xl font-bold">Appointment calendar</h1><p className="mt-2 text-text-secondary">Upcoming appointments update automatically when reception or a patient reschedules.</p></div>
    {loading ? <Card className="py-12 text-center text-text-secondary">Loading schedule…</Card> : Object.keys(groups).length === 0 ? <Card className="py-12 text-center"><CalendarDays className="mx-auto h-11 w-11 text-primary/40" /><h2 className="mt-4 text-lg font-bold">No upcoming appointments</h2><p className="mt-2 text-sm text-text-secondary">New bookings will appear here in real time.</p></Card> : <div className="space-y-5">{Object.entries(groups).map(([date, items]) => <Card key={date}><div className="mb-4 flex items-center gap-3 border-b border-border pb-4"><CalendarDays className="h-5 w-5 text-primary" /><h2 className="font-bold">{new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h2><span className="ml-auto rounded-full bg-primary/8 px-2.5 py-1 text-xs font-bold text-primary">{items.length}</span></div><div className="space-y-3">{items.map((item) => <div key={item.id} className="flex flex-col gap-4 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center"><span className="inline-flex min-w-24 items-center gap-2 font-semibold text-primary"><Clock className="h-4 w-4" />{item.time}</span><div className="min-w-0 flex-1"><p className="flex items-center gap-2 font-bold"><UserRound className="h-4 w-4 text-text-secondary" />{item.patientName}</p><p className="mt-1 truncate text-sm text-text-secondary">{item.reason || 'General consultation'} · {item.status}</p></div><Link to={`/doctor/consultation?patient=${encodeURIComponent(item.patientId)}&name=${encodeURIComponent(item.patientName)}`}><Button size="sm" disabled={item.status === 'completed'}>{item.status === 'completed' ? 'Completed' : 'Open visit'}</Button></Link></div>)}</div></Card>)}</div>}
  </div>;
};
