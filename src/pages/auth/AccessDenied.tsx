import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Brand } from '../../components/ui/Brand';

export const AccessDenied = () => {
  const navigate = useNavigate();
  const leave = async () => { await signOut(auth); navigate('/login', { replace: true }); };
  return <main className="medical-grid grid min-h-dvh place-items-center bg-background p-4"><Card className="w-full max-w-lg text-center"><Brand className="justify-center" /><ShieldAlert className="mx-auto mt-8 h-12 w-12 text-warning" /><h1 className="mt-4 text-2xl font-bold">Account access is not provisioned</h1><p className="mt-3 text-sm leading-6 text-text-secondary">Your sign-in is valid, but the account does not have a recognised patient or staff role. Ask your hospital administrator to complete provisioning.</p><Button onClick={leave} className="mt-7 w-full">Sign out and use another account</Button></Card></main>;
};
