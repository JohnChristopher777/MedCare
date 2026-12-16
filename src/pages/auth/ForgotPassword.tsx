import { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordResetEmail } from 'firebase/auth';
import { MailCheck } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { Brand } from '../../components/ui/Brand';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await sendPasswordResetEmail(auth, email);
      setSent(true);
    } catch {
      setError('We could not send the reset email. Check the address and try again.');
    } finally {
      setLoading(false);
    }
  };

  return <main className="medical-grid grid min-h-dvh place-items-center bg-background p-4">
    <Card className="w-full max-w-md p-6 sm:p-8">
      <Link to="/"><Brand /></Link>
      {sent ? <div className="py-8 text-center"><MailCheck className="mx-auto h-12 w-12 text-success" /><h1 className="mt-5 text-2xl font-bold">Check your inbox</h1><p className="mt-3 text-sm text-text-secondary">If an account exists for {email}, a secure reset link is on its way.</p><Link to="/login"><Button className="mt-6 w-full">Return to sign in</Button></Link></div> : <>
        <h1 className="mt-8 text-2xl font-bold">Reset your password</h1><p className="mt-2 text-sm text-text-secondary">Enter your email and we’ll send a secure reset link.</p>
        {error && <p role="alert" className="mt-5 rounded-xl bg-danger/8 p-3 text-sm text-danger">{error}</p>}
        <form onSubmit={submit} className="mt-6 space-y-5"><Input label="Email address" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /><Button type="submit" isLoading={loading} className="w-full">Send reset link</Button></form>
        <p className="mt-6 text-center text-sm text-text-secondary"><Link to="/login" className="font-semibold text-primary hover:underline">Back to sign in</Link></p>
      </>}
    </Card>
  </main>;
};
