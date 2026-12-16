import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { Search, UserRound } from 'lucide-react';
import { db } from '../../lib/firebase';
import { useAppStore } from '../../store';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface PatientRow {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
}

const ageFromDate = (value?: string) => {
  if (!value) return 'Not provided';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not provided';
  const now = new Date();
  let age = now.getFullYear() - date.getFullYear();
  if (now < new Date(now.getFullYear(), date.getMonth(), date.getDate())) age -= 1;
  return `${age} years`;
};

export const DoctorPatients = () => {
  const [search, setSearch] = useState('');
  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { userHospitalId } = useAppStore();

  useEffect(() => {
    const hospitalId = userHospitalId || 'medplus-main';
    const patientsQuery = query(collection(db, 'users'), where('hospitalId', '==', hospitalId), where('role', '==', 'patient'));
    return onSnapshot(patientsQuery, (snapshot) => {
      setPatients(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      setLoading(false);
    }, (error) => {
      console.error('Patient directory subscription failed', error);
      setLoading(false);
    });
  }, [userHospitalId]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return patients;
    return patients.filter((patient) => `${patient.name || ''} ${patient.email || ''} ${patient.id}`.toLowerCase().includes(term));
  }, [patients, search]);

  return <div className="space-y-6">
    <div><p className="text-sm font-bold uppercase tracking-[0.12em] text-primary">Clinical workspace</p><h1 className="mt-2 text-3xl font-bold">Patient directory</h1><p className="mt-2 text-text-secondary">Patients connected to your hospital, updated in real time.</p></div>
    <Card>
      <label className="relative block max-w-xl"><span className="sr-only">Search patients</span><Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-text-secondary" /><input type="search" placeholder="Search by name, email, or patient ID" className="min-h-12 w-full rounded-input border border-border bg-white pl-12 pr-4 focus:ring-2 focus:ring-primary" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left"><thead><tr className="border-b border-border text-sm text-text-secondary"><th className="pb-3 font-medium">Patient</th><th className="pb-3 font-medium">Contact</th><th className="pb-3 font-medium">Age</th><th className="pb-3 text-right font-medium">Action</th></tr></thead>
          <tbody>{filtered.map((patient) => <tr key={patient.id} className="border-b border-border/60 last:border-0 hover:bg-background"><td className="py-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/9 font-bold uppercase text-primary">{patient.name?.charAt(0) || 'P'}</span><div><p className="font-bold">{patient.name || 'Patient'}</p><p className="font-mono text-xs text-text-secondary">{patient.id.slice(0, 10)}</p></div></div></td><td className="py-4 text-sm"><p>{patient.email || 'No email'}</p><p className="text-text-secondary">{patient.phone || 'No phone'}</p></td><td className="py-4 text-sm text-text-secondary">{ageFromDate(patient.dateOfBirth)}</td><td className="py-4 text-right"><Link to={`/doctor/consultation?patient=${encodeURIComponent(patient.id)}&name=${encodeURIComponent(patient.name || 'Patient')}`}><Button size="sm">Open consultation</Button></Link></td></tr>)}</tbody>
        </table>
        {!loading && filtered.length === 0 && <div className="py-12 text-center text-text-secondary"><UserRound className="mx-auto h-10 w-10 text-primary/40" /><p className="mt-3">No patients match this search.</p></div>}
        {loading && <p className="py-12 text-center text-sm text-text-secondary">Loading patients…</p>}
      </div>
    </Card>
  </div>;
};
