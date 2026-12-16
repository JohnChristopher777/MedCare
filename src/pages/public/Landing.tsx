import { Link } from 'react-router-dom';
import {
  ArrowRight, CalendarCheck, Clock3, FileHeart, Languages, LockKeyhole,
  Search, ShieldCheck, Sparkles, Stethoscope, UsersRound,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SEO } from '../../components/SEO';

const CARE_PATHS = [
  { icon: Search, title: 'Find the right doctor', copy: 'Search by specialty, location, and availability.', path: '/doctors', action: 'Find a doctor' },
  { icon: CalendarCheck, title: 'Book without the phone queue', copy: 'Choose a convenient time and keep every visit in one place.', path: '/book', action: 'Book a visit' },
  { icon: FileHeart, title: 'Understand your records', copy: 'Turn medical terminology into clear, patient-friendly language.', path: '/login', action: 'Open patient portal' },
];

const TRUST_POINTS = [
  { icon: LockKeyhole, title: 'Private by design', copy: 'Role-based access keeps each person limited to the information needed for care.' },
  { icon: Languages, title: 'Made to be understood', copy: 'Plain-language explanations and multilingual support reduce medical jargon.' },
  { icon: UsersRound, title: 'One connected workflow', copy: 'Patients, doctors, reception, labs, and pharmacy work from the same care timeline.' },
];

export const Landing = () => (
  <div className="overflow-hidden bg-transparent">
    <SEO title="Connected healthcare" description="Book care, access secure health records, and understand medical information with Med+ Care." />

    <section className="medical-grid relative border-b border-border bg-[radial-gradient(circle_at_75%_20%,rgba(244,63,94,0.18),transparent_34%),linear-gradient(180deg,#fffafa_0%,#fff1f3_100%)]">
      <div className="ambient-orb -left-24 top-24 h-72 w-72" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_.9fr] lg:px-8 lg:py-24">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/80 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-primary shadow-sm">
            <ShieldCheck className="h-4 w-4" /> Care that connects
          </div>
          <h1 className="mt-6 max-w-3xl text-[clamp(2.5rem,7vw,4.75rem)] font-bold leading-[1.02] text-text-primary">
            Healthcare should feel <span className="text-primary">clear and human.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-text-secondary sm:text-xl">
            Med+ Care helps you find care, manage appointments, and understand your health records—while giving every care team a secure, real-time workspace.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/book"><Button size="lg" className="w-full sm:w-auto">Book an appointment <ArrowRight className="h-5 w-5" /></Button></Link>
            <Link to="/doctors"><Button size="lg" variant="secondary" className="w-full sm:w-auto"><Search className="h-5 w-5" /> Find a doctor</Button></Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-text-secondary">
            <span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4 text-primary" /> Book in minutes</span>
            <span className="inline-flex items-center gap-2"><Languages className="h-4 w-4 text-primary" /> Plain-language support</span>
            <span className="inline-flex items-center gap-2"><LockKeyhole className="h-4 w-4 text-primary" /> Role-protected records</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-8 -z-10 rounded-full bg-primary/10 blur-3xl" />
          <Card glass className="overflow-hidden p-0 shadow-[0_30px_80px_-35px_rgba(136,19,55,0.48)]">
            <div className="flex items-center justify-between border-b border-border bg-slate-50/80 px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">Your care today</p>
                <p className="mt-1 font-semibold text-text-primary">Everything in one place</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary"><Stethoscope className="h-5 w-5" /></span>
            </div>
            <div className="space-y-4 p-5 sm:p-6">
              <div className="rounded-2xl bg-gradient-to-br from-[#8f1532] via-primary to-[#691125] p-5 text-white shadow-lg">
                <div className="flex items-start justify-between gap-4">
                  <div><p className="text-xs font-semibold uppercase tracking-wider text-red-100/75">Next appointment</p><p className="mt-2 text-xl font-bold">General medicine</p><p className="mt-1 text-sm text-red-50/80">Tomorrow · 10:30 AM</p></div>
                  <CalendarCheck className="h-7 w-7 text-red-100" />
                </div>
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full w-3/4 rounded-full bg-red-100" /></div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-background p-4"><FileHeart className="h-5 w-5 text-primary" /><p className="mt-3 text-sm font-bold">Health records</p><p className="mt-1 text-xs text-text-secondary">Securely organised</p></div>
                <div className="rounded-xl border border-border bg-background p-4"><Sparkles className="h-5 w-5 text-primary" /><p className="mt-3 text-sm font-bold">Explain my report</p><p className="mt-1 text-xs text-text-secondary">Clinical + everyday language</p></div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-success/20 bg-success/5 p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-success/10 text-success"><ShieldCheck className="h-5 w-5" /></span>
                <p className="text-sm font-medium text-text-primary">Your care team sees only what their role allows.</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>

    <section className="bg-white/70 py-16 backdrop-blur-sm sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Start with what you need</p><h2 className="mt-3 text-3xl font-bold sm:text-4xl">A simpler path through care</h2><p className="mt-4 text-lg text-text-secondary">Clear next steps replace crowded dashboards and confusing medical language.</p></div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {CARE_PATHS.map((item) => <Card key={item.title} hoverable className="group flex h-full flex-col">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/9 text-primary"><item.icon className="h-5 w-5" /></span>
            <h3 className="mt-5 text-xl font-bold">{item.title}</h3><p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">{item.copy}</p>
            <Link to={item.path} className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary">{item.action}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
          </Card>)}
        </div>
      </div>
    </section>

    <section className="border-y border-border bg-background py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:px-8">
        <div><p className="text-sm font-bold uppercase tracking-[0.14em] text-primary">Universal by design</p><h2 className="mt-3 text-3xl font-bold sm:text-4xl">Built for people, not paperwork</h2><p className="mt-4 text-text-secondary">Readable typography, clear status language, keyboard-friendly controls, and responsive layouts support more people on more devices.</p></div>
        <div className="grid gap-4 sm:grid-cols-3">
          {TRUST_POINTS.map((item) => <div key={item.title} className="rounded-2xl border border-border bg-white p-5"><item.icon className="h-6 w-6 text-primary" /><h3 className="mt-4 text-base font-bold">{item.title}</h3><p className="mt-2 text-sm leading-6 text-text-secondary">{item.copy}</p></div>)}
        </div>
      </div>
    </section>

    <section className="bg-white/70 py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#8f1532] via-primary to-[#5f1024] px-6 py-10 text-center text-white shadow-[0_30px_70px_-35px_rgba(136,19,55,0.85)] sm:px-12 sm:py-14">
          <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
          <h2 className="relative text-3xl font-bold sm:text-4xl">Ready when you need care.</h2><p className="relative mx-auto mt-4 max-w-2xl text-red-50/80">Book a visit or sign in to see appointments, reports, prescriptions, and bills in one accessible workspace.</p>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link to="/book"><Button size="lg" className="w-full bg-white text-primary hover:bg-red-50 sm:w-auto">Book now</Button></Link><Link to="/login"><Button size="lg" variant="outline" className="w-full border-white/30 text-white hover:bg-white/10 sm:w-auto">Open my workspace</Button></Link></div>
        </div>
      </div>
    </section>
  </div>
);
