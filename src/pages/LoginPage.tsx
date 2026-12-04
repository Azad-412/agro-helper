import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { UnifiedAuthCard } from '../components/auth/UnifiedAuthCard';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If already authenticated, redirect to appropriate role dashboard or requested return path
  useEffect(() => {
    if (isAuthenticated && user) {
      const rawFrom = (location.state as any)?.from;
      const targetFrom = typeof rawFrom === 'string' ? rawFrom : rawFrom?.pathname;
      const savedRedirect = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('agrohelper_login_redirect') : null;
      const pendingRedirect = targetFrom || savedRedirect;

      if (pendingRedirect && (user.role === 'farmer' || user.role === 'admin')) {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('agrohelper_login_redirect');
        }
        navigate(pendingRedirect, { replace: true });
        return;
      }
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (user.role === 'expert') {
        navigate('/dashboard/expert', { replace: true });
      } else {
        navigate('/dashboard/farmer', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate, location]);

  return (
    <div className="py-8 sm:py-12 px-3 sm:px-4 md:px-6 flex items-center justify-center bg-slate-100/80 dark:bg-slate-950 min-h-[calc(100vh-140px)] transition-colors duration-200">
      <UnifiedAuthCard
        onClose={() => navigate('/')}
        isStandalone={true}
        initialTab="login"
      />
    </div>
  );
};

export default LoginPage;
