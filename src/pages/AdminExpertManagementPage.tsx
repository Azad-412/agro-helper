import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import { User, ExpertStatus } from '../types/auth';
import { usersApi, problemsApi } from '../services/api';
import {
  setExpertVerificationStatus,
  setUserAccountStatus,
  updateExpertDetails
} from '../services/authStorage';
import { getProblems } from '../services/problemStorage';
import {
  GraduationCap,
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
  Star,
  Activity,
  Edit,
  ArrowLeft,
  Sparkles,
  UserCheck,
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

export const AdminExpertManagementPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const { id: paramExpertId } = useParams<{ id?: string }>();

  // Storage data states
  const [users, setUsers] = useState<User[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ExpertStatus>(() => {
    if (location.pathname.endsWith('/verified')) return 'verified';
    if (location.pathname.endsWith('/pending')) return 'pending';
    return 'all';
  });
  const [accountStatusFilter, setAccountStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Selected for Details / Modals
  const [selectedExpert, setSelectedExpert] = useState<User | null>(null);
  const [removeTargetExpert, setRemoveTargetExpert] = useState<User | null>(null);
  const [editExpertModal, setEditExpertModal] = useState<User | null>(null);
  const [statusConfirmExpert, setStatusConfirmExpert] = useState<{ expert: User; newStatus: ExpertStatus } | null>(null);
  const [accountStatusConfirm, setAccountStatusConfirm] = useState<{ expert: User; newStatus: 'active' | 'inactive' } | null>(null);

  // Edit Specialization Form
  const [editSpecialization, setEditSpecialization] = useState('');
  const [editQualifications, setEditQualifications] = useState('');
  const [editOrg, setEditOrg] = useState('');
  const [editYears, setEditYears] = useState(0);
  const [editCrops, setEditCrops] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Sync with URL sub-paths
  useEffect(() => {
    if (location.pathname.endsWith('/verified')) {
      setStatusFilter('verified');
    } else if (location.pathname.endsWith('/pending')) {
      setStatusFilter('pending');
    } else if (location.pathname.endsWith('/all')) {
      setStatusFilter('all');
    }
  }, [location.pathname]);

  const [dbExperts, setDbExperts] = useState<User[]>([]);
  const [dbProblems, setDbProblems] = useState<any[]>([]);

  // Load all experts and problems from backend SQLite database
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const [expertsData, problemsData] = await Promise.all([
          usersApi.getExperts(),
          problemsApi.getProblems().catch(() => [])
        ]);
        if (isMounted) {
          if (Array.isArray(expertsData)) {
            setDbExperts(expertsData);
          }
          if (Array.isArray(problemsData)) {
            setDbProblems(problemsData);
          }
        }
      } catch (err) {
        console.warn('Error fetching experts from backend:', err);
      }
    }
    loadData();
    return () => { isMounted = false; };
  }, [refreshTrigger]);

  // Extract all experts
  const allExperts = useMemo(() => {
    return dbExperts;
  }, [dbExperts]);

  // Handle URL param selection for detail view
  useEffect(() => {
    if (paramExpertId) {
      const match = allExperts.find(e => e.id === paramExpertId);
      if (match) {
        setSelectedExpert(match);
      }
    } else {
      setSelectedExpert(null);
    }
  }, [paramExpertId, allExperts]);

  // All Problems for stats
  const allProblems = useMemo(() => {
    return dbProblems;
  }, [dbProblems]);

  // Map expert ID to resolved cases count
  const expertStatsMap = useMemo(() => {
    const map: Record<string, { resolved: number; active: number; rating: string }> = {};
    allExperts.forEach(exp => {
      const resolved = allProblems.filter(p => p.assignedExpertId === exp.id && p.status === 'resolved').length;
      const active = allProblems.filter(p => p.assignedExpertId === exp.id && p.status !== 'resolved').length;
      // Stable realistic rating simulation based on experience
      const baseRating = exp.status === 'verified' ? (4.6 + ((exp.yearsExperience || 3) % 4) * 0.1).toFixed(1) : '৪.০';
      map[exp.id] = { resolved, active, rating: baseRating };
    });
    return map;
  }, [allExperts, allProblems]);

  // Overview Counts
  const totalExpertsCount = allExperts.length;
  const verifiedExpertsCount = allExperts.filter(e => e.status === 'verified').length;
  const pendingExpertsCount = allExperts.filter(e => e.status === 'pending').length;
  const totalResolvedProblems = allProblems.filter(p => p.status === 'resolved' && p.assignedExpertId).length;

  // Filtered Experts
  const filteredExperts = useMemo(() => {
    return allExperts.filter(expert => {
      // Search
      const search = searchTerm.trim().toLowerCase();
      if (search) {
        const matchName = expert.name.toLowerCase().includes(search);
        const matchPhone = expert.phone.toLowerCase().includes(search);
        const matchEmail = (expert.email || '').toLowerCase().includes(search);
        const matchSpec = (expert.specialization || '').toLowerCase().includes(search);
        if (!matchName && !matchPhone && !matchEmail && !matchSpec) return false;
      }
      // Specialization
      if (specializationFilter !== 'all') {
        if (!expert.specialization?.includes(specializationFilter)) return false;
      }
      // Verification Status
      if (statusFilter !== 'all' && expert.status !== statusFilter) {
        return false;
      }
      // Account Status (Active/Inactive)
      if (accountStatusFilter !== 'all') {
        const accStatus = expert.accountStatus || 'active';
        if (accStatus !== accountStatusFilter) return false;
      }
      return true;
    });
  }, [allExperts, searchTerm, specializationFilter, statusFilter, accountStatusFilter]);

  // Handle Edit Specialization Modal open
  const handleOpenEdit = (expert: User) => {
    setEditExpertModal(expert);
    setEditSpecialization(expert.specialization || '');
    setEditQualifications(expert.qualifications || '');
    setEditOrg(expert.currentRoleOrg || '');
    setEditYears(expert.yearsExperience || 0);
    setEditCrops((expert.cropExpertise || []).join(', '));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editExpertModal) return;

    setIsSavingEdit(true);
    const cropsArr = editCrops.split(',').map(c => c.trim()).filter(Boolean);

    try {
      await usersApi.updateExpertProfile(editExpertModal.id, {
        specialization: editSpecialization.trim(),
        qualifications: editQualifications.trim(),
        currentRoleOrg: editOrg.trim(),
        yearsExperience: Number(editYears) || 0,
        cropExpertise: cropsArr
      }).catch(err => {
        console.warn('API update failed, updating local storage:', err);
      });
      updateExpertDetails(editExpertModal.id, {
        specialization: editSpecialization.trim(),
        qualifications: editQualifications.trim(),
        currentRoleOrg: editOrg.trim(),
        yearsExperience: Number(editYears) || 0,
        cropExpertise: cropsArr
      });
      showToast('বিশেষজ্ঞের তথ্য সফলভাবে আপডেট করা হয়েছে।', 'success');
      setRefreshTrigger(prev => prev + 1);
      setEditExpertModal(null);
    } catch (err: any) {
      showToast(err?.message || 'আপডেট ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Toggle Account Status (Active/Inactive)
  const handleConfirmAccountStatus = async () => {
    if (!accountStatusConfirm) return;
    try {
      await usersApi.setUserAccountStatus(accountStatusConfirm.expert.id, accountStatusConfirm.newStatus).catch(err => {
        console.warn('Backend setUserAccountStatus error:', err);
      });
      setUserAccountStatus(accountStatusConfirm.expert.id, accountStatusConfirm.newStatus);
      showToast(
        `বিশেষজ্ঞ ${accountStatusConfirm.expert.name}-এর অ্যাকাউন্ট ${
          accountStatusConfirm.newStatus === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'
        } করা হয়েছে।`,
        'success'
      );
      setRefreshTrigger(prev => prev + 1);
      setAccountStatusConfirm(null);
    } catch (err: any) {
      showToast(err?.message || 'অ্যাকাউন্ট স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Change Verification Status
  const handleConfirmVerificationStatus = async () => {
    if (!statusConfirmExpert) return;
    try {
      await usersApi.setExpertVerification(statusConfirmExpert.expert.id, statusConfirmExpert.newStatus).catch(err => {
        console.warn('Backend setExpertVerification error:', err);
      });
      setExpertVerificationStatus(statusConfirmExpert.expert.id, statusConfirmExpert.newStatus);
      showToast(
        `বিশেষজ্ঞের স্ট্যাটাস "${
          statusConfirmExpert.newStatus === 'verified'
            ? 'যাচাইকৃত'
            : statusConfirmExpert.newStatus === 'pending'
            ? 'অপেক্ষমাণ'
            : 'প্রত্যাখ্যাত'
        }" করা হয়েছে।`,
        'success'
      );
      setRefreshTrigger(prev => prev + 1);
      setStatusConfirmExpert(null);
    } catch (err: any) {
      showToast(err?.message || 'ভেরিফিকেশন স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Problems assigned to selected expert
  const selectedExpertProblems = useMemo(() => {
    if (!selectedExpert) return [];
    return allProblems.filter(p => p.assignedExpertId === selectedExpert.id);
  }, [selectedExpert, allProblems]);

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
              <Link to="/admin/dashboard" className="hover:text-emerald-600 transition-colors">
                {t('অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {t('বিশেষজ্ঞ ব্যবস্থাপনা', 'Expert Management')}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <GraduationCap className="w-8 h-8 text-purple-600" />
              {t('বিশেষজ্ঞ ব্যবস্থাপনা কনসোল', 'Expert Management & Advisory Panel')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t(
                'AgroHelper প্ল্যাটফর্মের কৃষি বিশেষজ্ঞদের কার্যক্রম, দক্ষতা এবং সেবা কার্যকারিতা পর্যবেক্ষণ করুন।',
                'Monitor agronomists, their specialization, service efficiency, and resolution track record.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/admin/experts"
              className="px-3.5 py-2 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-purple-100 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              {t('নতুন আবেদন যাচাইকরণ', 'Verify New Applications')}
            </Link>
          </div>
        </div>

        {/* 1. Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-purple-200 dark:hover:border-purple-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('মোট বিশেষজ্ঞ', 'Total Specialists')}
                </p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {toBnDigits(totalExpertsCount)} <span className="text-xs font-normal text-slate-500">জন</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/50 flex items-center justify-center text-purple-600">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('নিবন্ধিত সকল কৃষিবিদ ও বৈজ্ঞানিক কর্মকর্তা', 'All registered agricultural specialists')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('যাচাইকৃত বিশেষজ্ঞ', 'Verified Experts')}
                </p>
                <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {toBnDigits(verifiedExpertsCount)} <span className="text-xs font-normal text-slate-500">জন</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
                <BadgeCheck className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('সনদ অনুমোদিত ও সক্রিয় পরামর্শক প্যানেল', 'Certified advisors active in advisory')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-amber-200 dark:hover:border-amber-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('যাচাই অপেক্ষমাণ', 'Pending Review')}
                </p>
                <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                  {toBnDigits(pendingExpertsCount)} <span className="text-xs font-normal text-slate-500">জন</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600">
                <Clock className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('সনদ যাচাইয়ের অপেক্ষায় থাকা আবেদন', 'Pending credential verification')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('সমাধানকৃত কৃষি সমস্যা', 'Total Cases Resolved')}
                </p>
                <h3 className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                  {toBnDigits(totalResolvedProblems)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-blue-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('বিশেষজ্ঞদের প্রদত্ত প্রত্যক্ষ সমাধান ও প্রেসক্রিপশন', 'Prescriptions and solutions provided')}
            </p>
          </div>
        </div>

        {/* 2. Filters & Search Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search */}
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder={t('নাম, ফোন, ইমেইল বা বিশেষত্ব খুঁজুন...', 'Search name, phone, email or specialization...')}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Specialization Filter */}
            <div className="md:col-span-3">
              <select
                value={specializationFilter}
                onChange={e => setSpecializationFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">{t('সকল বিশেষত্ব', 'All Specializations')}</option>
                <option value="উদ্ভিদ রোগতত্ত্ব">উদ্ভিদ রোগতত্ত্ব (Plant Pathology)</option>
                <option value="আইপিএম">বালাই দমন / আইপিএম (IPM)</option>
                <option value="উদ্যানতত্ত্ব">উদ্যানতত্ত্ব (Horticulture)</option>
                <option value="মৃত্তিকা">মৃত্তিকা বিজ্ঞান (Soil Science)</option>
                <option value="ধান">ধান ও খাদ্যশস্য বিশেষজ্ঞ</option>
              </select>
            </div>

            {/* Verification Status Filter */}
            <div className="md:col-span-2">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">{t('সকল ভেরিফিকেশন', 'All Verification')}</option>
                <option value="verified">{t('যাচাইকৃত (Verified)', 'Verified')}</option>
                <option value="pending">{t('অপেক্ষমাণ (Pending)', 'Pending')}</option>
                <option value="rejected">{t('প্রত্যাখ্যাত (Rejected)', 'Rejected')}</option>
              </select>
            </div>

            {/* Account Status Filter */}
            <div className="md:col-span-2">
              <select
                value={accountStatusFilter}
                onChange={e => setAccountStatusFilter(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">{t('অ্যাকাউন্ট স্ট্যাটাস', 'Account Status')}</option>
                <option value="active">{t('সক্রিয় (Active)', 'Active')}</option>
                <option value="inactive">{t('নিষ্ক্রিয় (Inactive)', 'Inactive')}</option>
              </select>
            </div>

            {/* Reset */}
            <div className="md:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setSpecializationFilter('all');
                  setStatusFilter('all');
                  setAccountStatusFilter('all');
                }}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 transition-colors"
                title={t('ফিল্টার রিসেট', 'Reset Filter')}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 3. Expert Directory Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              {t('কৃষি বিশেষজ্ঞ তালিকা', 'Specialists Directory')} ({toBnDigits(filteredExperts.length)} {t('জন প্রদর্শিত', 'specialists displayed')})
            </p>
            <div className="flex items-center gap-2">
              <Link
                to="/admin/expert-management/verified"
                className="text-xs text-purple-600 hover:underline font-medium"
              >
                {t('যাচাইকৃত বিশেষজ্ঞগণ', 'Verified Only')}
              </Link>
            </div>
          </div>

          {filteredExperts.length === 0 ? (
            <div className="py-16 text-center">
              <GraduationCap className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                {t('কোনো বিশেষজ্ঞ পাওয়া যায়নি', 'No Experts Found')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                {t('আপনার ফিল্টার বা সার্চ শব্দের সাথে মিল রেখে কোনো বিশেষজ্ঞ অ্যাকাউন্ট মেলেনি।', 'No experts match your search criteria.')}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs uppercase font-semibold">
                    <tr>
                      <th className="py-3 px-4">{t('বিশেষজ্ঞ ও পদবি', 'Expert & Role')}</th>
                      <th className="py-3 px-4">{t('বিশেষত্ব ও যোগ্যতা', 'Specialization')}</th>
                      <th className="py-3 px-4 text-center">{t('ভেরিফিকেশন', 'Verification')}</th>
                      <th className="py-3 px-4 text-center">{t('কেস সমাধান', 'Resolved Cases')}</th>
                      <th className="py-3 px-4 text-center">{t('রেটিং', 'Rating')}</th>
                      <th className="py-3 px-4 text-center">{t('অ্যাকাউন্ট স্থিতি', 'Account Status')}</th>
                      <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredExperts.map(exp => {
                      const stats = expertStatsMap[exp.id] || { resolved: 0, active: 0, rating: '৪.৫' };
                      return (
                        <tr
                          key={exp.id}
                          className="hover:bg-purple-50/40 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 flex items-center justify-center font-bold text-sm flex-shrink-0 border border-purple-200">
                                {exp.name.charAt(0)}
                              </div>
                              <div>
                                <Link
                                  to={`/admin/expert-management/${exp.id}`}
                                  className="font-bold text-slate-900 dark:text-white hover:text-purple-600 transition-colors"
                                >
                                  {exp.name}
                                </Link>
                                <p className="text-xs text-slate-500 font-mono">{exp.phone}</p>
                                {exp.currentRoleOrg && (
                                  <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                                    {exp.currentRoleOrg}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                              {exp.specialization || 'সাধারণ কৃষি পরামর্শ'}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {exp.qualifications || 'বিএসসি ইন এগ্রিকালচার'}
                            </p>
                          </td>

                          <td className="py-3.5 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                const nextStatus = exp.status === 'verified' ? 'pending' : 'verified';
                                setStatusConfirmExpert({ expert: exp, newStatus: nextStatus });
                              }}
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                                exp.status === 'verified'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : exp.status === 'rejected'
                                  ? 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300'
                                  : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300'
                              }`}
                            >
                              {exp.status === 'verified'
                                ? 'যাচাইকৃত'
                                : exp.status === 'rejected'
                                ? 'বাতিলকৃত'
                                : 'অপেক্ষমাণ'}
                            </button>
                          </td>

                          <td className="py-3.5 px-4 text-center">
                            <span className="font-bold text-slate-900 dark:text-white text-xs font-mono">
                              {toBnDigits(stats.resolved)} টি
                            </span>
                            {stats.active > 0 && (
                              <p className="text-[10px] text-amber-600 font-medium">
                                ({toBnDigits(stats.active)} টি চলতি)
                              </p>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-center">
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                              {toBnDigits(stats.rating)}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                const nextAcc = exp.accountStatus === 'inactive' ? 'active' : 'inactive';
                                setAccountStatusConfirm({ expert: exp, newStatus: nextAcc });
                              }}
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                                exp.accountStatus === 'inactive'
                                  ? 'bg-slate-100 text-slate-600 border-slate-300'
                                  : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              }`}
                            >
                              {exp.accountStatus === 'inactive' ? 'নিষ্ক্রিয়' : 'সক্রিয়'}
                            </button>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <Link
                                to={`/admin/expert-management/${exp.id}`}
                                className="p-1.5 text-slate-500 hover:text-purple-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                title={t('বিস্তারিত প্রোফাইল', 'View Profile')}
                              >
                                <Eye className="w-4 h-4" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(exp)}
                                className="p-1.5 text-slate-500 hover:text-blue-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                title={t('বিশেষত্ব ও তথ্য এডিট', 'Edit Profile')}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setRemoveTargetExpert(exp)}
                                className="p-1.5 text-rose-600 hover:text-rose-700 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                                title={t('অ্যাকাউন্ট অপসারণ করুন', 'Remove Account')}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
                {filteredExperts.map(exp => {
                  const stats = expertStatsMap[exp.id] || { resolved: 0, active: 0, rating: '৪.৫' };
                  return (
                    <div key={exp.id} className="p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-base flex-shrink-0 border border-purple-200">
                          {exp.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-slate-900 dark:text-white truncate">
                              {exp.name}
                            </h4>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                exp.status === 'verified'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : 'bg-amber-100 text-amber-800 border border-amber-300'
                              }`}
                            >
                              {exp.status === 'verified' ? 'যাচাইকৃত' : 'অপেক্ষমাণ'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-mono">{exp.phone}</p>
                          <p className="text-xs text-purple-700 dark:text-purple-300 font-medium mt-0.5">
                            {exp.specialization || 'কৃষি বিশেষজ্ঞ'}
                          </p>
                        </div>
                      </div>

                      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg">
                        <p className="flex items-center justify-between">
                          <span>যোগ্যতা:</span>
                          <strong className="text-slate-900 dark:text-white">{exp.qualifications || 'বিএসসি কৃষি'}</strong>
                        </p>
                        <p className="flex items-center justify-between">
                          <span>সমাধানকৃত কেস:</span>
                          <strong className="text-blue-600 font-mono">{toBnDigits(stats.resolved)} টি</strong>
                        </p>
                        <p className="flex items-center justify-between">
                          <span>রেটিং:</span>
                          <strong className="text-amber-600 flex items-center gap-1 font-mono">
                            <Star className="w-3 h-3 fill-amber-500" /> {toBnDigits(stats.rating)}
                          </strong>
                        </p>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <Link
                          to={`/admin/expert-management/${exp.id}`}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          বিস্তারিত
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(exp)}
                          className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium flex items-center gap-1"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          এডিট
                        </button>
                        <button
                          type="button"
                          onClick={() => setRemoveTargetExpert(exp)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium flex items-center gap-1"
                          title={t('অ্যাকাউন্ট অপসারণ করুন', 'Remove Account')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          অপসারণ
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* 4. Expert Details Modal (/admin/expert-management/:id) */}
        {selectedExpert && (
          <UserDetailsModal
            userId={selectedExpert.id}
            initialUser={selectedExpert}
            onClose={() => {
              setSelectedExpert(null);
              if (paramExpertId) navigate('/admin/expert-management');
            }}
            onUserUpdated={() => setRefreshTrigger(prev => prev + 1)}
          />
        )}

        {/* 4B. Remove User Confirmation Modal */}
        <RemoveUserModal
          user={removeTargetExpert}
          isOpen={!!removeTargetExpert}
          onClose={() => setRemoveTargetExpert(null)}
          onSuccess={() => setRefreshTrigger(prev => prev + 1)}
        />

        {/* Edit Specialization Modal */}
        {editExpertModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                বিশেষজ্ঞের তথ্য ও কর্মদক্ষতা সম্পাদন
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                "{editExpertModal.name}"-এর বিশেষত্ব ও কর্মক্ষেত্র সংক্রান্ত তথ্য হালনাগাদ করুন।
              </p>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    পরামর্শের প্রধান বিশেষত্ব (Specialization) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editSpecialization}
                    onChange={e => setEditSpecialization(e.target.value)}
                    placeholder="যেমন: উদ্ভিদ রোগতত্ত্ব, সমন্বিত বালাই দমন (IPM)"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    শিক্ষাগত যোগ্যতা ও সনদ
                  </label>
                  <input
                    type="text"
                    value={editQualifications}
                    onChange={e => setEditQualifications(e.target.value)}
                    placeholder="যেমন: এমএস ইন এন্টোমোলজি, বাকৃবি"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    বর্তমান কর্মস্থল ও পদবি
                  </label>
                  <input
                    type="text"
                    value={editOrg}
                    onChange={e => setEditOrg(e.target.value)}
                    placeholder="যেমন: বৈজ্ঞানিক কর্মকর্তা, বাংলাদেশ ধান গবেষণা ইনস্টিটিউট"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      কাজের অভিজ্ঞতা (বছর)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={editYears}
                      onChange={e => setEditYears(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      বিশেষ ফসলের নাম (কমা দিয়ে)
                    </label>
                    <input
                      type="text"
                      value={editCrops}
                      onChange={e => setEditCrops(e.target.value)}
                      placeholder="যেমন: ধান, আলু, ভুট্টা"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditExpertModal(null)}
                  >
                    বাতিল
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={isSavingEdit}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    সংরক্ষণ করুন
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Verification Status Confirmation Modal */}
        {statusConfirmExpert && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mx-auto mb-3">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                ভেরিফিকেশন স্ট্যাটাস পরিবর্তন
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                আপনি কি "{statusConfirmExpert.expert.name}"-এর স্ট্যাটাস পরিবর্তন করে{' '}
                <strong className={statusConfirmExpert.newStatus === 'verified' ? 'text-emerald-600' : 'text-amber-600'}>
                  {statusConfirmExpert.newStatus === 'verified' ? 'যাচাইকৃত' : 'অপেক্ষমাণ'}
                </strong>{' '}
                করতে চান?
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStatusConfirmExpert(null)}
                >
                  বাতিল
                </Button>
                <Button
                  variant="primary"
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                  onClick={handleConfirmVerificationStatus}
                >
                  নিশ্চিত করুন
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Account Status Confirmation Modal */}
        {accountStatusConfirm && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                অ্যাকাউন্ট স্থিতি পরিবর্তন
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                আপনি কি "{accountStatusConfirm.expert.name}"-এর অ্যাকাউন্ট{' '}
                <strong className={accountStatusConfirm.newStatus === 'active' ? 'text-emerald-600' : 'text-rose-600'}>
                  {accountStatusConfirm.newStatus === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                </strong>{' '}
                করতে চান?
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setAccountStatusConfirm(null)}
                >
                  বাতিল
                </Button>
                <Button
                  variant="primary"
                  className={accountStatusConfirm.newStatus === 'active' ? 'bg-emerald-600' : 'bg-rose-600'}
                  onClick={handleConfirmAccountStatus}
                >
                  নিশ্চিত করুন
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

