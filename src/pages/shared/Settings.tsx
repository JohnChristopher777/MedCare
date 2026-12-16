import { LockKeyhole, Languages, Accessibility, BellRing } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { AccessibilityWidget } from '../../components/ui/AccessibilityWidget';

export const WorkspaceSettings = () => <div className="space-y-6">
  <div><p className="text-sm font-bold uppercase tracking-[0.12em] text-primary">Preferences</p><h1 className="mt-2 text-3xl font-bold">Settings</h1><p className="mt-2 text-text-secondary">Personalise the workspace without changing your clinical access.</p></div>
  <div className="grid gap-5 md:grid-cols-2">
    <Card><div className="flex items-start gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/9 text-primary"><Accessibility className="h-5 w-5" /></span><div><h2 className="text-lg font-bold">Accessibility</h2><p className="mt-1 text-sm text-text-secondary">Adjust text size and contrast. Settings apply throughout the app.</p><div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2"><span className="text-sm font-semibold">Open controls</span><AccessibilityWidget /></div></div></div></Card>
    <Card><div className="flex items-start gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/9 text-primary"><Languages className="h-5 w-5" /></span><div><h2 className="text-lg font-bold">Language</h2><p className="mt-1 text-sm text-text-secondary">Choose a translation when using the plain-language record assistant.</p><p className="mt-4 text-xs font-semibold text-primary">Available in the record analysis screen</p></div></div></Card>
    <Card><div className="flex items-start gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/9 text-primary"><LockKeyhole className="h-5 w-5" /></span><div><h2 className="text-lg font-bold">Privacy & access</h2><p className="mt-1 text-sm text-text-secondary">Your role is managed by an administrator. AI audit logs store metadata, not report text.</p></div></div></Card>
    <Card><div className="flex items-start gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/9 text-primary"><BellRing className="h-5 w-5" /></span><div><h2 className="text-lg font-bold">Notifications</h2><p className="mt-1 text-sm text-text-secondary">Appointment and result notifications require a verified contact channel.</p><p className="mt-4 text-xs text-text-secondary">Notification delivery is configured by your organisation.</p></div></div></Card>
  </div>
</div>;
