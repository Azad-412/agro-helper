import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { User, UserRole } from '../types/auth';
import {
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  CheckCircle2,
  Search,
  Filter,
  Eye,
  Check,
  X,
  Phone,
  Mail,
  Calendar,
  RotateCcw,
  ChevronRight,
  BadgeCheck,
  Trash2,
  Power,
  AlertTriangle,
  GraduationCap,
  MapPin,
  Sprout,
  Building2,
  Shield,
  Layers,
  Sparkles,
  Loader2
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { UserDetailsModal } from '../components/admin/UserDetailsModal';
import { usersApi } from '../services/api';

// Convert English digits to Bengali numerals
const toBnDigits = (num: number | string): string => {
  return num.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

// Format date into human-readable Bengali
const formatBanglaDate = (isoString?: string): string => {
  if (!isoString) return 'অনির্দিষ্ট';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const monthsBn = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];
    const day = toBnDigits(d.getDate());
    const month = monthsBn[d.getMonth()];
    const year = toBnDigits(d.getFullYear());
    return `${day} ${month} ${year}`;
  } catch {
    return isoString;
  }
};

export const AdminUsersPage: React.FC = () => {
  const { t } = useLanguage();
  const { user: currentUser, getAllUsers, setUserStatus } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const { id: paramUserId } = useParams<{ id?: string }>();

  // Determine initial role filter from URL sub-path
  const initialRole = useMemo(() => {
    if (location.pathname.includes('/farmers')) return 'farmer';
    if (location.pathname.includes('/experts')) return 'expert';
    if (location.pathname.includes('/admins')) return 'admin';
    return 'all';
  }, [location.pathname]);

  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>(initialRole);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  
  // Confirmation state for status toggle
  const [statusConfirm, setStatusConfirm] = useState<{
    targetStatus: 'active' | 'inactive';
    user: User;
  } | null>(null);

  // Deleting user ID state for direct one-click permanent deletion
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Authoritative live database users state
  const [usersList, setUsersList] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  // Fetch real, canonical users directly from the backend SQLite database
  useEffect(() => {
    let isMounted = true;
    async function loadAllUsersFromDb() {
      setIsLoadingUsers(true);
      try {
        const data = await usersApi.getAllUsers();
        if (isMounted && Array.isArray(data)) {
          setUsersList(data);
        }
      } catch (err) {
        console.warn('Backend getAllUsers fallback to local cache:', err);
        if (isMounted) {
          setUsersList(getAllUsers());
        }
      } finally {
        if (isMounted) {
          setIsLoadingUsers(false);
        }
      }
    }

    loadAllUsersFromDb();
    return () => {
      isMounted = false;
    };
  }, [refreshTrigger, getAllUsers]);

  // Sync roleFilter with URL changes
  useEffect(() => {
    if (location.pathname.endsWith('/farmers')) {
      setRoleFilter('farmer');
    } else if (location.pathname.endsWith('/experts')) {
      setRoleFilter('expert');
    } else if (location.pathname.endsWith('/admins')) {
      setRoleFilter('admin');
    } else if (location.pathname === '/admin/users') {
      setRoleFilter('all');
    }
  }, [location.pathname]);

  // Canonical all users from database
  const allUsers = usersList;

  // Open user details modal if userId param is in URL
  useEffect(() => {
    if (paramUserId) {
      const match = allUsers.find(u => u.id === paramUserId);
      if (match) setSelectedUser(match);
    }
  }, [paramUserId, allUsers]);

  // Counts by role
  const farmers = useMemo(() => allUsers.filter(u => u.role === 'farmer'), [allUsers]);
  const experts = useMemo(() => allUsers.filter(u => u.role === 'expert'), [allUsers]);
  const admins = useMemo(() => allUsers.filter(u => u.role === 'admin'), [allUsers]);

  // Counts by account status
  const activeUsers = useMemo(() => allUsers.filter(u => u.accountStatus !== 'inactive'), [allUsers]);
  const inactiveUsers = useMemo(() => allUsers.filter(u => u.accountStatus === 'inactive'), [allUsers]);

  // Filtered users
  const filteredUsers = useMemo(() => {
    return allUsers.filter(u => {
      // 1. Role Filter
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;

      // 2. Status Filter
      const isActive = u.accountStatus !== 'inactive';
      if (statusFilter === 'active' && !isActive) return false;
      if (statusFilter === 'inactive' && isActive) return false;

      // 3. Search Filter
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();

      const nameMatch = u.name?.toLowerCase().includes(term);
      const phoneMatch = u.phone?.toLowerCase().includes(term);
      const emailMatch = u.email?.toLowerCase().includes(term);
      const idMatch = u.id?.toLowerCase().includes(term);
      const usernameMatch = u.username?.toLowerCase().includes(term);

      return nameMatch || phoneMatch || emailMatch || idMatch || usernameMatch;
    });
  }, [allUsers, roleFilter, statusFilter, searchTerm]);

  // Handle Tab navigation
  const handleRoleTabChange = (role: 'all' | UserRole) => {
    setRoleFilter(role);
    if (role === 'all') navigate('/admin/users');
    else if (role === 'farmer') navigate('/admin/users/farmers');
    else if (role === 'expert') navigate('/admin/users/experts');
    else if (role === 'admin') navigate('/admin/users/admins');
  };

  // Status Toggle Handler
  const handleConfirmStatusChange = async () => {
    if (!statusConfirm) return;
    setIsProcessing(true);

    try {
      const { targetStatus, user } = statusConfirm;
      await setUserStatus(user.id, targetStatus);

      showToast(
        targetStatus === 'active'
          ? t(`"${user.name}"-এর অ্যাকাউন্ট সফলভাবে সক্রিয় করা হয়েছে।`, `User "${user.name}" activated successfully.`)
          : t(`"${user.name}"-এর অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে।`, `User "${user.name}" deactivated.`),
        targetStatus === 'active' ? 'success' : 'info'
      );

      setRefreshTrigger(prev => prev + 1);

      if (selectedUser && selectedUser.id === user.id) {
        setSelectedUser(prev => prev ? { ...prev, accountStatus: targetStatus } : null);
      }

      setStatusConfirm(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'অপারেশন ব্যর্থ হয়েছে';
      showToast(msg, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Direct one-click permanent user account deletion
  const handleDeleteUserDirectly = async (userToDelete: User) => {
    if (deletingUserId) return; // Prevent concurrent clicks
    setDeletingUserId(userToDelete.id);

    try {
      await usersApi.permanentlyDeleteUser(userToDelete.id);
      showToast(t('ব্যবহারকারীর অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা হয়েছে।', 'User account permanently deleted.'), 'success');
      // Optimistically remove from state immediately
      setUsersList(prev => prev.filter(u => u.id !== userToDelete.id));
      setRefreshTrigger(prev => prev + 1);

      if (selectedUser && selectedUser.id === userToDelete.id) {
        setSelectedUser(null);
      }
    } catch (err: any) {
      const errorMsg = err?.message || t('ব্যবহারকারীর অ্যাকাউন্ট মুছে ফেলা সম্ভব হয়নি।', 'Failed to delete user account.');
      showToast(errorMsg, 'error');
    } finally {
      setDeletingUserId(null);
    }
  };

  // Render role badge
  const renderRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'farmer':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <Sprout className="w-3 h-3 text-emerald-600" />
            <span>{t('কৃষক', 'Farmer')}</span>
          </span>
        );
      case 'expert':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-300">
            <BadgeCheck className="w-3 h-3 text-blue-600" />
            <span>{t('বিশেষজ্ঞ', 'Expert')}</span>
          </span>
        );
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-300">
            <Shield className="w-3 h-3 text-purple-600" />
            <span>{t('অ্যাডমিন', 'Admin')}</span>
          </span>
        );
    }
  };

  // Render status badge
  const renderStatusBadge = (user: User) => {
    const isActive = user.accountStatus !== 'inactive';
    if (user.role === 'expert') {
      if (user.status === 'pending') {
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
            <span>{t('যাচাই পেন্ডিং', 'Pending')}</span>
          </span>
        );
      }
      if (user.status === 'rejected') {
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300">
            <span>{t('প্রত্যাখ্যাত', 'Rejected')}</span>
          </span>
        );
      }
    }

    if (isActive) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span>{t('সক্রিয়', 'Active')}</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
        <UserX className="w-3 h-3 text-slate-500" />
        <span>{t('নিষ্ক্রিয়', 'Inactive')}</span>
      </span>
    );
  };

  // Initial letters for avatar
  const getInitials = (name?: string) => {
    if (!name) return 'ইউ';
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) {
      return words[0][0] + words[1][0];
    }
    return words[0].slice(0, 2);
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-7 pb-10">

        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/admin/dashboard" className="hover:text-purple-700 transition-colors">
            {t('অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-800 font-semibold">{t('ব্যবহারকারী ব্যবস্থাপনা', 'User Management')}</span>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold border border-purple-200">
              <Users className="w-3.5 h-3.5 text-purple-600" />
              <span>{t('Phase 4 • কেন্দ্রীয় ইউজার ম্যানেজমেন্ট', 'Phase 4 • Central User Management')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('ব্যবহারকারী ব্যবস্থাপনা', 'User Management')}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(
                'AgroHelper প্ল্যাটফর্মের সকল কৃষক, কৃষি বিশেষজ্ঞ এবং সিস্টেম অ্যাডমিনের অ্যাকাউন্ট এক জায়গা থেকে পর্যালোচনা ও পরিচালনা করুন।',
                'Manage all platform farmers, agricultural experts and administrator accounts from a single console.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setRefreshTrigger(prev => prev + 1);
                showToast(t('ব্যবহারকারী তালিকা রিফ্রেশ করা হয়েছে।', 'User list refreshed.'), 'success');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-slate-700 text-xs font-semibold shadow-xs hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>{t('রিফ্রেশ', 'Refresh')}</span>
            </button>
            <Link to="/admin/dashboard">
              <Button variant="outline" size="sm">
                {t('ওভারভিউ ড্যাশবোর্ড', 'Overview')}
              </Button>
            </Link>
          </div>
        </div>

        {/* 4 Summary Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Total Users */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-purple-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('মোট ব্যবহারকারী', 'Total Users')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 font-mono">
              {toBnDigits(allUsers.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('প্ল্যাটফর্মের সর্বমোট নিবন্ধিত অ্যাকাউন্ট', 'All registered accounts')}
            </p>
          </div>

          {/* Card 2: Total Farmers */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-emerald-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('মোট কৃষক', 'Total Farmers')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
                <Sprout className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-emerald-600 font-mono">
              {toBnDigits(farmers.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('নিবন্ধিত মাঠপর্যায়ের কৃষক অ্যাকাউন্ট', 'Registered farmer accounts')}
            </p>
          </div>

          {/* Card 3: Total Experts */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-blue-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('মোট বিশেষজ্ঞ', 'Total Experts')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
                <BadgeCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-blue-600 font-mono">
              {toBnDigits(experts.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('কৃষিবিদ ও পরামর্শক প্যানেল সদস্য', 'Agronomists and specialists')}
            </p>
          </div>

          {/* Card 4: Active vs Inactive */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-teal-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('সক্রিয় বনাম নিষ্ক্রিয়', 'Active vs Inactive')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">
              <span className="text-emerald-600">{toBnDigits(activeUsers.length)}</span>
              <span className="text-slate-400 mx-1.5">/</span>
              <span className="text-slate-500">{toBnDigits(inactiveUsers.length)}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t(`সক্রিয়: ${toBnDigits(activeUsers.length)} জন • নিষ্ক্রিয়: ${toBnDigits(inactiveUsers.length)} জন`, `Active: ${activeUsers.length} • Inactive: ${inactiveUsers.length}`)}
            </p>
          </div>
        </div>

        {/* User Management Section */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          
          {/* Controls: Search & Filters */}
          <div className="p-5 sm:p-6 border-b border-slate-100 space-y-4">
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              
              {/* Search Box */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t(
                    'নাম, ফোন, ইমেইল বা আইডি দিয়ে খুঁজুন...',
                    'Search by name, phone, email or user ID...'
                  )}
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-slate-50/60"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Role Filter Tabs (URL-synced sub-pages) */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-semibold self-start lg:self-auto">
                <button
                  type="button"
                  onClick={() => handleRoleTabChange('all')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    roleFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('সকল', 'All')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700">
                    {toBnDigits(allUsers.length)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleTabChange('farmer')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    roleFilter === 'farmer'
                      ? 'bg-white text-emerald-800 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('কৃষক', 'Farmers')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    {toBnDigits(farmers.length)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleTabChange('expert')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    roleFilter === 'expert'
                      ? 'bg-white text-blue-800 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('বিশেষজ্ঞ', 'Experts')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 font-bold">
                    {toBnDigits(experts.length)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleTabChange('admin')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    roleFilter === 'admin'
                      ? 'bg-white text-purple-900 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('অ্যাডমিন', 'Admins')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-800 font-bold">
                    {toBnDigits(admins.length)}
                  </span>
                </button>
              </div>

            </div>

            {/* Status Filter Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
              
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-semibold">{t('স্ট্যাটাস:', 'Status:')}</span>
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      statusFilter === 'all' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('সকল', 'All')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('active')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      statusFilter === 'active' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('সক্রিয়', 'Active')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('inactive')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      statusFilter === 'inactive' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('নিষ্ক্রিয়', 'Inactive')}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-slate-500">
                  {t('মোট', 'Showing')}{' '}
                  <strong className="text-slate-800">{toBnDigits(filteredUsers.length)}</strong>{' '}
                  {t('জন ব্যবহারকারী', 'users found')}
                </span>

                {(searchTerm || roleFilter !== 'all' || statusFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      handleRoleTabChange('all');
                      setStatusFilter('all');
                    }}
                    className="text-purple-700 hover:underline font-semibold cursor-pointer"
                  >
                    {t('রিসেট', 'Reset')}
                  </button>
                )}
              </div>

            </div>

          </div>

          {/* User List Table (Desktop) / Cards (Mobile) */}
          {isLoadingUsers && filteredUsers.length === 0 ? (
            <div className="text-center py-16 px-4 space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto" />
              <p className="text-sm text-slate-500 font-medium">
                {t('ব্যবহারকারী তালিকা লোড হচ্ছে...', 'Loading users list...')}
              </p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-16 px-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {t('কোনো ব্যবহারকারী পাওয়া যায়নি', 'No users found')}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchTerm || roleFilter !== 'all' || statusFilter !== 'all'
                  ? t('আপনার বর্তমান অনুসন্ধান বা ফিল্টারের সাথে মিল রেখে কোনো অ্যাকাউন্ট পাওয়া যায়নি।', 'No accounts match current search/filter settings.')
                  : t('বর্তমানে সিস্টেমে কোনো ব্যবহারকারী নিবন্ধিত নেই।', 'No users registered yet.')}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-200/80 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                      <th className="py-3.5 px-5">{t('ব্যবহারকারী', 'User')}</th>
                      <th className="py-3.5 px-4">{t('যোগাযোগ নম্বর ও ইমেইল', 'Contact')}</th>
                      <th className="py-3.5 px-4">{t('ভূমিকা (Role)', 'Role')}</th>
                      <th className="py-3.5 px-4">{t('নিবন্ধনের তারিখ', 'Registered On')}</th>
                      <th className="py-3.5 px-4">{t('অ্যাকাউন্ট স্ট্যাটাস', 'Status')}</th>
                      <th className="py-3.5 px-5 text-right">{t('অ্যাকশন', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredUsers.map((user) => {
                      const isActive = user.accountStatus !== 'inactive';
                      const isAzadAdmin = user.role === 'admin' && (user.username === 'Azad' || user.id === 'user-admin-azad');
                      const isProtectedUser = user.role === 'admin' || user.id === 'user-admin-azad' || user.username?.toLowerCase() === 'azad' || (currentUser && user.id === currentUser.id);

                      return (
                        <tr key={user.id} className="hover:bg-slate-50/60 transition-colors group">
                          
                          {/* 1. Name, ID & Avatar */}
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-full text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0 ${
                                user.role === 'farmer'
                                  ? 'bg-gradient-to-tr from-emerald-600 to-teal-700'
                                  : user.role === 'expert'
                                  ? 'bg-gradient-to-tr from-blue-600 to-indigo-700'
                                  : 'bg-gradient-to-tr from-purple-700 to-slate-800'
                              }`}>
                                {getInitials(user.name)}
                              </div>
                              <div className="space-y-0.5">
                                <span className="font-bold text-slate-900 group-hover:text-purple-700 transition-colors block text-sm">
                                  {user.name}
                                </span>
                                <span className="text-[11px] text-slate-500 font-mono block">
                                  ID: {user.id}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* 2. Contact Phone & Email */}
                          <td className="py-4 px-4 space-y-1">
                            <div className="flex items-center gap-1.5 text-slate-800 font-mono font-semibold">
                              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{user.phone}</span>
                            </div>
                            {user.email && (
                              <div className="flex items-center gap-1.5 text-slate-500 truncate max-w-[190px]">
                                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate">{user.email}</span>
                              </div>
                            )}
                          </td>

                          {/* 3. Role Badge */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            {renderRoleBadge(user.role)}
                          </td>

                          {/* 4. Registration Date */}
                          <td className="py-4 px-4 whitespace-nowrap text-slate-600">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{formatBanglaDate(user.createdAt)}</span>
                            </div>
                          </td>

                          {/* 5. Status Badge */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            {renderStatusBadge(user)}
                          </td>

                          {/* 6. Actions (Icon-Only Compact Buttons) */}
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* 1. View Details (Eye icon only) */}
                              <button
                                type="button"
                                onClick={() => setSelectedUser(user)}
                                className="w-9 h-9 rounded-xl border border-slate-200 hover:border-blue-300 bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-600 flex items-center justify-center transition-colors cursor-pointer shadow-2xs shrink-0"
                                title={t('বিস্তারিত দেখুন', 'View Details')}
                                aria-label={t('বিস্তারিত দেখুন', 'View Details')}
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {/* 2. Activate / Deactivate (Power icon only - Disallowed on Main Admin Azad) */}
                              {!isAzadAdmin && (
                                <button
                                  type="button"
                                  onClick={() => setStatusConfirm({
                                    targetStatus: isActive ? 'inactive' : 'active',
                                    user
                                  })}
                                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shadow-2xs shrink-0 ${
                                    isActive
                                      ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 hover:text-rose-800'
                                      : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 hover:text-emerald-900'
                                  }`}
                                  title={isActive ? t('নিষ্ক্রিয় করুন', 'Deactivate') : t('সক্রিয় করুন', 'Activate')}
                                  aria-label={isActive ? t('নিষ্ক্রিয় করুন', 'Deactivate') : t('সক্রিয় করুন', 'Activate')}
                                >
                                  <Power className="w-4 h-4" />
                                </button>
                              )}

                              {/* 3. One-Click Permanent Delete (Trash-2 icon only - Disallowed on Protected Admin Accounts) */}
                              {!isProtectedUser && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUserDirectly(user)}
                                  disabled={deletingUserId === user.id}
                                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shadow-2xs shrink-0 ${
                                    deletingUserId === user.id
                                      ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                                      : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-800'
                                  }`}
                                  title={t('স্থায়ীভাবে মুছুন', 'Permanently Delete')}
                                  aria-label={t('স্থায়ীভাবে মুছুন', 'Permanently Delete')}
                                >
                                  {deletingUserId === user.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                                  ) : (
                                    <Trash2 className="w-4 h-4 text-rose-600" />
                                  )}
                                </button>
                              )}
                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Cards View */}
              <div className="lg:hidden p-4 sm:p-5 space-y-4 divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const isActive = user.accountStatus !== 'inactive';
                  const isAzadAdmin = user.role === 'admin' && (user.username === 'Azad' || user.id === 'user-admin-azad');
                  const isProtectedUser = user.role === 'admin' || user.id === 'user-admin-azad' || user.username?.toLowerCase() === 'azad' || (currentUser && user.id === currentUser.id);

                  return (
                    <div key={user.id} className="pt-4 first:pt-0 space-y-3.5">
                      
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-full text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0 ${
                            user.role === 'farmer'
                              ? 'bg-gradient-to-tr from-emerald-600 to-teal-700'
                              : user.role === 'expert'
                              ? 'bg-gradient-to-tr from-blue-600 to-indigo-700'
                              : 'bg-gradient-to-tr from-purple-700 to-slate-800'
                          }`}>
                            {getInitials(user.name)}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 text-sm">
                              {user.name}
                            </h4>
                            <p className="text-xs text-slate-500 font-mono">
                              ID: {user.id}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {renderRoleBadge(user.role)}
                        </div>
                      </div>

                      {/* Card Details Grid */}
                      <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/70 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {t('মোবাইল:', 'Phone:')}
                          </span>
                          <span className="font-mono font-semibold text-slate-800">{user.phone}</span>
                        </div>

                        {user.email && (
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500 flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                              {t('ইমেইল:', 'Email:')}
                            </span>
                            <span className="text-slate-700 truncate max-w-[180px] font-mono">{user.email}</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {t('নিবন্ধন:', 'Registered:')}
                          </span>
                          <span className="text-slate-700">{formatBanglaDate(user.createdAt)}</span>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-200/50">
                          <span className="text-slate-500">{t('স্ট্যাটাস:', 'Status:')}</span>
                          <div>{renderStatusBadge(user)}</div>
                        </div>
                      </div>

                      {/* Card Actions (Icon-Only Compact Buttons) */}
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                        {/* 1. View Details (Eye icon only) */}
                        <button
                          type="button"
                          onClick={() => setSelectedUser(user)}
                          className="w-9 h-9 rounded-xl border border-slate-200 hover:border-blue-300 bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-600 flex items-center justify-center transition-colors cursor-pointer shadow-2xs shrink-0"
                          title={t('বিস্তারিত দেখুন', 'View Details')}
                          aria-label={t('বিস্তারিত দেখুন', 'View Details')}
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* 2. Activate / Deactivate (Power icon only - Disallowed on Main Admin Azad) */}
                        {!isAzadAdmin && (
                          <button
                            type="button"
                            onClick={() => setStatusConfirm({
                              targetStatus: isActive ? 'inactive' : 'active',
                              user
                            })}
                            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shadow-2xs shrink-0 ${
                              isActive
                                ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 hover:text-rose-800'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 hover:text-emerald-900'
                            }`}
                            title={isActive ? t('নিষ্ক্রিয় করুন', 'Deactivate') : t('সক্রিয় করুন', 'Activate')}
                            aria-label={isActive ? t('নিষ্ক্রিয় করুন', 'Deactivate') : t('সক্রিয় করুন', 'Activate')}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                        )}

                        {/* 3. One-Click Permanent Delete (Trash-2 icon only - Disallowed on Protected Admin Accounts) */}
                        {!isProtectedUser && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUserDirectly(user)}
                            disabled={deletingUserId === user.id}
                            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shadow-2xs shrink-0 ${
                              deletingUserId === user.id
                                ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                                : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-800'
                            }`}
                            title={t('স্থায়ীভাবে মুছুন', 'Permanently Delete')}
                            aria-label={t('স্থায়ীভাবে মুছুন', 'Permanently Delete')}
                          >
                            {deletingUserId === user.id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                            ) : (
                              <Trash2 className="w-4 h-4 text-rose-600" />
                            )}
                          </button>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            </>
          )}

        </div>

      </div>

      {/* ==================================================== */}
      {/* USER DETAILS MODAL (বিস্তারিত দেখুন)                   */}
      {/* ==================================================== */}
      {selectedUser && (
        <UserDetailsModal
          userId={selectedUser.id}
          initialUser={selectedUser}
          onClose={() => setSelectedUser(null)}
          onUserUpdated={() => setRefreshTrigger(prev => prev + 1)}
        />
      )}

      {/* ==================================================== */}
      {/* STATUS TOGGLE CONFIRMATION DIALOG                    */}
      {/* ==================================================== */}
      {statusConfirm && (
        <div className="fixed inset-0 z-60 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                statusConfirm.targetStatus === 'active'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-rose-100 text-rose-700'
              }`}>
                {statusConfirm.targetStatus === 'active' ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : (
                  <AlertTriangle className="w-6 h-6" />
                )}
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  {statusConfirm.targetStatus === 'active'
                    ? t('অ্যাকাউন্ট সক্রিয়করণ নিশ্চিতকরণ', 'Confirm Account Activation')
                    : t('অ্যাকাউন্ট নিষ্ক্রিয়করণ নিশ্চিতকরণ', 'Confirm Account Deactivation')}
                </h3>
                <p className="text-xs text-slate-500">
                  {statusConfirm.targetStatus === 'active'
                    ? t(
                        `আপনি কি নিশ্চিত যে আপনি "${statusConfirm.user.name}"-এর অ্যাকাউন্টটি সক্রিয় করতে চান?`,
                        `Are you sure you want to activate "${statusConfirm.user.name}"?`
                      )
                    : t(
                        `আপনি কি নিশ্চিত যে আপনি "${statusConfirm.user.name}"-এর অ্যাকাউন্টটি নিষ্ক্রিয় করতে চান?`,
                        `Are you sure you want to deactivate "${statusConfirm.user.name}"?`
                      )}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => setStatusConfirm(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
              >
                {t('বাতিল', 'Cancel')}
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleConfirmStatusChange}
                className={`px-5 py-2.5 rounded-xl text-white text-xs font-semibold shadow-sm cursor-pointer transition-colors flex items-center gap-1.5 disabled:opacity-50 ${
                  statusConfirm.targetStatus === 'active'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {isProcessing ? (
                  <span>{t('প্রক্রিয়াকরণ...', 'Processing...')}</span>
                ) : statusConfirm.targetStatus === 'active' ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{t('হ্যাঁ, সক্রিয় করুন', 'Yes, Activate')}</span>
                  </>
                ) : (
                  <>
                    <Power className="w-4 h-4" />
                    <span>{t('হ্যাঁ, নিষ্ক্রিয় করুন', 'Yes, Deactivate')}</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </DashboardLayout>
  );
};
