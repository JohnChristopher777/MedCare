import { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Save, Plus, FileText, Pill, Activity, CheckCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { prescriptionService } from '../../services/prescriptionService';
import { labService } from '../../services/labService';
import { useAppStore } from '../../store';

export const DoctorConsultation = () => {
  const [searchParams] = useSearchParams();
  const patientId = searchParams.get('patient');
  const patientName = searchParams.get('name') || 'Patient';
  const { user, userHospitalId } = useAppStore();
  
  const [notes, setNotes] = useState('');
  const [prescriptions, setPrescriptions] = useState([{ med: '', dose: '', freq: '' }]);
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAddPrescription = () => {
    setPrescriptions([...prescriptions, { med: '', dose: '', freq: '' }]);
  };

  const handlePrescriptionChange = (index: number, field: string, value: string) => {
    const updated = [...prescriptions];
    updated[index] = { ...updated[index], [field]: value };
    setPrescriptions(updated);
  };

  const handleTestToggle = (test: string) => {
    if (selectedTests.includes(test)) {
      setSelectedTests(selectedTests.filter(t => t !== test));
    } else {
      setSelectedTests([...selectedTests, test]);
    }
  };

  const handleSave = async () => {
    if (!patientId) {
      alert('Select a patient from the patient directory before starting a consultation.');
      return;
    }
    setLoading(true);
    try {
      const validPrescriptions = prescriptions.filter(p => p.med.trim() !== '');
      const doctorId = user?.uid || 'DOC-1';
      const doctorName = user?.displayName || 'Dr. Sarah Jenkins';
      const hospitalId = userHospitalId || 'medplus-main';
      
      if (validPrescriptions.length > 0) {
        await prescriptionService.createPrescription({
          hospitalId,
          patientId,
          patientName,
          doctorId,
          doctorName,
          items: validPrescriptions
        });
      }

      for (const test of selectedTests) {
        await labService.createRequest({
          hospitalId,
          patientId,
          patientName,
          doctorId,
          doctorName,
          testName: test
        });
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      
      // Clear forms
      setNotes('');
      setPrescriptions([{ med: '', dose: '', freq: '' }]);
      setSelectedTests([]);
      
    } catch (err) {
      console.error(err);
      alert('Failed to save consultation data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between md:items-center">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">Consultation</h1>
          <p className="text-text-secondary mt-1">Patient ID: <span className="font-mono">{patientId || 'No patient selected'}</span></p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Link to="/doctor/patients"><Button variant="outline">Patient list</Button></Link>
          <Button onClick={handleSave} isLoading={loading} disabled={!patientId} className="min-w-30">
            {saved ? <span className="flex items-center"><CheckCircle className="w-4 h-4 mr-2" /> Saved</span> : <span className="flex items-center"><Save className="w-4 h-4 mr-2" /> Save & Complete</span>}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-primary" /> Clinical Notes
            </h2>
            <textarea
              className="w-full h-64 rounded-input border border-border bg-white p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              placeholder="Enter patient symptoms, diagnosis, and general consultation notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            ></textarea>
          </Card>

          <Card>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-text-primary flex items-center">
                <Pill className="w-5 h-5 mr-2 text-primary" /> Digital Prescription
              </h2>
              <Button size="sm" variant="outline" onClick={handleAddPrescription}>
                <Plus className="w-4 h-4 mr-1" /> Add Medication
              </Button>
            </div>
            
            <div className="space-y-4">
              {prescriptions.map((px, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-border relative group">
                  <div className="md:col-span-1">
                    <Input 
                      label="Medication Name" 
                      placeholder="e.g. Amoxicillin" 
                      value={px.med}
                      onChange={(e) => handlePrescriptionChange(index, 'med', e.target.value)}
                    />
                  </div>
                  <div>
                    <Input 
                      label="Dosage" 
                      placeholder="e.g. 500mg" 
                      value={px.dose}
                      onChange={(e) => handlePrescriptionChange(index, 'dose', e.target.value)}
                    />
                  </div>
                  <div>
                    <Input 
                      label="Frequency" 
                      placeholder="e.g. Twice daily" 
                      value={px.freq}
                      onChange={(e) => handlePrescriptionChange(index, 'freq', e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-primary" /> Lab Requests
            </h2>
            <p className="text-sm text-text-secondary mb-4">Select tests to order for this patient.</p>
            
            <div className="space-y-2">
              {['Complete Blood Count (CBC)', 'Lipid Panel', 'HbA1c', 'Thyroid Panel', 'Urinalysis'].map(test => (
                <label key={test} className="flex items-center p-3 border border-border rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 text-primary rounded border-border focus:ring-primary mr-3" 
                    checked={selectedTests.includes(test)}
                    onChange={() => handleTestToggle(test)}
                  />
                  <span className="text-sm font-medium">{test}</span>
                </label>
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t border-border">
              <Input placeholder="Search other tests..." />
            </div>
          </Card>
          
          <Card className="bg-primary/5 border-primary/20">
            <h3 className="font-bold text-primary mb-2">Vitals & Assessment</h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-white p-2 rounded border border-border">
                <span className="text-xs text-text-secondary block">Weight</span>
                <span className="font-bold">78 kg</span>
              </div>
              <div className="bg-white p-2 rounded border border-border">
                <span className="text-xs text-text-secondary block">BP</span>
                <span className="font-bold text-danger">135/85</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
