import { useState, useEffect } from 'react';
import { useAppStore } from '../../store';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Download, Pill, FileCode2, Plus, Sparkles, Send } from 'lucide-react';
import { prescriptionService } from '../../services/prescriptionService';
import type { Prescription } from '../../services/prescriptionService';
import { labService } from '../../services/labService';
import type { LabRequest } from '../../services/labService';
import { generatePrescriptionPDF } from '../../utils/pdfGenerator';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export const PatientRecords = () => {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [labs, setLabs] = useState<LabRequest[]>([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [recordType, setRecordType] = useState('Comprehensive Discharge Summary');
  const [requestNotes, setRequestNotes] = useState('');
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const { user, userHospitalId } = useAppStore();

  useEffect(() => {
    if (!user) return;
    
    const unsubRx = prescriptionService.subscribePatientPrescriptions(user.uid, (rxs: Prescription[]) => {
      setPrescriptions(rxs);
    });
    
    const unsubLabs = labService.subscribePatientLabs(user.uid, (labList: LabRequest[]) => {
      setLabs(labList.filter((l: LabRequest) => l.status === 'completed'));
    });
    
    return () => {
      unsubRx();
      unsubLabs();
    };
  }, [user]);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmittingRequest(true);
    try {
      await addDoc(collection(db, 'record_requests'), {
        hospitalId: userHospitalId || 'medplus-main', patientId: user.uid,
        patientName: user.displayName || user.email || 'Patient', recordType,
        notes: requestNotes.trim(), status: 'submitted', createdAt: new Date().toISOString(),
      });
      setShowRequestModal(false);
      toast.success('Record request sent to the hospital records team');
      setRequestNotes('');
    } catch (error) {
      console.error(error);
      toast.error('The record request could not be submitted.');
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const handleOpenLab = async (lab: LabRequest) => {
    try {
      if (lab.reportPath) {
        const objectUrl = await labService.getReportObjectUrl(lab.reportPath);
        window.open(objectUrl, '_blank', 'noopener,noreferrer');
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
      } else if (lab.reportUrl) {
        window.open(lab.reportUrl, '_blank', 'noopener,noreferrer');
      } else toast.error('This report has no file attached.');
    } catch (error) {
      console.error(error);
      toast.error('The report could not be opened.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">Medical Records Vault</h1>
          <p className="text-text-secondary mt-1">Access digital prescriptions, lab reports, and request official hospital summaries.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/patient/analysis">
            <Button variant="outline" className="border-primary/30 text-primary">
              <Sparkles className="w-4 h-4 mr-2" /> OCR Scan & Analyze
            </Button>
          </Link>
          <Button onClick={() => setShowRequestModal(true)}>
            <Plus className="w-4 h-4 mr-2" /> Request Records
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {prescriptions.map((rx, idx) => (
          <Card key={rx.id || idx} hoverable className="flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-warning/10 text-warning">
                <Pill className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium text-text-secondary bg-slate-100 px-2.5 py-1 rounded-full capitalize">
                Prescription
              </span>
            </div>
            
            <h3 className="text-lg font-bold text-text-primary mb-1">Digital Prescription</h3>
            <p className="text-sm text-text-secondary mb-4">By {rx.doctorName} · {new Date(rx.createdAt).toLocaleDateString()}</p>
            
            <div className="mt-auto pt-4 border-t border-border flex gap-2">
              <Button variant="outline" className="flex-1 text-sm h-9" onClick={() => {
                generatePrescriptionPDF(rx);
                toast.success("Downloading Prescription PDF...");
              }}>
                <Download className="w-4 h-4 mr-2" /> PDF
              </Button>
            </div>
          </Card>
        ))}

        {labs.map((lab, idx) => (
          <Card key={lab.id || idx} hoverable className="flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-success/10 text-success">
                <FileCode2 className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium text-text-secondary bg-slate-100 px-2.5 py-1 rounded-full capitalize">
                Lab Report
              </span>
            </div>
            
            <h3 className="text-lg font-bold text-text-primary mb-1">{lab.testName}</h3>
            <p className="text-sm text-text-secondary mb-4">By {lab.doctorName} · {new Date(lab.createdAt).toLocaleDateString()}</p>
            
            <div className="mt-auto pt-4 border-t border-border flex gap-2">
              <Button variant="outline" className="flex-1 text-sm h-9" onClick={() => handleOpenLab(lab)}>
                <Download className="w-4 h-4 mr-2" /> View Report
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {prescriptions.length === 0 && labs.length === 0 && <Card className="py-12 text-center"><FileCode2 className="mx-auto h-10 w-10 text-primary/45" /><h2 className="mt-4 text-lg font-bold">No records yet</h2><p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">Prescriptions and completed lab reports will appear here after your care team publishes them.</p></Card>}

      {/* Request Records Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <Card className="max-w-md w-full p-6 bg-white shadow-2xl">
            <h3 className="text-xl font-bold text-text-primary mb-2">Request Official Hospital Records</h3>
            <p className="text-sm text-text-secondary mb-4">
              Submit a formal request to hospital records department for certified medical documents.
            </p>

            <form onSubmit={handleRequestSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">Document Type</label>
                <select
                  value={recordType}
                  onChange={(e) => setRecordType(e.target.value)}
                  className="w-full rounded-xl border border-border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="Comprehensive Discharge Summary">Comprehensive Discharge Summary</option>
                  <option value="Complete Lab History (Past 12 Months)">Complete Lab History (Past 12 Months)</option>
                  <option value="Immunization & Vaccination Records">Immunization & Vaccination Records</option>
                  <option value="Radiology & Imaging Scans">Radiology & Imaging Scans</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">Additional Instructions / Reason</label>
                <textarea
                  rows={3}
                  value={requestNotes}
                  onChange={(e) => setRequestNotes(e.target.value)}
                  placeholder="Specify date ranges, physician names, or second opinion details..."
                  className="w-full rounded-xl border border-border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowRequestModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmittingRequest} className="flex-1">
                  <Send className="w-4 h-4 mr-2" /> Submit Request
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};
