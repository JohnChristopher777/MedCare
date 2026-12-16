import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { analyzeSymptoms } from '../../services/aiService';
import type { TriageResult } from '../../services/aiService';
import { appointmentService } from '../../services/appointmentService';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { BackButton } from '../../components/ui/BackButton';
import { Calendar as CalendarIcon, CheckCircle, Activity } from 'lucide-react';
import { useAppStore } from '../../store';
import { useEffect } from 'react';
import { auth } from '../../lib/firebase';
import toast from 'react-hot-toast';

const appointmentDateTime = (date: string, time: string) => {
  const match = time.match(/^(\d{1,2}):(\d{2})\s(AM|PM)$/i);
  if (!match) return new Date(Number.NaN);
  let hours = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') hours += 12;
  return new Date(`${date}T${String(hours).padStart(2, '0')}:${match[2]}:00`);
};

export const BookAppointment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const user = useAppStore((state) => state.user);
  const isAuthLoading = useAppStore((state) => state.isAuthLoading);
  const selectedDoctorId = searchParams.get('doctorId');
  const selectedDoctorName = searchParams.get('doctorName');

  useEffect(() => {
    if (!isAuthLoading && !user) {
      navigate('/login', { state: { from: { pathname: `${location.pathname}${location.search}` } } });
    }
  }, [user, isAuthLoading, navigate, location.pathname, location.search]);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form State
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');

  // AI Triage State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [triage, setTriage] = useState<TriageResult | null>(null);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(e.target.value.replace(/[^+\d()\-\s]/g, '').slice(0, 22));
  };

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return toast.error('Please enter a valid phone number with 7 to 15 digits.');
    }

    // Validate past dates/times
    const selectedDateObj = appointmentDateTime(date, time);
    if (selectedDateObj < new Date()) {
      return toast.error('You cannot book an appointment in the past. Please select a future date and time.');
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeSymptoms(reason);
      setTriage(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
      setStep(2);
    }
  };

  const handleConfirm = async () => {
    const currentUid = user?.uid || auth.currentUser?.uid;
    if (!currentUid) {
      toast.error("Please log in to complete your appointment booking.");
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      await appointmentService.createAppointment({
        hospitalId: 'medplus-main', // Default hospital context
        patientId: currentUid,
        patientName: patientName || user?.displayName || 'Patient',
        doctorId: selectedDoctorId || 'unassigned',
        doctorName: selectedDoctorName || `To be assigned (${triage?.department || 'General'})`,
        date,
        time,
        status: 'booked',
        reason: reason
      });
      toast.success('Appointment booked successfully!');
      setStep(3);
    } catch (err: any) {
      console.error("Failed to book appointment", err);
      toast.error(`Failed to book appointment: ${err.message || 'Permission or connection issue'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 bg-slate-50 min-h-screen flex flex-col items-center justify-center relative overflow-hidden">

      {/* Background Medical Glow Effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-200 h-200 bg-primary/5 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute top-20 right-20 text-primary/10 pointer-events-none animate-pulse">
        <Activity className="w-96 h-96" />
      </div>

      <div className="max-w-3xl w-full mx-auto px-4 z-10">
        <BackButton />

        {step === 1 && (
          <Card className="p-8">
            <h2 className="text-3xl font-bold font-heading mb-6">Book an Appointment</h2>
            <form onSubmit={handleNext} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Patient Name"
                  required
                  value={patientName}
                  onChange={e => setPatientName(e.target.value)}
                />
                <Input
                  label="Phone Number"
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={handlePhoneChange}
                  inputMode="tel"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Preferred Date"
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />
                <div>
                  <label className="text-sm font-medium text-text-primary mb-1.5 block">Preferred Time</label>
                  <select
                    required
                    className="flex h-12 w-full rounded-input border border-border bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    value={time}
                    onChange={e => setTime(e.target.value)}
                  >
                    <option value="" disabled>Select a time</option>
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="04:15 PM">04:15 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-text-primary mb-1.5 block">Reason for Visit</label>
                <textarea
                  required
                  rows={4}
                  className="w-full rounded-input border border-border bg-white p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  placeholder="Please describe your symptoms or reason for visit..."
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                ></textarea>
              </div>

              <div className="flex justify-end pt-4">
                <Button type="submit" size="lg" isLoading={isAnalyzing}>
                  {isAnalyzing ? "Analyzing Symptoms..." : <>Continue <ArrowRightIcon className="ml-2 w-5 h-5" /></>}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {step === 2 && (
          <Card className="p-8">
            <h2 className="text-3xl font-bold font-heading mb-6">Review Appointment</h2>

            <div className="bg-slate-50 p-6 rounded-xl border border-border mb-8 space-y-4">
              <div className="flex items-start">
                <CalendarIcon className="w-5 h-5 text-primary mt-0.5 mr-3" />
                <div>
                  <p className="text-sm text-text-secondary">Date & Time</p>
                  <p className="font-medium text-lg">{date} at {time}</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="w-5 h-5 flex items-center justify-center text-primary mt-0.5 mr-3">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Patient Details</p>
                  <p className="font-medium">{patientName}</p>
                  <p className="text-sm text-text-secondary">{phone}</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="w-5 h-5 flex items-center justify-center text-primary mt-0.5 mr-3">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Reason for visit</p>
                  <p className="font-medium">{reason}</p>
                </div>
              </div>
            </div>

            {triage && (
              <div className={`p-6 rounded-xl border mb-8 ${
                triage.urgency === 'Red' ? 'bg-danger/10 border-danger' :
                triage.urgency === 'Orange' ? 'bg-warning/20 border-warning' :
                triage.urgency === 'Yellow' ? 'bg-warning/10 border-warning/50' :
                'bg-success/10 border-success'
              }`}>
                <div className="flex items-start gap-4">
                  <Activity className={`w-8 h-8 ${
                    triage.urgency === 'Red' ? 'text-danger' :
                    triage.urgency === 'Orange' ? 'text-warning' :
                    triage.urgency === 'Yellow' ? 'text-warning' :
                    'text-success'
                  }`} />
                  <div>
                    <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
                      AI Triage Assessment
                      <span className="text-xs px-2 py-1 bg-white rounded shadow-sm text-slate-800">
                        {triage.urgency} Urgency
                      </span>
                    </h3>
                    <p className="text-sm mb-3">Recommended Department: <strong>{triage.department}</strong></p>

                    {triage.advice && triage.advice.length > 0 && (
                      <div className="space-y-1 mt-2">
                        <p className="text-xs font-semibold uppercase tracking-wider mb-2">Immediate Safety Advice:</p>
                        {triage.advice.map((adviceLine, i) => (
                          <div key={i} className="flex items-start text-sm">
                            <CheckCircle className="w-4 h-4 mr-2 mt-0.5 opacity-70" />
                            <span>{adviceLine}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-xs opacity-60 mt-4 italic">
                      Disclaimer: This is an AI assessment and does not constitute a medical diagnosis.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={handleConfirm} isLoading={loading}>Confirm Booking</Button>
            </div>
          </Card>
        )}

        {step === 3 && (
          <Card className="p-12 text-center">
            <div className="w-20 h-20 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-bold font-heading mb-2">Booking Confirmed!</h2>
            <p className="text-text-secondary mb-8">
              Your appointment for {date} at {time} has been saved to your secure patient workspace. Contact number: {phone}.
            </p>
            <Button onClick={() => navigate('/')}>Return to Home</Button>
          </Card>
        )}

      </div>
    </div>
  );
};

const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
);
