import { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Sparkles, UserPlus, Calendar, Star } from 'lucide-react';
import { analyzeSymptoms, analyzeMedicalRecord } from '../../services/aiService';
import type { TriageResult, MedicalRecordAnalysis } from '../../services/aiService';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAppStore } from '../../store';
import { appointmentService } from '../../services/appointmentService';
import toast from 'react-hot-toast';

export const SmartScheduler = () => {
  const [symptoms, setSymptoms] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<TriageResult | null>(null);
  const [recordResult, setRecordResult] = useState<MedicalRecordAnalysis | null>(null);
  const [activeTab, setActiveTab] = useState<'symptoms' | 'record'>('symptoms');

  const [matchedDoctors, setMatchedDoctors] = useState<any[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  const [selectedDoctor, setSelectedDoctor] = useState<any | null>(null);
  const [isBooking, setIsBooking] = useState(false);

  const { user } = useAppStore();

  const handleAnalyze = async (preset?: string) => {
    const textToAnalyze = preset || symptoms;
    if (!textToAnalyze.trim()) return;

    if (preset) setSymptoms(preset);

    setIsAnalyzing(true);
    setAiResult(null);
    setRecordResult(null);
    setMatchedDoctors([]);
    setSelectedDoctor(null);

    try {
      if (activeTab === 'symptoms') {
        const result = await analyzeSymptoms(textToAnalyze);
        if (result) {
          setAiResult(result);
          fetchDoctorsByDepartment(result.department);
        } else {
          alert("Failed to analyze symptoms. Please try again.");
        }
      } else {
        const result = await analyzeMedicalRecord(textToAnalyze);
        if (result) {
          setRecordResult(result);
          // Just fetch doctors for the first recommended specialty for now
          if (result.recommendedSpecialties.length > 0) {
            fetchDoctorsByDepartment(result.recommendedSpecialties[0]);
          } else {
             fetchDoctorsByDepartment("general");
          }
        } else {
          toast.error("Failed to analyze medical record. Please try again.");
        }
      }
    } catch (err) {
      console.error("Error analyzing symptoms:", err);
      toast.error("Failed to analyze symptoms. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fetchDoctorsByDepartment = async (deptName: string) => {
    setLoadingDoctors(true);
    try {
      // In a real scenario, we might use a fuzzy search or strict matching
      // For this demo, we fetch all and filter by specialty containing the deptName (case insensitive)
      const querySnapshot = await getDocs(collection(db, 'doctors'));
      const allDocs = querySnapshot.docs.map(d => ({ id: d.id, ...d.data() } as any));

      const matched = allDocs.filter(d =>
        d.specialty.toLowerCase().includes(deptName.toLowerCase()) ||
        deptName.toLowerCase().includes(d.specialty.toLowerCase())
      );

      // If no strict match, just show highly rated doctors as fallback
      setMatchedDoctors(matched.length > 0 ? matched : allDocs.slice(0, 3));
    } catch (err) {
      console.error("Error fetching doctors", err);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const handleBook = async () => {
    if (!selectedDoctor || !user) return;
    setIsBooking(true);
    try {
      await appointmentService.createAppointment({
        hospitalId: selectedDoctor.hospitalId || 'medplus-main',
        patientId: user.uid,
        patientName: user.displayName || 'Unknown Patient',
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
        time: '10:00 AM', // Mock time
        status: 'waiting',
        token: 'A-' + Math.floor(Math.random() * 1000)
      });
      toast.success(`Appointment booked successfully with ${selectedDoctor.name}!`);
      setAiResult(null);
      setSymptoms('');
    } catch (err) {
      console.error("Error booking appointment:", err);
      toast.error('Failed to book appointment.');
    } finally {
      setIsBooking(false);
    }
  };

  const PRESETS = [
    "Severe headache for 2 days with light sensitivity",
    "Persistent cough and mild fever",
    "Sharp pain in lower back after lifting",
    "Blurry vision in right eye"
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold font-heading text-text-primary">Smart Allocation Engine</h1>
        <p className="text-text-secondary mt-1">Describe your condition and let our AI match you with the right specialist immediately.</p>

        <div className="mt-4 p-4 bg-primary/10 border-l-4 border-primary rounded-r-md">
          <p className="text-sm text-primary font-medium">
            <strong>AI Assistance Notice:</strong> This feature provides informational guidance to help users navigate the platform. It does not provide a medical diagnosis or replace evaluation by a qualified healthcare professional. If you experience severe symptoms or a medical emergency, seek immediate emergency care.
          </p>
        </div>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <div className="flex border-b border-border mb-4">
          <button
            className={`px-4 py-2 font-bold ${activeTab === 'symptoms' ? 'text-primary border-b-2 border-primary' : 'text-text-secondary'}`}
            onClick={() => setActiveTab('symptoms')}
          >
            Symptom Analyzer
          </button>
          <button
            className={`px-4 py-2 font-bold ${activeTab === 'record' ? 'text-primary border-b-2 border-primary' : 'text-text-secondary'}`}
            onClick={() => setActiveTab('record')}
          >
            Medical Record Analyzer
          </button>
        </div>

        <h3 className="font-bold text-lg mb-4 flex items-center text-primary">
          <Sparkles className="w-5 h-5 mr-2" /> {activeTab === 'symptoms' ? 'Symptom Analyzer' : 'Upload Medical Record Text'}
        </h3>

        {activeTab === 'symptoms' && (
          <div className="flex flex-wrap gap-2 mb-4">
            {PRESETS.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => handleAnalyze(preset)}
                className="text-xs bg-white border border-border px-3 py-1.5 rounded-full hover:border-primary hover:text-primary transition-colors"
              >
                {preset}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'symptoms' ? (
          <div className="flex gap-2">
            <Input
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="E.g., I have been experiencing sharp chest pain..."
              className="flex-1"
            />
            <Button onClick={() => handleAnalyze()} isLoading={isAnalyzing}>
              Analyze
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Paste the text from your past medical records, lab reports, or discharge summaries here..."
              className="w-full h-32 rounded-input border border-border bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
            <div className="flex justify-end">
              <Button onClick={() => handleAnalyze()} isLoading={isAnalyzing}>
                Analyze Record
              </Button>
            </div>
          </div>
        )}
      </Card>

      {(aiResult || recordResult) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4">
          <div className="md:col-span-1 space-y-4">
            {aiResult && (
              <Card>
                <h4 className="font-bold text-sm text-text-secondary uppercase mb-2">Triage Result</h4>
                <p className="text-2xl font-bold text-primary mb-1">{aiResult.department}</p>

                <div className="mt-4">
                  <span className={`text-xs font-bold px-2 py-1 rounded ${
                    aiResult.urgency === 'Red' ? 'bg-danger/10 text-danger' :
                    aiResult.urgency === 'Orange' ? 'bg-warning/10 text-warning' :
                    aiResult.urgency === 'Yellow' ? 'bg-warning/10 text-warning' :
                    'bg-success/10 text-success'
                  }`}>
                    Urgency: {aiResult.urgency}
                  </span>
                </div>

                {aiResult.extracted_terms && aiResult.extracted_terms.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-xs font-medium text-text-secondary mb-2">NLP Extracted Keywords:</p>
                    <div className="flex flex-wrap gap-2">
                      {aiResult.extracted_terms.map((term, idx) => (
                        <span key={idx} className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full">
                          {term}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-xs font-medium text-text-secondary mb-2">Immediate Advice:</p>
                  <ul className="text-sm space-y-1 list-disc pl-4 text-text-secondary">
                    {aiResult.advice.map((adv, idx) => (
                      <li key={idx}>{adv}</li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}

            {recordResult && (
              <Card>
                <h4 className="font-bold text-sm text-text-secondary uppercase mb-2">Record Analysis</h4>
                <p className="text-sm text-text-primary mb-4 font-medium">{recordResult.summary}</p>

                <div className="mb-4">
                  <span className={`text-xs font-bold px-2 py-1 rounded ${
                    recordResult.urgency === 'Red' ? 'bg-danger/10 text-danger' :
                    recordResult.urgency === 'Orange' ? 'bg-warning/10 text-warning' :
                    recordResult.urgency === 'Yellow' ? 'bg-warning/10 text-warning' :
                    'bg-success/10 text-success'
                  }`}>
                    Urgency: {recordResult.urgency}
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-xs font-medium text-text-secondary mb-2">Key Findings:</p>
                  <ul className="text-sm space-y-1 list-disc pl-4 text-text-secondary">
                    {recordResult.keyFindings.map((finding, idx) => (
                      <li key={idx}>{finding}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-xs font-medium text-text-secondary mb-2">Advice:</p>
                  <ul className="text-sm space-y-1 list-disc pl-4 text-text-secondary">
                    {recordResult.patientAdvice.map((adv, idx) => (
                      <li key={idx}>{adv}</li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}
          </div>


          <div className="md:col-span-2 space-y-4">
            <h3 className="font-bold text-lg text-text-primary">Recommended Specialists</h3>
            {loadingDoctors ? (
              <Card className="flex justify-center items-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </Card>
            ) : matchedDoctors.length > 0 ? (
              matchedDoctors.map((doc) => (
                <Card
                  key={doc.id}
                  hoverable
                  className={`cursor-pointer transition-all ${selectedDoctor?.id === doc.id ? 'ring-2 ring-primary border-primary' : ''}`}
                  onClick={() => setSelectedDoctor(doc)}
                >
                  <div className="flex items-center gap-4">
                    <img src={doc.image} alt={doc.name} className="w-16 h-16 rounded-full object-cover" />
                    <div className="flex-1">
                      <h4 className="font-bold text-text-primary">{doc.name}</h4>
                      <p className="text-sm text-text-secondary">{doc.specialty}</p>
                      <div className="flex items-center mt-1 text-xs text-text-secondary">
                        <Star className="w-3 h-3 text-warning mr-1" /> {doc.rating} ({doc.reviews} reviews) • {doc.experience}y exp
                      </div>
                    </div>
                    {selectedDoctor?.id === doc.id && (
                      <div className="bg-primary/10 text-primary p-2 rounded-full">
                        <UserPlus className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                </Card>
              ))
            ) : (
              <p className="text-text-secondary">No specific specialists found for this department. Please contact reception.</p>
            )}

            {selectedDoctor && (
              <div className="mt-6 flex justify-end">
                <Button size="lg" onClick={handleBook} isLoading={isBooking}>
                  <Calendar className="w-5 h-5 mr-2" /> Book Tomorrow 10:00 AM
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
