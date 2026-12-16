import { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Users, UserPlus, Calendar, CheckCircle, Search } from 'lucide-react';
import { appointmentService } from '../../services/appointmentService';
import type { Appointment } from '../../services/appointmentService';
import { useAppStore } from '../../store';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export const ReceptionDashboard = () => {
  const userHospitalId = useAppStore((state) => state.userHospitalId);
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'queue' | 'register'>('queue');
  const [queue, setQueue] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state for registration
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [doctor, setDoctor] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    // Subscribe to today's queue
    const today = new Date().toISOString().split('T')[0];
    const hospitalId = userHospitalId || 'medplus-main';
    const unsubscribe = appointmentService.subscribeLiveQueue(today, hospitalId, (appointments: Appointment[]) => {
      setQueue(appointments);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [userHospitalId]);

  useEffect(() => {
    setActiveTab(location.pathname.endsWith('/register') ? 'register' : 'queue');
  }, [location.pathname]);

  const showTab = (tab: 'queue' | 'register') => {
    setActiveTab(tab);
    navigate(tab === 'register' ? '/reception/register' : '/reception/appointments');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctor) {
      toast.error('Please select a doctor');
      return;
    }
    
    setIsRegistering(true);
    try {
      // Mock patient ID for now
      const patientId = 'PAT-' + Math.floor(Math.random() * 10000);
      const token = 'T-' + Math.floor(Math.random() * 1000);
      
      let doctorName = 'Unknown Doctor';
      if (doctor === 'DOC-1') doctorName = 'Dr. Sarah Jenkins';
      if (doctor === 'DOC-2') doctorName = 'Dr. Michael Chen';

      const hospitalId = userHospitalId || 'medplus-main';
      await appointmentService.createAppointment({
        hospitalId,
        patientId,
        patientName: `${firstName} ${lastName}`,
        doctorId: doctor,
        doctorName,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'waiting',
        token
      });

      toast.success(`Patient registered. Token: ${token}`);
      // Reset form
      setFirstName(''); setLastName(''); setPhone(''); setDob(''); setEmail(''); setDoctor('');
      showTab('queue');
    } catch (err) {
      console.error(err);
      toast.error('Failed to register patient');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: Appointment['status']) => {
    try {
      await appointmentService.updateStatus(id, newStatus);
    } catch (err) {
      console.error(err);
      toast.error('Failed to update status');
    }
  };

  const filteredQueue = queue.filter((item) => {
    const value = searchTerm.trim().toLowerCase();
    return !value || [item.token, item.patientName, item.doctorName, item.status]
      .some((field) => field?.toLowerCase().includes(value));
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">Reception Desk</h1>
          <p className="text-text-secondary mt-1">Manage patient flow, registrations, and appointments.</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Button onClick={() => showTab('register')}><UserPlus className="w-4 h-4 mr-2" /> Quick Register</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mr-4">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Waiting Room</p>
            <p className="text-2xl font-bold font-heading">{queue.filter((item) => item.status === 'waiting').length}</p>
          </div>
        </Card>
        
        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-success/10 text-success rounded-xl flex items-center justify-center mr-4">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Checked In Today</p>
            <p className="text-2xl font-bold font-heading">{queue.filter((item) => item.status === 'completed').length}</p>
          </div>
        </Card>

        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-warning/10 text-warning rounded-xl flex items-center justify-center mr-4">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Upcoming Appts</p>
            <p className="text-2xl font-bold font-heading">{queue.length}</p>
          </div>
        </Card>
      </div>

      <div className="flex space-x-2 border-b border-border pb-4 mt-6">
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'queue' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => showTab('queue')}
        >
          Live Queue
        </button>
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'register' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => showTab('register')}
        >
          Register Walk-in
        </button>
      </div>

      {activeTab === 'queue' ? (
        <Card className="mt-4">
          <div className="flex flex-col md:flex-row justify-between mb-6">
            <h2 className="text-xl font-bold text-text-primary">Live Patient Queue</h2>
            <div className="relative mt-2 md:mt-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
              <input 
                type="text" 
                placeholder="Search queue..." 
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search live patient queue"
                className="pl-9 pr-4 py-2 text-sm border border-border rounded-input focus:outline-none focus:ring-2 focus:ring-primary w-full md:w-64"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-sm text-text-secondary">
                  <th className="pb-3 font-medium">Token</th>
                  <th className="pb-3 font-medium">Patient</th>
                  <th className="pb-3 font-medium">Doctor / Room</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-text-secondary">Loading queue...</td>
                  </tr>
                ) : filteredQueue.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-text-secondary">{queue.length === 0 ? 'No patients in queue today.' : 'No queue entries match your search.'}</td>
                  </tr>
                ) : (
                  filteredQueue.map(item => (
                    <tr key={item.id} className="border-b border-border/50 hover:bg-slate-50 transition-colors">
                      <td className="py-4">
                        <span className="font-bold font-mono text-primary bg-primary/10 px-2 py-1 rounded">{item.token}</span>
                      </td>
                      <td className="py-4 font-bold">{item.patientName}</td>
                      <td className="py-4">
                        <div className="text-sm font-medium">{item.doctorName}</div>
                        <div className="text-xs text-text-secondary">Room 302</div>
                      </td>
                      <td className="py-4">
                        {item.status === 'waiting' ? (
                          <span className="text-xs font-medium bg-warning/10 text-warning px-2 py-1 rounded">Waiting</span>
                        ) : item.status === 'in-consultation' ? (
                          <span className="text-xs font-medium bg-success/10 text-success px-2 py-1 rounded">In Consult</span>
                        ) : (
                          <span className="text-xs font-medium bg-slate-100 text-text-secondary px-2 py-1 rounded capitalize">{item.status}</span>
                        )}
                      </td>
                      <td className="py-4 text-right">
                        {item.status === 'waiting' && <Button size="sm" onClick={() => handleUpdateStatus(item.id!, 'in-consultation')}>Call Next</Button>}
                        {item.status === 'in-consultation' && <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(item.id!, 'completed')}>Complete</Button>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="mt-4 max-w-2xl">
          <h2 className="text-xl font-bold text-text-primary mb-6">New Patient Registration</h2>
          <form className="space-y-4" onSubmit={handleRegister}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="First Name" placeholder="First Name" required value={firstName} onChange={e => setFirstName(e.target.value)} />
              <Input label="Last Name" placeholder="Last Name" required value={lastName} onChange={e => setLastName(e.target.value)} />
              <Input label="Phone Number" placeholder="+1 (555) 000-0000" type="tel" required value={phone} onChange={e => setPhone(e.target.value)} />
              <Input label="Date of Birth" type="date" required value={dob} onChange={e => setDob(e.target.value)} />
              <Input label="Email (Optional)" type="email" placeholder="email@example.com" value={email} onChange={e => setEmail(e.target.value)} />
              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-sm font-medium text-text-primary">Assign Doctor</label>
                <select 
                  className="flex h-12 w-full rounded-input border border-border bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                  value={doctor}
                  onChange={e => setDoctor(e.target.value)}
                >
                  <option value="">Select Doctor</option>
                  <option value="DOC-1">Dr. Sarah Jenkins (Cardiology)</option>
                  <option value="DOC-2">Dr. Michael Chen (Neurology)</option>
                </select>
              </div>
            </div>
            <div className="pt-4 flex justify-end">
              <Button type="submit" isLoading={isRegistering}>Generate Token & Print</Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
};
