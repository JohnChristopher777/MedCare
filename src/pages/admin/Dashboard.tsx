import { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Users, DollarSign, Activity, Calendar, Search, TrendingUp, Database, Plus, Download } from 'lucide-react';
import { seedDatabase } from '../../services/seedService';
import { billingService } from '../../services/billingService';
import type { Bill } from '../../services/billingService';
import { Input } from '../../components/ui/Input';
import { collection, getDocs, updateDoc, doc, addDoc, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAppStore } from '../../store';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { generateInvoicePDF } from '../../utils/pdfGenerator';

export const AdminDashboard = () => {
  const userHospitalId = useAppStore((state) => state.userHospitalId);
  const userRole = useAppStore((state) => state.userRole);
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'analytics' | 'staff' | 'billing' | 'content'>('analytics');
  const [users, setUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [bills, setBills] = useState<Bill[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Invoice form state
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [patientId, setPatientId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  // Content Management forms state
  const [docName, setDocName] = useState('');
  const [docSpecialty, setDocSpecialty] = useState('');
  const [docExp, setDocExp] = useState('');

  const [blogTitle, setBlogTitle] = useState('');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [blogAuthor, setBlogAuthor] = useState('');

  const [isSavingContent, setIsSavingContent] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [billSearch, setBillSearch] = useState('');

  useEffect(() => {
    if (location.pathname.endsWith('/users')) setActiveTab('staff');
    else if (location.pathname.endsWith('/billing')) setActiveTab('billing');
    else if (location.pathname.endsWith('/content')) setActiveTab('content');
    else if (location.pathname.endsWith('/analytics')) setActiveTab('analytics');
    else setActiveTab('analytics');
  }, [location.pathname]);

  const showTab = (tab: 'analytics' | 'staff' | 'billing' | 'content') => {
    setActiveTab(tab);
    const root = userRole === 'super_admin' ? '/platform' : '/hospital';
    const segment = tab === 'staff' ? 'users' : tab;
    navigate(`${root}/${segment}`);
  };

  useEffect(() => {
    const hospitalId = userHospitalId || 'medplus-main';
    const unsub = billingService.subscribeAllBills(hospitalId, (billsList: Bill[]) => setBills(billsList));

    // Fetch users
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const usersQuery = userRole === 'super_admin' ? collection(db, 'users') : query(collection(db, 'users'), where('hospitalId', '==', hospitalId));
        const snap = await getDocs(usersQuery);
        setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));

        const appointmentsQuery = userRole === 'super_admin' ? collection(db, 'appointments') : query(collection(db, 'appointments'), where('hospitalId', '==', hospitalId));
        const apptsSnap = await getDocs(appointmentsQuery);
        setAppointments(apptsSnap.docs.map(d => ({ id: d.id, ...d.data() })));

        const docsSnap = await getDocs(collection(db, 'doctors'));
        setDoctors(docsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error("Error fetching data", err);
      }
      setLoadingUsers(false);
    };

    fetchUsers();

    return () => unsub();
  }, [userHospitalId, userRole]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      console.error("Failed to update role", err);
      alert("Failed to update user role.");
    }
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    await seedDatabase();
    setIsSeeding(false);
    alert('Database seeded successfully! Check public pages or switch roles to see the data.');
  };

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingContent(true);
    try {
      await addDoc(collection(db, 'doctors'), {
        hospitalId: userHospitalId || 'medplus-main',
        name: docName,
        specialty: docSpecialty,
        experience: docExp,
        rating: 5.0,
        reviews: 0,
        image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400',
        available: true,
        createdAt: new Date().toISOString()
      });
      setDocName(''); setDocSpecialty(''); setDocExp('');
      alert('Doctor added successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to add doctor.');
    } finally {
      setIsSavingContent(false);
    }
  };

  const handleAddBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingContent(true);
    try {
      await addDoc(collection(db, 'blogs'), {
        hospitalId: userHospitalId || 'medplus-main',
        title: blogTitle,
        excerpt: blogExcerpt,
        content: blogContent,
        author: blogAuthor,
        category: 'Health',
        readTime: '5 min read',
        image: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&q=80&w=800',
        date: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString()
      });
      setBlogTitle(''); setBlogExcerpt(''); setBlogContent(''); setBlogAuthor('');
      alert('Blog post added successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to add blog.');
    } finally {
      setIsSavingContent(false);
    }
  };

  const handleGenerateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      const hospitalId = userHospitalId || 'medplus-main';
      await billingService.createBill({
        hospitalId,
        patientId,
        patientName,
        amount: parseFloat(amount),
        description,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 7 days from now
      });
      setShowInvoiceForm(false);
      setPatientId(''); setPatientName(''); setAmount(''); setDescription('');
      alert('Invoice generated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to generate invoice.');
    } finally {
      setIsGenerating(false);
    }
  };

  const normalizedUserSearch = userSearch.trim().toLowerCase();
  const filteredUsers = users.filter((user) => !normalizedUserSearch
    || [user.name, user.email, user.role, user.uid]
      .some((value) => String(value || '').toLowerCase().includes(normalizedUserSearch)));
  const normalizedBillSearch = billSearch.trim().toLowerCase();
  const filteredBills = bills.filter((bill) => !normalizedBillSearch
    || [bill.id, bill.patientId, bill.patientName, bill.description, bill.status]
      .some((value) => String(value || '').toLowerCase().includes(normalizedBillSearch)));

  const copyUserId = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      toast.success('User ID copied');
    } catch {
      toast.error('Could not copy the user ID');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">Admin Console</h1>
          <p className="text-text-secondary mt-1">Hospital overview, staff management, and global billing.</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          {userRole === 'super_admin' && <Button variant="outline" onClick={handleSeed} isLoading={isSeeding}><Database className="w-4 h-4 mr-2" /> Seed demo data</Button>}
        </div>
      </div>

      <div className="flex space-x-2 border-b border-border pb-4">
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'analytics' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => showTab('analytics')}
        >
          Analytics & Overview
        </button>
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'staff' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => showTab('staff')}
        >
          Staff Management
        </button>
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'billing' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => showTab('billing')}
        >
          Global Billing
        </button>
        <button
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'content' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-slate-100'}`}
          onClick={() => showTab('content')}
        >
          Content Management
        </button>
      </div>

      {activeTab === 'analytics' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
                <span className="text-success text-xs font-bold flex items-center bg-success/10 px-2 py-1 rounded">
                  <TrendingUp className="w-3 h-3 mr-1" /> +12%
                </span>
              </div>
              <p className="text-sm text-text-secondary">Today's Revenue</p>
              <p className="text-2xl font-bold font-heading">
                ${bills.filter(b => b.status === 'paid').reduce((sum, b) => sum + b.amount, 0).toFixed(2)}
              </p>
            </Card>

            <Card className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-info/10 text-info rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
              </div>
              <p className="text-sm text-text-secondary">Total Patients Today</p>
              <p className="text-2xl font-bold font-heading">{users.filter(u => u.role === 'patient').length}</p>
            </Card>

            <Card className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-warning/10 text-warning rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6" />
                </div>
              </div>
              <p className="text-sm text-text-secondary">Appointments</p>
              <p className="text-2xl font-bold font-heading">{appointments.length}</p>
            </Card>

            <Card className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-success/10 text-success rounded-xl flex items-center justify-center">
                  <Activity className="w-6 h-6" />
                </div>
              </div>
              <p className="text-sm text-text-secondary">Active Doctors</p>
              <p className="text-2xl font-bold font-heading">{doctors.length}</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6 min-h-75">
              <h3 className="font-bold text-text-primary mb-6">Recent Billing Activity</h3>
              <div className="space-y-4">
                {bills.slice(0, 5).map(bill => (
                  <div key={bill.id} className="flex justify-between items-center border-b border-border pb-3 last:border-0 last:pb-0">
                    <div>
                      <p className="font-bold text-sm text-text-primary">{bill.patientName}</p>
                      <p className="text-xs text-text-secondary">{bill.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm text-text-primary">${bill.amount.toFixed(2)}</p>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        bill.status === 'paid' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                      }`}>
                        {bill.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
                {bills.length === 0 && <p className="text-sm text-text-secondary">No recent bills found.</p>}
              </div>
            </Card>
            <Card className="p-6 min-h-75">
              <h3 className="font-bold text-text-primary mb-6">System Users</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-text-secondary">Patients</span>
                    <span className="font-bold text-text-primary">{users.filter(u => u.role === 'patient').length}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: `${Math.max(10, Math.min(100, (users.filter(u => u.role === 'patient').length / Math.max(1, users.length)) * 100))}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-text-secondary">Doctors</span>
                    <span className="font-bold text-text-primary">{doctors.length}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-success h-2 rounded-full" style={{ width: `${Math.max(10, Math.min(100, (doctors.length / Math.max(1, users.length)) * 100))}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-text-secondary">Admin & Staff</span>
                    <span className="font-bold text-text-primary">{users.filter(u => ['admin', 'super_admin', 'receptionist', 'pharmacist', 'lab_technician'].includes(u.role)).length}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-warning h-2 rounded-full" style={{ width: `${Math.max(10, Math.min(100, (users.filter(u => ['admin', 'super_admin', 'receptionist', 'pharmacist', 'lab_technician'].includes(u.role)).length / Math.max(1, users.length)) * 100))}%` }}></div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'staff' && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row justify-between mb-6">
            <h2 className="text-xl font-bold text-text-primary">User Management</h2>
            <div className="flex space-x-2 mt-4 md:mt-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={userSearch}
                  onChange={(event) => setUserSearch(event.target.value)}
                  aria-label="Search users"
                  className="pl-9 pr-4 py-2 text-sm border border-border rounded-input focus:outline-none focus:ring-2 focus:ring-primary w-full md:w-64"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-sm text-text-secondary">
                  <th className="pb-3 font-medium">UID</th>
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {loadingUsers ? (
                  <tr><td colSpan={5} className="py-4 text-center">Loading users...</td></tr>
                ) : filteredUsers.map(user => (
                  <tr key={user.id} className="border-b border-border/50 hover:bg-slate-50 transition-colors">
                    <td className="py-4">
                      <span className="font-bold font-mono text-primary bg-primary/10 px-2 py-1 rounded text-xs">{user.uid.substring(0,8)}</span>
                    </td>
                    <td className="py-4 font-bold">{user.name}</td>
                    <td className="py-4 text-sm text-text-secondary">{user.email}</td>
                    <td className="py-4 text-sm font-medium">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="border border-border rounded px-2 py-1 bg-white text-sm focus:outline-none"
                      >
                        <option value="patient">Patient</option>
                        <option value="doctor">Doctor</option>
                        <option value="receptionist">Receptionist</option>
                        <option value="pharmacist">Pharmacist</option>
                        <option value="lab_technician">Lab Technician</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>
                    <td className="py-4 text-right">
                      <Button size="sm" variant="outline" onClick={() => copyUserId(user.uid)}>Copy ID</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'billing' && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row justify-between mb-6">
            <h2 className="text-xl font-bold text-text-primary">Global Invoices</h2>
            <div className="flex space-x-2 mt-4 md:mt-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="text"
                  placeholder="Search invoice..."
                  value={billSearch}
                  onChange={(event) => setBillSearch(event.target.value)}
                  aria-label="Search invoices"
                  className="pl-9 pr-4 py-2 text-sm border border-border rounded-input focus:outline-none focus:ring-2 focus:ring-primary w-full md:w-64"
                />
              </div>
              <Button onClick={() => setShowInvoiceForm(!showInvoiceForm)}>
                {showInvoiceForm ? 'Cancel' : <><Plus className="w-4 h-4 mr-2" /> Generate Invoice</>}
              </Button>
            </div>
          </div>

          {showInvoiceForm ? (
            <Card className="mb-6 border border-primary/20 bg-primary/5">
              <h3 className="font-bold mb-4">Create New Invoice</h3>
              <form onSubmit={handleGenerateInvoice} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Patient ID" placeholder="e.g. PAT-1" required value={patientId} onChange={e => setPatientId(e.target.value)} />
                <Input label="Patient Name" placeholder="e.g. John Doe" required value={patientName} onChange={e => setPatientName(e.target.value)} />
                <Input label="Amount ($)" type="number" step="0.01" placeholder="e.g. 150.00" required value={amount} onChange={e => setAmount(e.target.value)} />
                <Input label="Description" placeholder="e.g. Consultation Fee" required value={description} onChange={e => setDescription(e.target.value)} />
                <div className="md:col-span-2 flex justify-end mt-2">
                  <Button type="submit" isLoading={isGenerating}>Submit Invoice</Button>
                </div>
              </form>
            </Card>
          ) : null}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-sm text-text-secondary">
                  <th className="pb-3 font-medium">Invoice ID</th>
                  <th className="pb-3 font-medium">Patient</th>
                  <th className="pb-3 font-medium">Description</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map(bill => (
                  <tr key={bill.id} className="border-b border-border/50 hover:bg-slate-50 transition-colors">
                    <td className="py-4 font-mono text-primary bg-primary/10 px-2 rounded inline-block mt-2 text-sm">{bill.id?.substring(0,8)}</td>
                    <td className="py-4 font-bold">{bill.patientName} <span className="text-xs text-text-secondary font-normal block">{bill.patientId}</span></td>
                    <td className="py-4 text-sm">{bill.description}</td>
                    <td className="py-4 font-medium">${bill.amount.toFixed(2)}</td>
                    <td className="py-4">
                      {bill.status === 'paid' ? (
                        <span className="text-xs font-medium bg-success/10 text-success px-2 py-1 rounded">Paid</span>
                      ) : bill.status === 'overdue' ? (
                        <span className="text-xs font-medium bg-danger/10 text-danger px-2 py-1 rounded">Overdue</span>
                      ) : (
                        <span className="text-xs font-medium bg-warning/10 text-warning px-2 py-1 rounded">Pending</span>
                      )}
                    </td>
                    <td className="py-4 text-right">
                      <Button size="sm" variant="outline" onClick={() => { generateInvoicePDF(bill); toast.success('Invoice downloaded'); }}>
                        <Download className="w-4 h-4 mr-1" /> PDF
                      </Button>
                    </td>
                  </tr>
                ))}
                {filteredBills.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-text-secondary">
                      <DollarSign className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p>No invoices found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'content' && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
            <h2 className="text-xl font-bold text-text-primary">Content Management</h2>
            <p className="text-sm text-text-secondary">Push public content live to the database.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Add Doctor Form */}
            <div>
              <h3 className="font-bold text-lg mb-4 text-primary">Add New Doctor</h3>
              <form onSubmit={handleAddDoctor} className="space-y-4">
                <Input label="Doctor Name" placeholder="e.g. Dr. Sarah Jenkins" required value={docName} onChange={e => setDocName(e.target.value)} />
                <Input label="Specialty" placeholder="e.g. Cardiology" required value={docSpecialty} onChange={e => setDocSpecialty(e.target.value)} />
                <Input label="Experience (Years)" type="number" placeholder="e.g. 15" required value={docExp} onChange={e => setDocExp(e.target.value)} />
                <Button type="submit" isLoading={isSavingContent}>Publish Doctor Profile</Button>
              </form>
            </div>

            {/* Add Blog Form */}
            <div>
              <h3 className="font-bold text-lg mb-4 text-primary">Publish Blog Post</h3>
              <form onSubmit={handleAddBlog} className="space-y-4">
                <Input label="Blog Title" placeholder="e.g. Understanding Heart Health" required value={blogTitle} onChange={e => setBlogTitle(e.target.value)} />
                <Input label="Author" placeholder="e.g. Dr. Sarah Jenkins" required value={blogAuthor} onChange={e => setBlogAuthor(e.target.value)} />
                <Input label="Excerpt" placeholder="Brief summary..." required value={blogExcerpt} onChange={e => setBlogExcerpt(e.target.value)} />
                <div className="space-y-1">
                  <label className="text-sm font-medium text-text-primary">Content</label>
                  <textarea
                    required
                    value={blogContent}
                    onChange={e => setBlogContent(e.target.value)}
                    className="w-full min-h-30 px-3 py-2 border border-border rounded-input text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Write the full blog content here..."
                  ></textarea>
                </div>
                <Button type="submit" isLoading={isSavingContent}>Publish Blog Post</Button>
              </form>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
