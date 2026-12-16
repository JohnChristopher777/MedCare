import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, UserRound, Phone, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { AccessibilityWidget } from '../components/ui/AccessibilityWidget';
import { Brand } from '../components/ui/Brand';
import hospitalData from '../data/hospitalDetails.json';
import { useAppStore } from '../store';
import { getRoleHome } from '../lib/roles';

const PUBLIC_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Departments', path: '/departments' },
  { label: 'Doctors', path: '/doctors' },
  { label: 'Health library', path: '/health-library' },
  { label: 'Contact', path: '/contact' },
];

export const PublicLayout = () => {
  const location = useLocation();
  const user = useAppStore((state) => state.user);
  const userRole = useAppStore((state) => state.userRole);
  const [mobileOpen, setMobileOpen] = useState(false);
  const workspacePath = userRole ? getRoleHome(userRole) : '/login';

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const navClass = (path: string) => `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    location.pathname === path ? 'bg-primary/8 text-primary' : 'text-text-secondary hover:bg-primary/6 hover:text-primary'
  }`;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background">
      <div className="ambient-orb -right-28 top-36 h-72 w-72" aria-hidden="true" />
      <a href="#public-content" className="fixed left-3 top-3 z-[100] -translate-y-24 rounded-lg bg-white px-4 py-2 font-semibold text-primary shadow-lg focus:translate-y-0">Skip to content</a>
      <div className="bg-gradient-to-r from-[#7f1029] via-primary to-[#9f1239] text-white">
        <div className="mx-auto flex min-h-9 max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-xs sm:px-6 lg:px-8">
          <p className="font-medium">Connected care for every person</p>
          <a href={`tel:${hospitalData.contact.emergencyPhone.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1.5 font-semibold text-red-50 hover:text-white">
            <Phone className="h-3.5 w-3.5" aria-hidden="true" /> Emergency line <span className="hidden sm:inline">{hospitalData.contact.emergencyPhone}</span>
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-white/70 bg-white/78 shadow-[0_12px_35px_-28px_rgba(136,19,55,0.6)] backdrop-blur-2xl">
        <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="Med Plus Care home"><Brand /></Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {PUBLIC_LINKS.map((item) => <Link key={item.path} to={item.path} className={navClass(item.path)} aria-current={location.pathname === item.path ? 'page' : undefined}>{item.label}</Link>)}
          </nav>
          <div className="flex items-center gap-1.5">
            <AccessibilityWidget />
            <Link to={workspacePath} className="hidden sm:block">
              <Button variant="ghost" size="sm"><UserRound className="h-4 w-4" />{user ? 'My workspace' : 'Sign in'}</Button>
            </Link>
            <Link to="/book" className="hidden md:block"><Button size="sm">Book a visit <ArrowRight className="h-4 w-4" /></Button></Link>
            <button onClick={() => setMobileOpen((open) => !open)} className="rounded-xl p-2 text-text-secondary hover:bg-primary/7 hover:text-primary lg:hidden" aria-expanded={mobileOpen} aria-controls="mobile-public-nav" aria-label={mobileOpen ? 'Close menu' : 'Open menu'}>
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav id="mobile-public-nav" className="border-t border-border bg-white px-4 py-4 shadow-xl lg:hidden" aria-label="Mobile navigation">
            <div className="mx-auto grid max-w-7xl gap-1">
              {PUBLIC_LINKS.map((item) => <Link key={item.path} to={item.path} className={`${navClass(item.path)} min-h-11`}>{item.label}</Link>)}
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Link to={workspacePath}><Button variant="secondary" className="w-full">{user ? 'Workspace' : 'Sign in'}</Button></Link>
                <Link to="/book"><Button className="w-full">Book a visit</Button></Link>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main id="public-content" className="page-enter relative z-10 min-w-0 flex-1"><Outlet /></main>

      <footer className="relative z-10 mt-auto bg-gradient-to-br from-[#5f1024] via-[#7f1029] to-[#4a0b1b] text-red-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 lg:px-8">
          <div className="md:col-span-5">
            <Brand inverted />
            <p className="mt-4 max-w-md text-sm leading-6 text-red-50/75">Accessible appointments, understandable health information, and secure records—designed around patients and their care teams.</p>
          </div>
          <div className="md:col-span-2">
            <h2 className="text-sm font-bold text-white">Care</h2>
            <ul className="mt-4 space-y-3 text-sm text-red-50/75">
              <li><Link to="/doctors" className="hover:text-white">Find a doctor</Link></li>
              <li><Link to="/departments" className="hover:text-white">Departments</Link></li>
              <li><Link to="/book" className="hover:text-white">Appointments</Link></li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <h2 className="text-sm font-bold text-white">Support</h2>
            <ul className="mt-4 space-y-3 text-sm text-red-50/75">
              <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
              <li><Link to="/staff/login" className="hover:text-white">Staff sign in</Link></li>
              <li><a href={`mailto:${hospitalData.contact.email}`} className="hover:text-white">Email support</a></li>
            </ul>
          </div>
          <div className="md:col-span-3">
            <h2 className="text-sm font-bold text-white">Hours & location</h2>
            <p className="mt-4 text-sm text-red-50/75">{hospitalData.workingHours.opd}</p>
            <p className="mt-2 text-sm text-red-50/75">Emergency care: {hospitalData.workingHours.emergency}</p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-red-50/60 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} {hospitalData.name}. All rights reserved.</p>
            <p>For emergencies, contact local emergency services immediately.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
