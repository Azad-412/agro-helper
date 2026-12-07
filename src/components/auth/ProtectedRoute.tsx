import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { UserRole } from '../../types/auth';
import { ShieldAlert, ArrowLeft, LogOut, Home, LayoutDashboard } from 'lucide-react';
import { Button } from '../common/Button';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles
}) => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-600">
            {t('অ্যাকাউন্ট যাচাই করা হচ্ছে...', 'Verifying session...')}
          </p>
        </div>
      </div>
    );
  }

  // Not authenticated -> redirect to login (or /admin/login if attempting admin area)
  if (!isAuthenticated || !user) {
    const isTargetingAdmin = location.pathname.startsWith('/admin') || 
      (allowedRoles && allowedRoles.length === 1 && allowedRoles[0] === 'admin');
    const redirectLogin = isTargetingAdmin ? '/admin/login' : '/login';
    return <Navigate to={redirectLogin} state={{ from: location }} replace />;
  }

  // Role check: if specific roles are allowed and user does not have that role
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const userDashboardPath = `/dashboard/${user.role}`;
    const roleLabels: Record<UserRole, { bn: string; en: string }> = {
      farmer: { bn: 'কৃষক', en: 'Farmer' },
      expert: { bn: 'কৃষি বিশেষজ্ঞ', en: 'Agricultural Expert' },
      admin: { bn: 'অ্যাডমিন', en: 'Administrator' }
    };

    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto shadow-sm">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-900">
              {t('প্রবেশাধিকার সংরক্ষিত', 'Access Denied')}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(
                `আপনি "${roleLabels[user.role].bn}" হিসেবে লগইন করেছেন। আপনার এই সংরক্ষিত সেকশনে প্রবেশের অনুমতি নেই।`,
                `You are signed in as a "${roleLabels[user.role].en}". You do not have permission to access this area.`
              )}
            </p>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500">
            <span className="font-semibold block text-slate-700 mb-0.5">
              {t('অনুমোদিত রোলসমূহ:', 'Allowed Roles:')}
            </span>
            <span>{allowedRoles.map(r => roleLabels[r].bn).join(', ')}</span>
          </div>

          <div className="space-y-3 pt-2">
            <Link to={userDashboardPath} className="w-full block">
              <Button variant="primary" fullWidth icon={<LayoutDashboard className="w-4 h-4" />}>
                {t('আপনার ড্যাশবোর্ডে ফিরে যান', 'Return to Your Dashboard')}
              </Button>
            </Link>

            <div className="flex items-center gap-2">
              <Link to="/" className="flex-1">
                <Button variant="outline" size="sm" fullWidth icon={<Home className="w-4 h-4" />}>
                  {t('মূল পাতা', 'Home')}
                </Button>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex-1 py-2 px-3 text-xs font-semibold rounded-xl text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('লগআউট', 'Sign Out')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

