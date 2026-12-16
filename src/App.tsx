import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import type { ComponentType } from 'react';
import { Toaster } from 'react-hot-toast';
import { DashboardLayout } from './layouts/DashboardLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { useAuthBootstrap } from './hooks/useAuth';

const page = (loader: () => Promise<Record<string, unknown>>, name: string) =>
  lazy(async () => ({ default: (await loader())[name] as ComponentType }));

const Landing = page(() => import('./pages/public/Landing'), 'Landing');
const Departments = page(() => import('./pages/public/Departments'), 'Departments');
const Doctors = page(() => import('./pages/public/Doctors'), 'Doctors');
const Contact = page(() => import('./pages/public/Contact'), 'Contact');
const BookAppointment = page(() => import('./pages/public/BookAppointment'), 'BookAppointment');
const Blog = page(() => import('./pages/public/Blog'), 'Blog');
const Login = page(() => import('./pages/auth/Login'), 'Login');
const Register = page(() => import('./pages/auth/Register'), 'Register');
const StaffLogin = page(() => import('./pages/auth/StaffLogin'), 'StaffLogin');
const ForgotPassword = page(() => import('./pages/auth/ForgotPassword'), 'ForgotPassword');
const AccessDenied = page(() => import('./pages/auth/AccessDenied'), 'AccessDenied');
const WorkspaceSettings = page(() => import('./pages/shared/Settings'), 'WorkspaceSettings');
const NotFound = page(() => import('./pages/NotFound'), 'NotFound');
const PatientDashboard = page(() => import('./pages/patient/Dashboard'), 'PatientDashboard');
const NearestHospitals = page(() => import('./pages/patient/NearestHospitals'), 'NearestHospitals');
const SmartScheduler = page(() => import('./pages/patient/SmartScheduler'), 'SmartScheduler');
const PatientAppointments = page(() => import('./pages/patient/Appointments'), 'PatientAppointments');
const PatientRecords = page(() => import('./pages/patient/Records'), 'PatientRecords');
const PatientBilling = page(() => import('./pages/patient/Billing'), 'PatientBilling');
const PatientProfile = page(() => import('./pages/patient/Profile'), 'PatientProfile');
const ScanPrescription = page(() => import('./pages/patient/ScanPrescription'), 'ScanPrescription');
const RecordAnalysis = page(() => import('./pages/patient/RecordAnalysis'), 'RecordAnalysis');
const DoctorDashboard = page(() => import('./pages/doctor/Dashboard'), 'DoctorDashboard');
const DoctorPatients = page(() => import('./pages/doctor/Patients'), 'DoctorPatients');
const DoctorConsultation = page(() => import('./pages/doctor/Consultation'), 'DoctorConsultation');
const DoctorCalendar = page(() => import('./pages/doctor/Calendar'), 'DoctorCalendar');
const ReceptionDashboard = page(() => import('./pages/reception/Dashboard'), 'ReceptionDashboard');
const PharmacyDashboard = page(() => import('./pages/pharmacy/Dashboard'), 'PharmacyDashboard');
const LaboratoryDashboard = page(() => import('./pages/laboratory/Dashboard'), 'LaboratoryDashboard');
const AdminDashboard = page(() => import('./pages/admin/Dashboard'), 'AdminDashboard');
const NLPAnalytics = page(() => import('./pages/admin/NLPAnalytics'), 'NLPAnalytics');

const PageLoading = () => <div className="grid min-h-[45vh] place-items-center"><div className="text-center"><div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-primary/20 border-t-primary" /><p className="mt-3 text-sm font-medium text-text-secondary">Loading securely…</p></div></div>;

function App() {
  // Initialize auth listener
  useAuthBootstrap();

  return (
    <Router>
      <Toaster position="top-right" />
      <Suspense fallback={<PageLoading />}><Routes>
        {/* Public Website Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/book" element={<BookAppointment />} />
          <Route path="/health-library" element={<Blog />} />
          <Route path="/public/departments" element={<Navigate to="/departments" replace />} />
          <Route path="/public/doctors" element={<Navigate to="/doctors" replace />} />
          <Route path="/public/contact" element={<Navigate to="/contact" replace />} />
          <Route path="/public/book" element={<Navigate to="/book" replace />} />
          <Route path="/public/blog" element={<Navigate to="/health-library" replace />} />
        </Route>

        {/* Public Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/staff/login" element={<StaffLogin />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/access-denied" element={<AccessDenied />} />

        {/* Protected Dashboard Routes */}
        {/* Patient Routes */}
        <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
          <Route path="/patient" element={<DashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<PatientDashboard />} />
            <Route path="hospitals" element={<NearestHospitals />} />
            <Route path="scheduler" element={<SmartScheduler />} />
            <Route path="appointments" element={<PatientAppointments />} />
            <Route path="records" element={<PatientRecords />} />
            <Route path="billing" element={<PatientBilling />} />
            <Route path="profile" element={<PatientProfile />} />
            <Route path="scan" element={<ScanPrescription />} />
            <Route path="analysis" element={<RecordAnalysis />} />
            <Route path="settings" element={<WorkspaceSettings />} />
          </Route>
        </Route>

        {/* Doctor Routes */}
        <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
          <Route path="/doctor" element={<DashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DoctorDashboard />} />
            <Route path="patients" element={<DoctorPatients />} />
            <Route path="consultation" element={<DoctorConsultation />} />
            <Route path="calendar" element={<DoctorCalendar />} />
            <Route path="settings" element={<WorkspaceSettings />} />
          </Route>
        </Route>

        {/* Reception Routes */}
        <Route element={<ProtectedRoute allowedRoles={['receptionist']} />}>
          <Route path="/reception" element={<DashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<ReceptionDashboard />} />
            <Route path="appointments" element={<ReceptionDashboard />} />
            <Route path="register" element={<ReceptionDashboard />} />
            <Route path="patients" element={<Navigate to="/reception/register" replace />} />
            <Route path="doctors" element={<Navigate to="/reception/dashboard" replace />} />
            <Route path="settings" element={<WorkspaceSettings />} />
          </Route>
        </Route>

        {/* Pharmacy Routes */}
        <Route element={<ProtectedRoute allowedRoles={['pharmacist']} />}>
          <Route path="/pharmacy" element={<DashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<PharmacyDashboard />} />
            <Route path="inventory" element={<PharmacyDashboard />} />
            <Route path="prescriptions" element={<PharmacyDashboard />} />
            <Route path="settings" element={<WorkspaceSettings />} />
          </Route>
        </Route>

        {/* Laboratory Routes */}
        <Route element={<ProtectedRoute allowedRoles={['lab_technician']} />}>
          <Route path="/lab" element={<DashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<LaboratoryDashboard />} />
            <Route path="requests" element={<LaboratoryDashboard />} />
            <Route path="reports" element={<LaboratoryDashboard />} />
            <Route path="settings" element={<WorkspaceSettings />} />
          </Route>
        </Route>

        {/* Hospital Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/hospital" element={<DashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="nlp-analytics" element={<NLPAnalytics />} />
            <Route path="analytics" element={<AdminDashboard />} />
            <Route path="users" element={<AdminDashboard />} />
            <Route path="billing" element={<AdminDashboard />} />
            <Route path="content" element={<AdminDashboard />} />
            <Route path="reports" element={<Navigate to="/hospital/analytics" replace />} />
            <Route path="settings" element={<WorkspaceSettings />} />
          </Route>
        </Route>
          
        {/* Platform Super Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['super_admin']} />}>
          <Route path="/platform" element={<DashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="hospitals" element={<AdminDashboard />} />
            <Route path="analytics" element={<AdminDashboard />} />
            <Route path="users" element={<AdminDashboard />} />
            <Route path="billing" element={<AdminDashboard />} />
            <Route path="content" element={<AdminDashboard />} />
            <Route path="settings" element={<WorkspaceSettings />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes></Suspense>
    </Router>
  );
}

export default App;
