import { useState, useEffect, useRef } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Search, Pill, AlertTriangle, FileText, CheckCircle } from 'lucide-react';
import { prescriptionService } from '../../services/prescriptionService';
import type { Prescription } from '../../services/prescriptionService';
import { inventoryService } from '../../services/inventoryService';
import type { Medicine } from '../../services/inventoryService';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store';
import { useLocation, useNavigate } from 'react-router-dom';

export const PharmacyDashboard = () => {
  const userHospitalId = useAppStore((state) => state.userHospitalId);
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'prescriptions' | 'inventory'>('prescriptions');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [inventory, setInventory] = useState<Medicine[]>([]);
  const [isLoadingRx, setIsLoadingRx] = useState(true);
  const [isLoadingInv, setIsLoadingInv] = useState(true);
  
  const prevRxCount = useRef<number>(-1);

  useEffect(() => {
    const hospitalId = userHospitalId || 'medplus-main';
    const unsubRx = prescriptionService.subscribePendingPrescriptions(hospitalId, (rxList: Prescription[]) => {
      setPrescriptions(rxList);
      setIsLoadingRx(false);
      
      // Trigger notification if new prescription arrives
      if (prevRxCount.current !== -1 && rxList.length > prevRxCount.current) {
        toast('New Prescription Received!', { icon: '💊' });
      }
      prevRxCount.current = rxList.length;
    });

    const unsubInv = inventoryService.subscribeInventory(hospitalId, (invList: Medicine[]) => {
      setInventory(invList);
      setIsLoadingInv(false);
    });

    return () => {
      unsubRx();
      unsubInv();
    };
  }, [userHospitalId]);

  useEffect(() => {
    setActiveTab(location.pathname.endsWith('/inventory') ? 'inventory' : 'prescriptions');
  }, [location.pathname]);

  const showTab = (tab: 'prescriptions' | 'inventory') => {
    setActiveTab(tab);
    setSearchTerm('');
    navigate(tab === 'inventory' ? '/pharmacy/inventory' : '/pharmacy/prescriptions');
  };

  const handleIssue = async (id: string) => {
    try {
      await prescriptionService.issuePrescription(id);
      toast.success('Prescription verified and issued');
    } catch (err) {
      console.error(err);
      toast.error('Failed to issue prescription');
    }
  };

  const handleRestock = async (medicine: Medicine) => {
    if (!medicine.id) return;
    try {
      await inventoryService.updateStock(medicine.id, medicine.stock + 25);
      toast.success(`${medicine.name} restocked by 25 units`);
    } catch (error) {
      console.error(error);
      toast.error('Stock could not be updated');
    }
  };

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredPrescriptions = prescriptions.filter((item) => !normalizedSearch
    || [item.id, item.patientName, item.doctorName].some((value) => value?.toLowerCase().includes(normalizedSearch)));
  const filteredInventory = inventory.filter((item) => !normalizedSearch
    || [item.id, item.name, item.status].some((value) => value?.toLowerCase().includes(normalizedSearch)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">Pharmacy</h1>
          <p className="text-text-secondary mt-1">Manage medicine inventory and digital prescriptions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mr-4">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Pending Rx</p>
            <p className="text-2xl font-bold font-heading">{prescriptions.length}</p>
          </div>
        </Card>
        
        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-warning/10 text-warning rounded-xl flex items-center justify-center mr-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Low Stock Alerts</p>
            <p className="text-2xl font-bold font-heading">{inventory.filter((item) => item.status !== 'ok').length}</p>
          </div>
        </Card>

        <Card className="flex items-center p-4">
          <div className="w-12 h-12 bg-success/10 text-success rounded-xl flex items-center justify-center mr-4">
            <Pill className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-text-secondary">Units in stock</p>
            <p className="text-2xl font-bold font-heading">{inventory.reduce((total, item) => total + item.stock, 0)}</p>
          </div>
        </Card>
      </div>

      <div className="flex space-x-2 border-b border-border pb-4 mt-6">
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'prescriptions' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => showTab('prescriptions')}
        >
          Prescription Queue
        </button>
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'inventory' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => showTab('inventory')}
        >
          Medicine Inventory
        </button>
      </div>

      {activeTab === 'prescriptions' ? (
        <Card className="mt-4">
          <div className="flex flex-col md:flex-row justify-between mb-6">
            <h2 className="text-xl font-bold text-text-primary">Prescription Queue</h2>
            <div className="relative mt-2 md:mt-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
              <input 
                type="text" 
                placeholder="Search Rx ID..." 
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search prescriptions"
                className="pl-9 pr-4 py-2 text-sm border border-border rounded-input focus:outline-none focus:ring-2 focus:ring-primary w-full md:w-64"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-sm text-text-secondary">
                  <th className="pb-3 font-medium">Rx ID</th>
                  <th className="pb-3 font-medium">Patient</th>
                  <th className="pb-3 font-medium">Doctor</th>
                  <th className="pb-3 font-medium">Items</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingRx ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-text-secondary">Loading prescriptions...</td>
                  </tr>
                ) : filteredPrescriptions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-text-secondary">{prescriptions.length === 0 ? 'No pending prescriptions.' : 'No prescriptions match your search.'}</td>
                  </tr>
                ) : (
                  filteredPrescriptions.map(item => (
                    <tr key={item.id} className="border-b border-border/50 hover:bg-slate-50 transition-colors">
                      <td className="py-4">
                        <span className="font-bold font-mono text-primary bg-primary/10 px-2 py-1 rounded">{item.id?.substring(0, 8)}</span>
                      </td>
                      <td className="py-4 font-bold">{item.patientName}</td>
                      <td className="py-4 text-sm font-medium">{item.doctorName}</td>
                      <td className="py-4 text-sm">{item.items?.length || 0} meds</td>
                      <td className="py-4">
                        {item.status === 'pending' ? (
                          <span className="text-xs font-medium bg-warning/10 text-warning px-2 py-1 rounded">Pending</span>
                        ) : (
                          <span className="text-xs font-medium bg-success/10 text-success px-2 py-1 rounded">Issued</span>
                        )}
                      </td>
                      <td className="py-4 text-right">
                        {item.status === 'pending' ? (
                          <Button size="sm" onClick={() => handleIssue(item.id!)}>Verify & Issue</Button>
                        ) : (
                          <Button size="sm" variant="outline">View Receipt</Button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="mt-4">
          <div className="flex flex-col md:flex-row justify-between mb-6">
            <h2 className="text-xl font-bold text-text-primary">Inventory Management</h2>
            <div className="relative mt-2 md:mt-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
              <input 
                type="text" 
                placeholder="Search medicines..." 
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search medicine inventory"
                className="pl-9 pr-4 py-2 text-sm border border-border rounded-input focus:outline-none focus:ring-2 focus:ring-primary w-full md:w-64"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-sm text-text-secondary">
                  <th className="pb-3 font-medium">Med ID</th>
                  <th className="pb-3 font-medium">Medicine Name</th>
                  <th className="pb-3 font-medium">Stock Level</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingInv ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-text-secondary">Loading inventory...</td>
                  </tr>
                ) : filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-text-secondary">{inventory.length === 0 ? 'No inventory found.' : 'No medicines match your search.'}</td>
                  </tr>
                ) : (
                  filteredInventory.map(item => (
                    <tr key={item.id} className="border-b border-border/50 hover:bg-slate-50 transition-colors">
                      <td className="py-4">
                        <span className="text-sm font-mono text-text-secondary">{item.id?.substring(0, 8)}</span>
                      </td>
                      <td className="py-4 font-bold">{item.name}</td>
                      <td className="py-4 text-sm font-medium">{item.stock} Units</td>
                      <td className="py-4">
                        {item.status === 'ok' ? (
                          <span className="text-xs font-medium bg-success/10 text-success px-2 py-1 rounded flex items-center w-max"><CheckCircle className="w-3 h-3 mr-1"/> OK</span>
                        ) : item.status === 'low' ? (
                          <span className="text-xs font-medium bg-warning/10 text-warning px-2 py-1 rounded flex items-center w-max"><AlertTriangle className="w-3 h-3 mr-1"/> Low</span>
                        ) : (
                          <span className="text-xs font-medium bg-danger/10 text-danger px-2 py-1 rounded flex items-center w-max"><AlertTriangle className="w-3 h-3 mr-1"/> Critical</span>
                        )}
                      </td>
                      <td className="py-4 text-right">
                        <Button size="sm" variant="outline" onClick={() => handleRestock(item)}>Restock +25</Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
