import { useState, useEffect, useRef } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Search, TestTube, FileText, CheckCircle, Upload } from 'lucide-react';
import { labService } from '../../services/labService';
import type { LabRequest } from '../../services/labService';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store';
import { useLocation, useNavigate } from 'react-router-dom';

export const LaboratoryDashboard = () => {
  const userHospitalId = useAppStore((state) => state.userHospitalId);
  const [activeTab, setActiveTab] = useState<'requests' | 'completed'>('requests');
  const [pendingRequests, setPendingRequests] = useState<LabRequest[]>([]);
  const [completedReports, setCompletedReports] = useState<LabRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  
  const prevLabCount = useRef<number>(-1);

  useEffect(() => {
    const hospitalId = userHospitalId || 'medplus-main';
    const unsubPending = labService.subscribePendingRequests(hospitalId, (reqs: LabRequest[]) => {
      setPendingRequests(reqs);
      setIsLoading(false);
      
      // Trigger notification if new lab request arrives
      if (prevLabCount.current !== -1 && reqs.length > prevLabCount.current) {
        toast('New lab request received');
      }
      prevLabCount.current = reqs.length;
    });
    const unsubCompleted = labService.subscribeCompletedReports(hospitalId, (reqs: LabRequest[]) => {
      setCompletedReports(reqs);
    });

    return () => {
      unsubPending();
      unsubCompleted();
    };
  }, [userHospitalId]);

  useEffect(() => {
    setActiveTab(location.pathname.endsWith('/reports') ? 'completed' : 'requests');
  }, [location.pathname]);

  const handleUpload = async (request: LabRequest, file?: File) => {
    if (!file || !request.id) return;
    setUploadingId(request.id);
    try {
      await labService.uploadReportFile(request, file);
      toast.success('Lab report uploaded securely');
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : 'Failed to upload report');
    } finally {
      setUploadingId(null);
    }
  };

  const handleOpenReport = async (item: LabRequest) => {
    try {
      if (item.reportPath) {
        const objectUrl = await labService.getReportObjectUrl(item.reportPath);
        window.open(objectUrl, '_blank', 'noopener,noreferrer');
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
      } else if (item.reportUrl) {
        window.open(item.reportUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      console.error(error);
      toast.error('The report could not be opened.');
    }
  };

  const sourceRequests = activeTab === 'requests' ? pendingRequests : completedReports;
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredRequests = sourceRequests.filter((item) => !normalizedSearch
    || [item.id, item.patientName, item.testName, item.status]
      .some((value) => value?.toLowerCase().includes(normalizedSearch)));

  const showTab = (tab: 'requests' | 'completed') => {
    setActiveTab(tab);
    setSearchTerm('');
    navigate(tab === 'completed' ? '/lab/reports' : '/lab/requests');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">Laboratory</h1>
          <p className="text-text-secondary mt-1">Manage test requests, process samples, and upload reports.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-warning/10 text-warning rounded-xl flex items-center justify-center mr-4">
            <TestTube className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Pending Samples</p>
            <p className="text-2xl font-bold font-heading">
              {pendingRequests.length}
            </p>
          </div>
        </Card>
        
        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-success/10 text-success rounded-xl flex items-center justify-center mr-4">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Reports Uploaded</p>
            <p className="text-2xl font-bold font-heading">
              {completedReports.length}
            </p>
          </div>
        </Card>
      </div>

      <div className="flex space-x-2 border-b border-border pb-4 mt-6">
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'requests' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => showTab('requests')}
        >
          Test Requests
        </button>
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'completed' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => showTab('completed')}
        >
          Completed Reports
        </button>
      </div>

      <Card className="mt-4">
        <div className="flex flex-col md:flex-row justify-between mb-6">
          <h2 className="text-xl font-bold text-text-primary">
            {activeTab === 'requests' ? 'Pending Samples' : 'Completed Tests'}
          </h2>
          <div className="relative mt-2 md:mt-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input 
              type="text" 
              placeholder="Search by ID or Patient..." 
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Search laboratory requests"
              className="pl-9 pr-4 py-2 text-sm border border-border rounded-input focus:outline-none focus:ring-2 focus:ring-primary w-full md:w-64"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border text-sm text-text-secondary">
                <th className="pb-3 font-medium">Lab ID</th>
                <th className="pb-3 font-medium">Patient</th>
                <th className="pb-3 font-medium">Test Name</th>
                <th className="pb-3 font-medium">Ordered By</th>
                <th className="pb-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-text-secondary">
                    Loading requests...
                  </td>
                </tr>
              ) : filteredRequests.map(item => (
                <tr key={item.id} className="border-b border-border/50 hover:bg-slate-50 transition-colors">
                  <td className="py-4">
                    <span className="font-bold font-mono text-primary bg-primary/10 px-2 py-1 rounded">{item.id?.substring(0, 8)}</span>
                  </td>
                  <td className="py-4 font-bold">{item.patientName}</td>
                  <td className="py-4 text-sm font-medium">{item.testName}</td>
                  <td className="py-4 text-sm text-text-secondary">{item.doctorName}<br/><span className="text-xs">{new Date(item.createdAt).toLocaleDateString()}</span></td>
                  <td className="py-4 text-right">
                    {item.status === 'pending' ? (
                      <label className={`inline-flex min-h-10 cursor-pointer items-center justify-center rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover ${uploadingId === item.id ? 'pointer-events-none opacity-60' : ''}`}>
                        <Upload className="mr-2 h-4 w-4" /> {uploadingId === item.id ? 'Uploading…' : 'Upload PDF'}
                        <input type="file" accept="application/pdf" className="sr-only" disabled={uploadingId === item.id} onChange={(event) => handleUpload(item, event.target.files?.[0])} />
                      </label>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => handleOpenReport(item)} disabled={!item.reportPath && !item.reportUrl}><CheckCircle className="mr-2 h-4 w-4 text-success" /> View report</Button>
                    )}
                  </td>
                </tr>
              ))}
              {!isLoading && filteredRequests.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-text-secondary">
                    <TestTube className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p>No records found.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
