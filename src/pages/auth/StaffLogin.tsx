import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../../lib/firebase';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { BackButton } from '../../components/ui/BackButton';
import { Activity, Eye, EyeOff } from 'lucide-react';
import { useAppStore } from '../../store';
import { useEffect } from 'react';

export const StaffLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, userRole } = useAppStore();
  useEffect(() => {
    if (user && userRole) {
      if (userRole === 'patient') {
        navigate('/login', { replace: true });
        return;
      }
      
      let basePath = `/${userRole}`;
      if (userRole === 'admin') basePath = '/hospital';
      if (userRole === 'super_admin') basePath = '/platform';
      if (userRole === 'lab_technician') basePath = '/lab';
      
      let targetPath = location.state?.from?.pathname;
      if (!targetPath || targetPath === '/login' || targetPath === '/' || targetPath === '/staff/login' || !targetPath.startsWith(basePath)) {
        targetPath = `${basePath}/dashboard`;
      }
      navigate(targetPath, { replace: true });
    }
  }, [user, userRole, navigate, location]);
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      let role = 'patient';
      if (userDoc.exists()) {
        role = userDoc.data().role || 'patient';
      }
      
      if (role === 'patient') {
        navigate('/login', { replace: true });
        return;
      }
      
      let basePath = `/${role}`;
      if (role === 'admin') basePath = '/hospital';
      if (role === 'super_admin') basePath = '/platform';
      if (role === 'lab_technician') basePath = '/lab';
      
      let targetPath = location.state?.from?.pathname;
      if (!targetPath || targetPath === '/login' || targetPath === '/' || targetPath === '/staff/login' || !targetPath.startsWith(basePath)) {
        targetPath = `${basePath}/dashboard`;
      }
      navigate(targetPath, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Failed to login. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      const user = userCredential.user;
      
      // Check if user exists in Firestore, if not create them as a patient
      let role = 'patient';
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name: user.displayName || 'Unknown',
          email: user.email,
          role: 'patient',
          hospitalId: 'medplus-main',
          createdAt: new Date().toISOString()
        });
      } else {
        role = userDoc.data().role || 'patient';
      }
      
      if (role === 'patient') {
        navigate('/login', { replace: true });
        return;
      }
      
      let basePath = `/${role}`;
      if (role === 'admin') basePath = '/hospital';
      if (role === 'super_admin') basePath = '/platform';
      if (role === 'lab_technician') basePath = '/lab';
      
      let targetPath = location.state?.from?.pathname;
      if (!targetPath || targetPath === '/login' || targetPath === '/' || targetPath === '/staff/login' || !targetPath.startsWith(basePath)) {
        targetPath = `${basePath}/dashboard`;
      }
      navigate(targetPath, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 relative overflow-hidden">
      {/* Background Medical Glow Effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-200 h-200 bg-primary/5 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute top-20 right-20 text-primary/10 pointer-events-none animate-pulse">
        <Activity className="w-96 h-96" />
      </div>

      <div className="absolute top-6 left-6 z-20">
        <BackButton />
      </div>

      <Card className="w-full max-w-md p-8 relative z-10" glass>
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Activity className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold font-heading text-primary">Med+</span>
          </div>
            <h2 className="text-2xl font-bold font-heading text-text-primary text-center">
              Staff Portal
            </h2>
            <p className="text-text-secondary text-center mt-2">
              Sign in to manage operations
            </p>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-danger/10 text-danger rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-text-secondary hover:text-text-primary p-1"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
          />
          
          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm text-primary hover:underline font-medium">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-full" isLoading={loading}>
            Sign In
          </Button>
        </form>
        
        <div className="my-6 flex items-center">
          <div className="flex-1 border-t border-border"></div>
          <span className="px-3 text-sm text-text-secondary bg-white">or</span>
          <div className="flex-1 border-t border-border"></div>
        </div>

        <Button 
          type="button" 
          variant="outline" 
          className="w-full bg-white" 
          onClick={handleGoogleSignIn}
          isLoading={loading}
        >
          <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Sign in with Google
        </Button>

              <p className="text-sm text-text-secondary mt-8 text-center">
                Are you a patient?{' '}
                <Link to="/login" className="text-primary font-medium hover:underline">
                  Go to Patient Portal
                </Link>
              </p>
      </Card>
    </div>
  );
};
