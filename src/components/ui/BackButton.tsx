import { ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store';
import { getRoleHome } from '../../lib/roles';

interface BackButtonProps {
  className?: string;
  fallback?: string;
  label?: string;
}

export const BackButton = ({ className = '', fallback, label = 'Back' }: BackButtonProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const userRole = useAppStore((state) => state.userRole);

  const safeFallback = fallback
    || (userRole && location.pathname.startsWith(`/${getRoleHome(userRole).split('/')[1]}`)
      ? getRoleHome(userRole)
      : '/');

  const goBack = () => {
    const historyIndex = window.history.state?.idx;
    if (typeof historyIndex === 'number' && historyIndex > 0) {
      navigate(-1);
      return;
    }
    navigate(safeFallback, { replace: true });
  };

  return (
    <button
      type="button"
      onClick={goBack}
      className={`group mb-6 inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-white/70 px-3.5 text-sm font-semibold text-text-secondary shadow-sm backdrop-blur-xl transition-all hover:-translate-x-0.5 hover:border-primary/25 hover:text-primary ${className}`}
      aria-label={`${label} to previous page`}
    >
      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
      {label}
    </button>
  );
};
