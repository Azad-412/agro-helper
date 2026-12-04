import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { User, ExpertStatus } from '../types/auth';
import { usersApi } from '../services/api';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Users,
  Search,
  Filter,
  Eye,
  Check,
  X,
  Phone,
  Mail,
  Building2,
  GraduationCap,
  Award,
  Sprout,
  AlertTriangle,
  RotateCcw,
  Calendar,
  ChevronRight,
  ArrowUpDown,
  BadgeCheck,
  FileText,
  Briefcase,
  Trash2
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { UserDetailsModal } from '../components/admin/UserDetailsModal';
import { RemoveUserModal } from '../components/admin/RemoveUserModal';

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

export const AdminExpertsPage: React.FC = () => {
  const { t } = useLanguage();
  const { getAllUsers, verifyExpert } = useAuth();
  const { showToast } = useToast();

  // State
  const location = useLocation();
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const urlStatus = searchParams.get('status');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>(() => {
    if (urlStatus === 'rejected') return 'rejected';
    if (urlStatus === 'verified') return 'verified';
    if (urlStatus === 'pending') return 'pending';
    return 'all';
  });

  useEffect(() => {
    if (urlStatus === 'rejected') setStatusFilter('rejected');
    else if (urlStatus === 'verified') setStatusFilter('verified');
    else if (urlStatus === 'pending') setStatusFilter('pending');
  }, [urlStatus]);
  const [selectedExpert, setSelectedExpert] = useState<User | null>(null);
  const [removeTargetExpert, setRemoveTargetExpert] = useState<User | null>(null);
  const [actionConfirm, setActionConfirm] = useState<{
    type: 'verify' | 'reject';
    expert: User;
    rejectionReason?: string;
  } | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [expertsList, setExpertsList] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Retrieve current users from SQLite database
  useEffect(() => {
    let isMounted = true;
    async function loadExperts() {
      setIsLoading(true);
      try {
        const data = await usersApi.getExperts();
        if (isMounted && Array.isArray(data)) {
          setExpertsList(data);
        }
      } catch (err) {
        console.warn('Backend getExperts error, fallback to local:', err);
        if (isMounted) {
          setExpertsList(getAllUsers().filter(u => u.role === 'expert'));
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadExperts();
    return () => { isMounted = false; };
  }, [refreshTrigger]);

  const allExperts = useMemo(() => {
    return expertsList;
  }, [expertsList]);

  const pendingExperts = useMemo(() => {
    return allExperts.filter(u => u.status === 'pending');
  }, [allExperts]);

  const verifiedExperts = useMemo(() => {
    return allExperts.filter(u => u.status === 'verified');
  }, [allExperts]);

  const rejectedExperts = useMemo(() => {
    return allExperts.filter(u => u.status === 'rejected');
  }, [allExperts]);

  // Filtered and searched list
  const filteredExperts = useMemo(() => {
    return allExperts.filter(exp => {
      // 1. Status Filter
      if (statusFilter !== 'all' && exp.status !== statusFilter) {
        return false;
      }

      // 2. Search Filter
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();

      const nameMatch = exp.name?.toLowerCase().includes(term);
      const emailMatch = exp.email?.toLowerCase().includes(term);
      const phoneMatch = exp.phone?.toLowerCase().includes(term);
      const qualMatch = exp.qualifications?.toLowerCase().includes(term);
      const specMatch = exp.specialization?.toLowerCase().includes(term);
      const orgMatch = exp.currentRoleOrg?.toLowerCase().includes(term);
      const credMatch = exp.credentials?.toLowerCase().includes(term);
      const cropsMatch = exp.cropExpertise?.some(c => c.toLowerCase().includes(term));

      return nameMatch || emailMatch || phoneMatch || qualMatch || specMatch || orgMatch || credMatch || cropsMatch;
    });
  }, [allExperts, statusFilter, searchTerm]);

  // Handlers for Verify & Reject
  const handleConfirmAction = async () => {
    if (!actionConfirm) return;
    setIsProcessing(true);

    try {
      const { type, expert } = actionConfirm;

      if (type === 'verify') {
        await verifyExpert(expert.id, 'verified');
        showToast(
          t(
            `বিশেষজ্ঞ "${expert.name}"-এর আবেদন সফলভাবে অনুমোদিত হয়েছে।`,
            `Expert application for "${expert.name}" has been approved.`
          ),
          'success'
        );
      } else {
        const reason = rejectionReasonInput.trim() || 'প্রয়োজনীয় সনদ বা প্রাতিষ্ঠানিক যোগ্যতার ঘাটতির কারণে বাতিল করা হয়েছে।';
        await verifyExpert(expert.id, 'rejected', reason);
        showToast(
          t(
            `বিশেষজ্ঞ "${expert.name}"-এর আবেদনটি প্রত্যাখ্যান করা হয়েছে।`,
            `Expert application for "${expert.name}" has been rejected.`
          ),
          'info'
        );
      }

      // Refresh list
      setRefreshTrigger(prev => prev + 1);

      // If details modal was open for this expert, update selectedExpert
      if (selectedExpert && selectedExpert.id === expert.id) {
        setSelectedExpert(prev => prev ? {
          ...prev,
          status: type === 'verify' ? 'verified' : 'rejected',
          rejectionReason: type === 'reject' ? (rejectionReasonInput.trim() || undefined) : undefined
        } : null);
      }

      // Close confirm dialog
      setActionConfirm(null);
      setRejectionReasonInput('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'অপারেশন ব্যর্থ হয়েছে';
      showToast(msg, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickRevertToPending = async (expert: User) => {
    try {
      await verifyExpert(expert.id, 'pending');
      setRefreshTrigger(prev => prev + 1);
      if (selectedExpert && selectedExpert.id === expert.id) {
        setSelectedExpert(prev => prev ? { ...prev, status: 'pending', rejectionReason: undefined } : null);
      }
      showToast(
        t(`বিশেষজ্ঞ "${expert.name}"-কে অপেক্ষমাণ তালিকায় ফেরত নেওয়া হয়েছে।`, `Expert reverted to pending queue.`),
        'info'
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'অপারেশন ব্যর্থ হয়েছে';
      showToast(msg, 'error');
    }
  };

  // Helper for Status Badge
  const renderStatusBadge = (status?: ExpertStatus) => {
    switch (status) {
      case 'verified':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{t('যাচাইকৃত', 'Verified')}</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            <span>{t('প্রত্যাখ্যাত', 'Rejected')}</span>
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>{t('অপেক্ষমাণ', 'Pending')}</span>
          </span>
        );
    }
  };

  // Generate initial letters for avatar
  const getInitials = (name?: string) => {
    if (!name) return 'বি';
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
          <span className="text-slate-800 font-semibold">{t('বিশেষজ্ঞ যাচাইকরণ', 'Expert Verification')}</span>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold border border-purple-200">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
              <span>{t('Phase 3 • অ্যাডমিন অপারেশনস', 'Phase 3 • Admin Operations')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('বিশেষজ্ঞ যাচাইকরণ', 'Specialist Verification')}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(
                'নতুন কৃষি বিশেষজ্ঞদের আবেদন পর্যালোচনা, তথ্য যাচাই এবং অনুমোদন করুন। অনুমোদিত বিশেষজ্ঞরা কৃষকদের সঠিক সেবা প্রদান করতে পারবেন।',
                'Review new agricultural specialist applications, examine submitted credentials, and grant verified status.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setRefreshTrigger(prev => prev + 1);
                showToast(t('ডেটা সফলভাবে রিফ্রেশ করা হয়েছে।', 'Data refreshed successfully.'), 'success');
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

        {/* Statistics Cards (3 Cards Required) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* 1. Total Applications */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-purple-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('মোট বিশেষজ্ঞ আবেদন', 'Total Applications')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 font-mono">
              {toBnDigits(allExperts.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('প্ল্যাটফর্মে জমাকৃত সর্বমোট বিশেষজ্ঞ আবেদন', 'All specialist registration requests')}
            </p>
          </div>

          {/* 2. Pending Applications */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-amber-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('অপেক্ষমাণ আবেদন', 'Pending Applications')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-amber-600 font-mono">
              {toBnDigits(pendingExperts.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('যাচাই ও অ্যাডমিন অনুমোদনের অপেক্ষায়', 'Applications awaiting verification')}
            </p>
          </div>

          {/* 3. Verified Specialists */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-emerald-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('যাচাইকৃত বিশেষজ্ঞ', 'Verified Specialists')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
                <BadgeCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-emerald-600 font-mono">
              {toBnDigits(verifiedExperts.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('সক্রিয় ও অনুমোদিত কৃষি বিশেষজ্ঞ প্যানেল', 'Authorized agricultural consultants')}
            </p>
          </div>
        </div>

        {/* Application Management Section */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          
          {/* Search and Filter Toolbar */}
          <div className="p-5 sm:p-6 border-b border-slate-100 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              {/* Search Box */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t(
                    'নাম, ফোন, ইমেইল, পদবি বা দক্ষ ফসল খুঁজুন...',
                    'Search by name, email, phone, role or crops...'
                  )}
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all bg-slate-50/60"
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

              {/* Status Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-semibold self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('সকল', 'All')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700">
                    {toBnDigits(allExperts.length)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter('pending')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'pending'
                      ? 'bg-white text-amber-800 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('অপেক্ষমাণ', 'Pending')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 font-bold">
                    {toBnDigits(pendingExperts.length)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter('verified')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'verified'
                      ? 'bg-white text-emerald-800 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('যাচাইকৃত', 'Verified')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    {toBnDigits(verifiedExperts.length)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter('rejected')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'rejected'
                      ? 'bg-white text-rose-800 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('প্রত্যাখ্যাত', 'Rejected')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 font-bold">
                    {toBnDigits(rejectedExperts.length)}
                  </span>
                </button>
              </div>

            </div>

            {/* Active Query Summary */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <div>
                {t('মোট', 'Showing')} <span className="font-bold text-slate-800">{toBnDigits(filteredExperts.length)}</span> {t('টি আবেদন পাওয়া গেছে', 'applications matching criteria')}
                {searchTerm && (
                  <span> • {t('অনুসন্ধান:', 'Query:')} &quot;<span className="font-semibold text-slate-700">{searchTerm}</span>&quot;</span>
                )}
              </div>
              {(searchTerm || statusFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                  }}
                  className="text-emerald-700 hover:underline font-semibold cursor-pointer"
                >
                  {t('ফিল্টার রিসেট করুন', 'Reset Filters')}
                </button>
              )}
            </div>
          </div>

          {/* Application List (Desktop Table / Mobile Cards) */}
          {filteredExperts.length === 0 ? (
            <div className="text-center py-16 px-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {t('কোনো বিশেষজ্ঞ আবেদন পাওয়া যায়নি', 'No applications found')}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchTerm || statusFilter !== 'all'
                  ? t('আপনার ফিল্টার বা সার্চ শব্দের সাথে মিল রেখে কোনো আবেদন পাওয়া যায়নি। ফিল্টার পরিবর্তন করে পুনরায় চেষ্টা করুন।', 'No applications match your current search/filter.')
                  : t('বর্তমানে কোনো বিশেষজ্ঞ আবেদন তালিকায় নেই।', 'No applications currently registered.')}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop View Table (Visible on lg screens and up) */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-200/80 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                      <th className="py-3.5 px-5">{t('বিশেষজ্ঞের বিবরণ', 'Specialist')}</th>
                      <th className="py-3.5 px-4">{t('যোগাযোগ', 'Contact')}</th>
                      <th className="py-3.5 px-4">{t('প্রতিষ্ঠান ও পদবি', 'Designation & Org')}</th>
                      <th className="py-3.5 px-4">{t('যোগ্যতা ও দক্ষ ফসল', 'Qualifications & Crops')}</th>
                      <th className="py-3.5 px-4">{t('আবেদনের তারিখ', 'Applied Date')}</th>
                      <th className="py-3.5 px-4">{t('স্ট্যাটাস', 'Status')}</th>
                      <th className="py-3.5 px-5 text-right">{t('অ্যাকশন', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredExperts.map((expert) => {
                      const isPending = expert.status === 'pending';
                      const isVerified = expert.status === 'verified';
                      const isRejected = expert.status === 'rejected';

                      return (
                        <tr key={expert.id} className="hover:bg-slate-50/60 transition-colors group">
                          
                          {/* 1. Name & Avatar */}
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-700 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                                {getInitials(expert.name)}
                              </div>
                              <div className="space-y-0.5">
                                <span className="font-bold text-slate-900 group-hover:text-purple-700 transition-colors block text-sm">
                                  {expert.name}
                                </span>
                                <span className="text-[11px] text-slate-500 font-mono block">
                                  {expert.credentials || 'আইডি প্রক্রিয়াধীন'}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* 2. Contact */}
                          <td className="py-4 px-4 space-y-1">
                            <div className="flex items-center gap-1.5 text-slate-700 font-mono">
                              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{expert.phone}</span>
                            </div>
                            {expert.email && (
                              <div className="flex items-center gap-1.5 text-slate-500 truncate max-w-[180px]">
                                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate">{expert.email}</span>
                              </div>
                            )}
                          </td>

                          {/* 3. Org & Designation */}
                          <td className="py-4 px-4 space-y-1 max-w-[200px]">
                            <div className="font-semibold text-slate-800 line-clamp-1">
                              {expert.currentRoleOrg || 'কৃষি পরামর্শক'}
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1">
                              <Briefcase className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{t('অভিজ্ঞতা:', 'Experience:')} {toBnDigits(expert.yearsExperience || 1)} {t('বছর', 'yrs')}</span>
                            </div>
                          </td>

                          {/* 4. Qualifications & Crops */}
                          <td className="py-4 px-4 space-y-1.5 max-w-[220px]">
                            <div className="text-slate-700 font-medium line-clamp-1">
                              {expert.qualifications || 'বিএসসি (কৃষি)'}
                            </div>
                            {expert.cropExpertise && expert.cropExpertise.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {expert.cropExpertise.slice(0, 3).map((crop, i) => (
                                  <span
                                    key={i}
                                    className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium"
                                  >
                                    {crop}
                                  </span>
                                ))}
                                {expert.cropExpertise.length > 3 && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                                    +{toBnDigits(expert.cropExpertise.length - 3)}
                                  </span>
                                )}
                              </div>
                            )}
                          </td>

                          {/* 5. Date */}
                          <td className="py-4 px-4 whitespace-nowrap text-slate-600">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{formatBanglaDate(expert.createdAt)}</span>
                            </div>
                          </td>

                          {/* 6. Status Badge */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            {renderStatusBadge(expert.status)}
                          </td>

                          {/* 7. Actions */}
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* View Details Button */}
                              <button
                                type="button"
                                onClick={() => setSelectedExpert(expert)}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
                                title={t('বিস্তারিত দেখুন', 'View Details')}
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-500" />
                                <span>{t('বিস্তারিত', 'View')}</span>
                              </button>

                              {/* Pending Actions */}
                              {isPending && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setActionConfirm({ type: 'verify', expert })}
                                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center gap-1 text-xs font-semibold shadow-xs cursor-pointer"
                                    title={t('অনুমোদন করুন', 'Approve/Verify')}
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{t('অনুমোদন', 'Verify')}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRejectionReasonInput('');
                                      setActionConfirm({ type: 'reject', expert });
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
                                    title={t('প্রত্যাখ্যান করুন', 'Reject')}
                                  >
                                    <X className="w-3.5 h-3.5" />
                                    <span>{t('প্রত্যাখ্যান', 'Reject')}</span>
                                  </button>
                                </>
                              )}

                              {/* If Verified, allow reverting */}
                              {isVerified && (
                                <button
                                  type="button"
                                  onClick={() => handleQuickRevertToPending(expert)}
                                  className="px-2.5 py-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 text-xs font-medium cursor-pointer transition-colors"
                                  title={t('অপেক্ষমাণ তালিকায় স্থানান্তর করুন', 'Revert to Pending')}
                                >
                                  {t('পরিবর্তন', 'Revert')}
                                </button>
                              )}

                              {/* If Rejected, allow re-verifying */}
                              {isRejected && (
                                <button
                                  type="button"
                                  onClick={() => setActionConfirm({ type: 'verify', expert })}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                                  title={t('পুনরায় অনুমোদন করুন', 'Re-verify')}
                                >
                                  <RotateCcw className="w-3 h-3 text-emerald-700" />
                                  <span>{t('অনুমোদন', 'Verify')}</span>
                                </button>
                              )}

                              {/* Red Remove Button */}
                              <button
                                type="button"
                                onClick={() => setRemoveTargetExpert(expert)}
                                className="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                                title={t('অ্যাকাউন্ট অপসারণ করুন', 'Remove Account')}
                              >
                                <Trash2 className="w-3 h-3 text-rose-600" />
                                <span>{t('অপসারণ', 'Remove')}</span>
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Cards View (Visible on screens smaller than lg) */}
              <div className="lg:hidden p-4 sm:p-5 space-y-4 divide-y divide-slate-100">
                {filteredExperts.map((expert) => {
                  const isPending = expert.status === 'pending';
                  const isVerified = expert.status === 'verified';
                  const isRejected = expert.status === 'rejected';

                  return (
                    <div key={expert.id} className="pt-4 first:pt-0 space-y-3.5">
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-700 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                            {getInitials(expert.name)}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 text-sm">
                              {expert.name}
                            </h4>
                            <p className="text-xs text-slate-500">
                              {expert.currentRoleOrg || 'কৃষি পরামর্শক'}
                            </p>
                          </div>
                        </div>
                        <div>
                          {renderStatusBadge(expert.status)}
                        </div>
                      </div>

                      {/* Card Details Grid */}
                      <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/70 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {t('মোবাইল:', 'Phone:')}
                          </span>
                          <span className="font-mono font-semibold text-slate-800">{expert.phone}</span>
                        </div>
                        {expert.email && (
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500 flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                              {t('ইমেইল:', 'Email:')}
                            </span>
                            <span className="text-slate-700 truncate max-w-[180px]">{expert.email}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                            {t('যোগ্যতা:', 'Degree:')}
                          </span>
                          <span className="text-slate-700 text-right truncate max-w-[180px] font-medium">
                            {expert.qualifications || 'বিএসসি কৃষি'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {t('আবেদনের তারিখ:', 'Date:')}
                          </span>
                          <span className="text-slate-700">{formatBanglaDate(expert.createdAt)}</span>
                        </div>
                        {expert.cropExpertise && expert.cropExpertise.length > 0 && (
                          <div className="pt-1 border-t border-slate-200/50 flex flex-wrap items-center gap-1">
                            <span className="text-slate-500 text-[11px] mr-1">{t('দক্ষ ফসল:', 'Crops:')}</span>
                            {expert.cropExpertise.map((crop, i) => (
                              <span
                                key={i}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200"
                              >
                                {crop}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Card Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedExpert(expert)}
                          className="flex-1 py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500" />
                          <span>{t('বিস্তারিত দেখুন', 'View Details')}</span>
                        </button>

                        {isPending && (
                          <>
                            <button
                              type="button"
                              onClick={() => setActionConfirm({ type: 'verify', expert })}
                              className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{t('অনুমোদন', 'Verify')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectionReasonInput('');
                                setActionConfirm({ type: 'reject', expert });
                              }}
                              className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>{t('প্রত্যাখ্যান', 'Reject')}</span>
                            </button>
                          </>
                        )}

                        {isVerified && (
                          <button
                            type="button"
                            onClick={() => handleQuickRevertToPending(expert)}
                            className="py-2 px-3 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                          >
                            {t('অপেক্ষমাণ করুন', 'Revert')}
                          </button>
                        )}

                        {isRejected && (
                          <button
                            type="button"
                            onClick={() => setActionConfirm({ type: 'verify', expert })}
                            className="py-2 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3 text-emerald-700" />
                            <span>{t('পুনরায় অনুমোদন', 'Re-verify')}</span>
                          </button>
                        )}

                        {/* Red Remove Button (Mobile) */}
                        <button
                          type="button"
                          onClick={() => setRemoveTargetExpert(expert)}
                          className="py-2 px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                          title={t('অ্যাকাউন্ট অপসারণ করুন', 'Remove Account')}
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                          <span>{t('অপসারণ', 'Remove')}</span>
                        </button>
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
      {/* 5. APPLICATION DETAILS MODAL (বিস্তারিত দেখুন)         */}
      {/* ==================================================== */}
      {selectedExpert && (
        <UserDetailsModal
          userId={selectedExpert.id}
          initialUser={selectedExpert}
          onClose={() => setSelectedExpert(null)}
          onUserUpdated={() => setRefreshTrigger(prev => prev + 1)}
        />
      )}

      {/* ==================================================== */}
      {/* 5B. REMOVE USER CONFIRMATION MODAL                   */}
      {/* ==================================================== */}
      <RemoveUserModal
        user={removeTargetExpert}
        isOpen={!!removeTargetExpert}
        onClose={() => setRemoveTargetExpert(null)}
        onSuccess={() => setRefreshTrigger(prev => prev + 1)}
      />

      {/* ==================================================== */}
      {/* 6. VERIFY & REJECT CONFIRMATION DIALOG               */}
      {/* ==================================================== */}
      {actionConfirm && (
        <div className="fixed inset-0 z-60 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            
            {/* Confirmation Header */}
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                actionConfirm.type === 'verify'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-rose-100 text-rose-700'
              }`}>
                {actionConfirm.type === 'verify' ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : (
                  <AlertTriangle className="w-6 h-6" />
                )}
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  {actionConfirm.type === 'verify'
                    ? t('বিশেষজ্ঞ আবেদন অনুমোদন নিশ্চিতকরণ', 'Confirm Specialist Verification')
                    : t('বিশেষজ্ঞ আবেদন প্রত্যাখ্যান নিশ্চিতকরণ', 'Confirm Application Rejection')}
                </h3>
                <p className="text-xs text-slate-500">
                  {actionConfirm.type === 'verify'
                    ? t(
                        `আপনি কি নিশ্চিত যে আপনি "${actionConfirm.expert.name}"-এর আবেদনটি অনুমোদন করতে চান?`,
                        `Are you sure you want to approve "${actionConfirm.expert.name}"?`
                      )
                    : t(
                        `আপনি কি নিশ্চিত যে আপনি "${actionConfirm.expert.name}"-এর আবেদনটি প্রত্যাখ্যান করতে চান?`,
                        `Are you sure you want to reject "${actionConfirm.expert.name}"?`
                      )}
                </p>
              </div>
            </div>

            {/* Additional details / Reason Input for Rejection */}
            {actionConfirm.type === 'reject' ? (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 block">
                  {t('প্রত্যাখ্যানের কারণ লিখুন (ঐচ্ছিক):', 'Rejection Reason (Optional):')}
                </label>
                <textarea
                  value={rejectionReasonInput}
                  onChange={(e) => setRejectionReasonInput(e.target.value)}
                  placeholder={t(
                    'যেমন: প্রয়োজনীয় শিক্ষাগত সনদপত্র অসম্পূর্ণ বা অসংগতিপূর্ণ...',
                    'e.g. Incomplete credentials or mismatch in documents...'
                  )}
                  rows={3}
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-rose-500 focus:border-rose-500 resize-none bg-slate-50"
                />
              </div>
            ) : (
              <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-800 space-y-1">
                <div className="font-semibold text-emerald-900">
                  {t('অনুমোদনের প্রভাব:', 'Approval Impact:')}
                </div>
                <p className="text-[11px] text-emerald-700 leading-snug">
                  {t(
                    'অনুমোদিত হলে এই বিশেষজ্ঞের স্ট্যাটাস "যাচাইকৃত" হবে এবং তিনি প্ল্যাটফর্মে কৃষকদের প্রশ্নের সমাধান ও পরিচর্যা পরিকল্পনা তৈরিতে অংশ নিতে পারবেন।',
                    'Once verified, the specialist can actively advise farmers and respond to crop queries.'
                  )}
                </p>
              </div>
            )}

            {/* Dialog Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  setActionConfirm(null);
                  setRejectionReasonInput('');
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
              >
                {t('বাতিল', 'Cancel')}
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleConfirmAction}
                className={`px-5 py-2.5 rounded-xl text-white text-xs font-semibold shadow-sm cursor-pointer transition-colors flex items-center gap-1.5 disabled:opacity-50 ${
                  actionConfirm.type === 'verify'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {isProcessing ? (
                  <span>{t('প্রক্রিয়াকরণ...', 'Processing...')}</span>
                ) : actionConfirm.type === 'verify' ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{t('হ্যাঁ, অনুমোদন করুন', 'Yes, Approve')}</span>
                  </>
                ) : (
                  <>
                    <X className="w-4 h-4" />
                    <span>{t('হ্যাঁ, প্রত্যাখ্যান করুন', 'Yes, Reject')}</span>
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
