import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAppStore } from '../../store';
import { User, Mail, Phone, MapPin, Shield, Activity } from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { updateProfile } from 'firebase/auth';
import toast from 'react-hot-toast';

export const PatientProfile = () => {
  const { user } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, 'users', user.uid)).then((snapshot) => {
      if (!snapshot.exists()) return;
      const profile = snapshot.data();
      setName(profile.name || user.displayName || '');
      setPhone(profile.phone || '');
      setDateOfBirth(profile.dateOfBirth || '');
      setAddress(profile.address || '');
    }).catch((error) => console.error('Profile load failed', error));
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      await Promise.all([
        updateProfile(user, { displayName: name.trim() }),
        setDoc(doc(db, 'users', user.uid), {
          name: name.trim(),
          phone: phone.trim(),
          dateOfBirth,
          address: address.trim(),
          updatedAt: new Date().toISOString(),
        }, { merge: true }),
      ]);
      toast.success('Profile updated');
    } catch (error) {
      console.error(error);
      toast.error('We could not update your profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-heading text-text-primary">Profile & Settings</h1>
        <p className="text-text-secondary mt-1">Manage your personal information and preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card className="flex flex-col items-center text-center p-8">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-3xl uppercase mb-4">
              {user?.displayName?.charAt(0) || user?.email?.charAt(0) || 'U'}
            </div>
            <h2 className="text-xl font-bold text-text-primary">{name || user?.displayName || 'Patient'}</h2>
            <p className="text-text-secondary">{user?.email}</p>
            <div className="mt-6 w-full pt-6 border-t border-border">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-secondary">Patient ID</span>
                <span className="font-medium text-text-primary font-mono">{user?.uid.substring(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Member Since</span>
                <span className="font-medium text-text-primary">{user?.metadata.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : '—'}</span>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-text-primary mb-4 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-primary" /> Access protection
            </h3>
            <div className="bg-slate-50 p-4 rounded-lg border border-border"><p className="font-medium text-sm text-text-primary">Patient role</p><p className="mt-1 text-xs leading-5 text-text-secondary">You can access only your own appointments, prescriptions, lab reports, and bills. Staff roles are provisioned by administrators.</p></div>
          </Card>

        </div>

        <div className="lg:col-span-2">
          <Card>
            <h2 className="text-xl font-bold text-text-primary mb-6">Personal Information</h2>
            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-text-primary mb-1.5 flex items-center">
                    <User className="w-4 h-4 mr-2" /> Full Name
                  </label>
                  <Input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-text-primary mb-1.5 flex items-center">
                    <Mail className="w-4 h-4 mr-2" /> Email Address
                  </label>
                  <Input type="email" defaultValue={user?.email || ''} disabled className="bg-slate-50" />
                </div>
                <div>
                  <label className="text-sm font-medium text-text-primary mb-1.5 flex items-center">
                    <Phone className="w-4 h-4 mr-2" /> Phone Number
                  </label>
                  <Input type="tel" placeholder="+1 (555) 000-0000" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" />
                </div>
                <div>
                  <label className="text-sm font-medium text-text-primary mb-1.5 flex items-center">
                    <Activity className="w-4 h-4 mr-2" /> Date of Birth
                  </label>
                  <Input type="date" value={dateOfBirth} onChange={(event) => setDateOfBirth(event.target.value)} />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-text-primary mb-1.5 flex items-center">
                  <MapPin className="w-4 h-4 mr-2" /> Address
                </label>
                <textarea 
                  rows={3}
                  className="w-full rounded-input border border-border bg-white p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  placeholder="Enter your full address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  autoComplete="street-address"
                ></textarea>
              </div>

              <div className="pt-6 border-t border-border flex justify-end">
                <Button type="submit" isLoading={loading}>Save Changes</Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};
