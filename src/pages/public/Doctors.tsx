import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { BackButton } from '../../components/ui/BackButton';
import { Search, MapPin, Star, Calendar, Sparkles } from 'lucide-react';
import { analyzeSymptoms } from '../../services/aiService';

const DEFAULT_AVATARS = [
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1594824813572-c5188f114631?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400'
];

const DEFAULT_DOCTORS = [
  { id: 'DOC-1', name: 'Dr. Sarah Jenkins', specialty: 'Cardiology Specialist', departmentId: 'cardiology', experience: 15, qualification: 'MD, FACC', fee: 150, rating: 4.9, location: 'MedPlus Central Branch', slots: ['10:00 AM', '02:30 PM', '04:15 PM'], image: DEFAULT_AVATARS[0] },
  { id: 'DOC-2', name: 'Dr. Michael Chen', specialty: 'Neurology Consultant', departmentId: 'neurology', experience: 12, qualification: 'MD, DM Neurology', fee: 180, rating: 4.8, location: 'MedPlus North Campus', slots: ['09:30 AM', '11:00 AM', '03:00 PM'], image: DEFAULT_AVATARS[1] },
  { id: 'DOC-3', name: 'Dr. Elena Rostova', specialty: 'Orthopedic Surgeon', departmentId: 'orthopedics', experience: 18, qualification: 'MS, FRCS Ortho', fee: 200, rating: 4.95, location: 'MedPlus Surgical Wing', slots: ['08:30 AM', '01:00 PM', '05:00 PM'], image: DEFAULT_AVATARS[2] },
  { id: 'DOC-4', name: 'Dr. Marcus Vance', specialty: 'Pediatrician', departmentId: 'pediatrics', experience: 10, qualification: 'MD Pediatrics', fee: 120, rating: 4.85, location: 'MedPlus Children Center', slots: ['10:15 AM', '02:00 PM'], image: DEFAULT_AVATARS[3] },
  { id: 'DOC-5', name: 'Dr. Priya Sharma', specialty: 'Dermatologist', departmentId: 'dermatology', experience: 9, qualification: 'MD Dermatology', fee: 130, rating: 4.78, location: 'MedPlus Skin Clinic', slots: ['11:30 AM', '03:30 PM'], image: DEFAULT_AVATARS[4] },
  { id: 'DOC-6', name: 'Dr. Robert Taylor', specialty: 'General Physician', departmentId: 'general', experience: 20, qualification: 'MBBS, MD Internal Medicine', fee: 100, rating: 4.92, location: 'MedPlus Care Center', slots: ['09:00 AM', '12:00 PM', '04:00 PM'], image: DEFAULT_AVATARS[1] }
];

export const Doctors = () => {
  const [searchParams] = useSearchParams();
  const initialDept = searchParams.get('dept');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState(initialDept || 'all');
  const [doctors, setDoctors] = useState<any[]>(DEFAULT_DOCTORS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'doctors'));
        let fetchedList: any[] = [];
        if (!querySnapshot.empty) {
          fetchedList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }

        if (fetchedList.length > 0) {
          setDoctors(fetchedList.map((d, i) => ({
            ...d,
            image: d.image || d.photoURL || DEFAULT_AVATARS[i % DEFAULT_AVATARS.length]
          })));
        }
      } catch (error) {
        console.error("Error fetching doctors:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  // AI Symptom Checker state
  const [symptoms, setSymptoms] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<{message: string, condition: string} | null>(null);

  const handleAnalyze = async () => {
    if (!symptoms.trim()) return;
    setIsAnalyzing(true);
    setAiResult(null);
    try {
      const result = await analyzeSymptoms(symptoms);
      if (result) {
        setAiResult({
          message: `Recommended Department: ${result.department}. Triage Urgency: ${result.urgency}. ${result.advice.join(' ')}`,
          condition: result.department
        });
        const deptKey = result.department.toLowerCase();
        if (selectedDept === 'all') {
          setSelectedDept(deptKey);
        }
      }
    } catch (error) {
      console.error("Failed to analyze symptoms:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filteredDoctors = doctors.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || doc.specialty.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'all' || doc.departmentId === selectedDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="py-12 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <BackButton />

        <div className="mb-10">
          <h1 className="text-4xl font-bold font-heading text-text-primary mb-4">Find a Doctor</h1>
          <p className="text-lg text-text-secondary">Search our directory of world-class medical professionals.</p>
        </div>

        {/* AI Symptom Checker */}
        <Card className="p-6 mb-10 bg-primary/5 border border-primary/20">
          <div className="flex items-start">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0 mr-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold font-heading text-text-primary mb-2">AI Symptom Assistant</h2>
              <p className="text-sm text-text-secondary mb-4">
                Not sure who to see? Describe your symptoms, and our AI will recommend the right specialist.
              </p>
              <div className="flex gap-4 flex-col sm:flex-row">
                <Input
                  placeholder="E.g., I have a severe headache and blurred vision..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="flex-1 bg-white"
                />
                <Button onClick={handleAnalyze} isLoading={isAnalyzing} className="whitespace-nowrap">
                  Analyze Symptoms
                </Button>
              </div>
              {aiResult && (
                <div className="mt-4 p-4 bg-white rounded-lg border border-primary/20">
                  <p className="text-sm font-medium text-text-primary mb-1">
                    Potential match: <span className="text-primary">{aiResult.condition}</span>
                  </p>
                  <p className="text-sm text-text-secondary">{aiResult.message}</p>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Filters */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-border mb-10 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary w-5 h-5" />
            <Input
              placeholder="Search doctors by name or specialty..."
              className="pl-12 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="h-12 rounded-input border border-border bg-white px-4 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary min-w-50"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
          >
            <option value="all">All Departments</option>
            <option value="cardiology">Cardiology</option>
            <option value="neurology">Neurology</option>
            <option value="orthopedics">Orthopedics</option>
            <option value="pediatrics">Pediatrics</option>
            <option value="general">General Medicine</option>
            <option value="ophthalmology">Ophthalmology</option>
          </select>
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            <div className="col-span-full py-12 text-center text-text-secondary">Loading doctors...</div>
          ) : filteredDoctors.map(doctor => (
            <Card key={doctor.id} className="overflow-hidden group cursor-pointer" hoverable>
              <div className="h-64 relative overflow-hidden bg-slate-100">
                <img
                  src={doctor.image || doctor.photoURL || DEFAULT_AVATARS[0]}
                  alt={doctor.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = DEFAULT_AVATARS[0];
                  }}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-xl font-bold text-text-primary">{doctor.name}</h3>
                    <p className="text-primary font-medium text-sm">{doctor.specialty}</p>
                  </div>
                  <div className="flex items-center bg-warning/10 text-warning px-2 py-1 rounded text-xs font-bold">
                    <Star className="w-3 h-3 mr-1 fill-warning" />
                    {doctor.rating}
                  </div>
                </div>

                <div className="space-y-2 mt-4 mb-6">
                  <div className="flex items-center text-sm text-text-secondary">
                    <MapPin className="w-4 h-4 mr-2" /> {doctor.location}
                  </div>
                  <div className="flex items-center text-sm text-text-secondary">
                    <Calendar className="w-4 h-4 mr-2" /> {doctor.experience} Years Experience
                  </div>
                </div>

                <Link to={`/book?doctorId=${encodeURIComponent(doctor.id)}&doctorName=${encodeURIComponent(doctor.name)}`} className="mt-auto">
                  <Button className="w-full">Book Appointment</Button>
                </Link>
              </div>
            </Card>
          ))}
          {!loading && filteredDoctors.length === 0 && (
            <div className="col-span-full py-12 text-center text-text-secondary">
              No doctors found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
