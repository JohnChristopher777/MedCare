import { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../store';
import {
  Activity, LayoutDashboard, Calendar, Users, Pill, TestTube, FileText,
  Settings, Menu, LogOut, MapPin, X, ReceiptText, ScanLine, Languages,
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { AccessibilityWidget } from '../components/ui/AccessibilityWidget';
import { Brand } from '../components/ui/Brand';
import { ROLE_LABELS } from '../lib/roles';
import type { UserRole } from '../types/auth';

const NAV_ITEMS: Record<UserRole, Array<{ name: string; icon: typeof Activity; path: string }>> = {
  patient: [
    { name: 'Overview', icon: LayoutDashboard, path: '/patient/dashboard' },
    { name: 'Find care', icon: MapPin, path: '/patient/hospitals' },
    { name: 'Symptom guide', icon: Activity, path: '/patient/scheduler' },
    { name: 'Appointments', icon: Calendar, path: '/patient/appointments' },
    { name: 'Health records', icon: FileText, path: '/patient/records' },
    { name: 'Plain-language AI', icon: Languages, path: '/patient/analysis' },
    { name: 'Scan prescription', icon: ScanLine, path: '/patient/scan' },
    { name: 'Billing', icon: ReceiptText, path: '/patient/billing' },
    { name: 'Profile & access', icon: Settings, path: '/patient/profile' },
  ],
  doctor: [
    { name: 'Overview', icon: LayoutDashboard, path: '/doctor/dashboard' },
    { name: 'Patients', icon: Users, path: '/doctor/patients' },
    { name: 'Consultation', icon: FileText, path: '/doctor/consultation' },
    { name: 'Calendar', icon: Calendar, path: '/doctor/calendar' },
    { name: 'Settings', icon: Settings, path: '/doctor/settings' },
  ],
  receptionist: [
    { name: 'Overview', icon: LayoutDashboard, path: '/reception/dashboard' },
    { name: 'Live queue', icon: Calendar, path: '/reception/appointments' },
    { name: 'Register patient', icon: Users, path: '/reception/register' },
    { name: 'Settings', icon: Settings, path: '/reception/settings' },
  ],
  pharmacist: [
    { name: 'Overview', icon: LayoutDashboard, path: '/pharmacy/dashboard' },
    { name: 'Inventory', icon: Pill, path: '/pharmacy/inventory' },
    { name: 'Prescriptions', icon: FileText, path: '/pharmacy/prescriptions' },
    { name: 'Settings', icon: Settings, path: '/pharmacy/settings' },
  ],
  lab_technician: [
    { name: 'Overview', icon: LayoutDashboard, path: '/lab/dashboard' },
    { name: 'Test requests', icon: TestTube, path: '/lab/requests' },
    { name: 'Completed reports', icon: FileText, path: '/lab/reports' },
    { name: 'Settings', icon: Settings, path: '/lab/settings' },
  ],
  admin: [
    { name: 'Overview', icon: LayoutDashboard, path: '/hospital/dashboard' },
    { name: 'AI quality', icon: Activity, path: '/hospital/nlp-analytics' },
    { name: 'Analytics', icon: Activity, path: '/hospital/analytics' },
    { name: 'People & roles', icon: Users, path: '/hospital/users' },
    { name: 'Billing', icon: ReceiptText, path: '/hospital/billing' },
    { name: 'Content', icon: FileText, path: '/hospital/content' },
    { name: 'Settings', icon: Settings, path: '/hospital/settings' },
  ],
  super_admin: [
    { name: 'Overview', icon: LayoutDashboard, path: '/platform/dashboard' },
    { name: 'Hospitals', icon: Activity, path: '/platform/hospitals' },
    { name: 'Analytics', icon: Activity, path: '/platform/analytics' },
    { name: 'Settings', icon: Settings, path: '/platform/settings' },
  ],
};

export const DashboardLayout = () => {
  const { isSidebarOpen, toggleSidebar, user, userRole } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const navItems = userRole ? NAV_ITEMS[userRole] : [];

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const nav = (
    <>
      <div className="flex min-h-18 items-center justify-between border-b border-white/10 px-5">
        <Link to={navItems[0]?.path || '/'} aria-label="Med Plus Care dashboard"><Brand inverted /></Link>
        <button className="rounded-lg p-2 text-white/80 hover:bg-white/10 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="px-5 pb-3 pt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-red-100/70">{userRole ? ROLE_LABELS[userRole] : 'Workspace'}</p>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-5" aria-label="Workspace navigation">
        {navItems.map((item) => {
          const active = location.pathname === item.path || (item.path.endsWith('/dashboard') && location.pathname === item.path.replace('/dashboard', ''));
          return (
            <Link key={item.path} to={item.path} aria-current={active ? 'page' : undefined}
              className={`mb-1 flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${active ? 'bg-white text-primary shadow-[0_12px_30px_-18px_rgba(255,255,255,0.8)]' : 'text-red-50/80 hover:bg-white/10 hover:text-white'}`}>
              <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/12 font-bold uppercase text-white">{user?.email?.charAt(0) || 'U'}</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.displayName || user?.email || 'User'}</p>
            <p className="truncate text-xs text-red-100/70">Secure session</p>
          </div>
          <button onClick={handleLogout} className="rounded-lg p-2 text-red-100/80 hover:bg-white/10 hover:text-white" aria-label="Sign out">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="relative flex min-h-dvh overflow-hidden bg-background">
      <a href="#main-content" className="fixed left-3 top-3 z-[100] -translate-y-24 rounded-lg bg-white px-4 py-2 font-semibold text-primary shadow-lg focus:translate-y-0">Skip to content</a>
      {isSidebarOpen && <aside className="sticky top-0 hidden h-dvh w-68 shrink-0 flex-col bg-gradient-to-b from-[#7f1029] via-[#661023] to-[#410916] lg:flex">{nav}</aside>}

        {mobileOpen && (
          <>
            <button onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm lg:hidden" aria-label="Close navigation overlay" />
            <aside
              className="fixed inset-y-0 left-0 z-50 flex w-[min(86vw,19rem)] flex-col bg-gradient-to-b from-[#7f1029] via-[#661023] to-[#410916] shadow-2xl lg:hidden">
              {nav}
            </aside>
          </>
        )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between border-b border-white/70 bg-white/76 px-4 shadow-[0_12px_32px_-28px_rgba(136,19,55,0.55)] backdrop-blur-2xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="rounded-xl p-2 text-text-secondary hover:bg-primary/7 hover:text-primary lg:hidden" aria-label="Open navigation">
              <Menu className="h-6 w-6" />
            </button>
            <button onClick={toggleSidebar} className="hidden rounded-xl p-2 text-text-secondary hover:bg-primary/7 hover:text-primary lg:block" aria-label={isSidebarOpen ? 'Collapse navigation' : 'Expand navigation'}>
              <Menu className="h-6 w-6" />
            </button>
            {!isSidebarOpen && <Link to={navItems[0]?.path || '/'} className="hidden lg:block"><Brand /></Link>}
            <div className="min-w-0 lg:hidden"><Brand /></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="mr-2 hidden rounded-full bg-primary/8 px-3 py-1 text-xs font-semibold text-primary sm:inline">{userRole ? ROLE_LABELS[userRole] : 'Workspace'}</span>
            <AccessibilityWidget />
          </div>
        </header>
        <main id="main-content" className="medical-grid relative min-w-0 flex-1 px-4 py-5 pb-24 sm:px-6 sm:py-7 lg:px-8 lg:pb-8">
          <div className="ambient-orb -right-24 top-12 h-64 w-64" aria-hidden="true" />
          <div className="page-enter relative mx-auto w-full max-w-7xl"><Outlet /></div>
        </main>

        <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 grid min-h-16 grid-cols-4 border-t border-white/70 bg-white/82 px-1 pt-1 shadow-[0_-10px_28px_-20px_rgba(136,19,55,0.55)] backdrop-blur-2xl lg:hidden" aria-label="Quick navigation">
          {navItems.slice(0, 4).map((item) => {
            const active = location.pathname === item.path;
            return <Link key={item.path} to={item.path} aria-current={active ? 'page' : undefined} className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[0.68rem] font-semibold ${active ? 'text-primary' : 'text-text-secondary'}`}>
              <item.icon className="h-5 w-5" aria-hidden="true" /><span className="max-w-full truncate">{item.name}</span>
            </Link>;
          })}
        </nav>
      </div>
    </div>
  );
};
