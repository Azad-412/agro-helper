import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import {
  CropProblem,
  ProblemStatus,
  ProblemPriority,
  ProblemCategory
} from '../types/problem';
import {
  getProblems,
  fetchProblemsFromApi,
  updateProblemStatus,
  assignExpertToProblem,
  updateProblemPriority,
  CATEGORY_LABELS_BN,
  STATUS_LABELS_BN,
  PRIORITY_LABELS_BN
} from '../services/problemStorage';
import {
  Inbox,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Search,
  Filter,
  Eye,
  Check,
  X,
  Phone,
  MapPin,
  Calendar,
  ChevronRight,
  Sprout,
  UserCheck,
  User,
  Shield,
  Layers,
  Sparkles,
  Droplets,
  CloudSun,
  HelpCircle,
  FileText,
  BadgeCheck,
  Send,
  Flag
} from 'lucide-react';
import { Button } from '../components/common/Button';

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

export const AdminProblemsPage: React.FC = () => {
  const { t } = useLanguage();
  const { getAllUsers } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const { id: paramProblemId } = useParams<{ id?: string }>();

  // Determine initial status filter from URL sub-path
  const initialStatus = useMemo(() => {
    if (location.pathname.endsWith('/new')) return 'new';
    if (location.pathname.endsWith('/in-progress')) return 'in-progress';
    if (location.pathname.endsWith('/resolved')) return 'resolved';
    return 'all';
  }, [location.pathname]);

  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProblemStatus>(initialStatus);
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProblemCategory>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | ProblemPriority>('all');
  const [selectedProblem, setSelectedProblem] = useState<CropProblem | null>(null);

  // Modal states for actions
  const [assignModalProblem, setAssignModalProblem] = useState<CropProblem | null>(null);
  const [selectedExpertId, setSelectedExpertId] = useState<string>('');
  
  const [statusModalProblem, setStatusModalProblem] = useState<CropProblem | null>(null);
  const [targetStatus, setTargetStatus] = useState<ProblemStatus>('resolved');
  const [solutionNoteInput, setSolutionNoteInput] = useState<string>('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Sync statusFilter with URL path
  useEffect(() => {
    if (location.pathname.endsWith('/new')) {
      setStatusFilter('new');
    } else if (location.pathname.endsWith('/in-progress')) {
      setStatusFilter('in-progress');
    } else if (location.pathname.endsWith('/resolved')) {
      setStatusFilter('resolved');
    } else if (location.pathname === '/admin/problems') {
      setStatusFilter('all');
    }
  }, [location.pathname]);

  // Retrieve problems
  const [problems, setProblems] = useState<CropProblem[]>(() => getProblems());

  useEffect(() => {
    setProblems(getProblems());
    fetchProblemsFromApi().then(apiProblems => {
      if (apiProblems && apiProblems.length > 0) {
        setProblems(apiProblems);
      }
    }).catch(() => {});
  }, [refreshTrigger]);

  // Open problem modal if problemId param is in URL
  useEffect(() => {
    if (paramProblemId) {
      const match = problems.find(p => p.id === paramProblemId);
      if (match) setSelectedProblem(match);
    }
  }, [paramProblemId, problems]);

  // Retrieve verified experts for assignment
  const verifiedExperts = useMemo(() => {
    const all = getAllUsers();
    return all.filter(u => u.role === 'expert' && u.status === 'verified');
  }, [getAllUsers, refreshTrigger]);

  // Summary counts
  const totalCount = problems.length;
  const newCount = useMemo(() => problems.filter(p => p.status === 'new').length, [problems]);
  const inProgressCount = useMemo(() => problems.filter(p => p.status === 'in-progress').length, [problems]);
  const resolvedCount = useMemo(() => problems.filter(p => p.status === 'resolved').length, [problems]);

  // Filtered problems
  const filteredProblems = useMemo(() => {
    return problems.filter(p => {
      // 1. Status Filter
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;

      // 2. Category Filter
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;

      // 3. Priority Filter
      if (priorityFilter !== 'all' && p.priority !== priorityFilter) return false;

      // 4. Search Filter
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();

      const farmerMatch = p.farmerName.toLowerCase().includes(term);
      const titleMatch = p.title.toLowerCase().includes(term);
      const idMatch = p.id.toLowerCase().includes(term);
      const cropMatch = p.cropName.toLowerCase().includes(term);
      const locMatch = p.farmerLocation.toLowerCase().includes(term);
      const expertMatch = p.assignedExpertName?.toLowerCase().includes(term);

      return farmerMatch || titleMatch || idMatch || cropMatch || locMatch || expertMatch;
    });
  }, [problems, statusFilter, categoryFilter, priorityFilter, searchTerm]);

  // Handle Tab navigation
  const handleStatusTabChange = (status: 'all' | ProblemStatus) => {
    setStatusFilter(status);
    if (status === 'all') navigate('/admin/problems');
    else if (status === 'new') navigate('/admin/problems/new');
    else if (status === 'in-progress') navigate('/admin/problems/in-progress');
    else if (status === 'resolved') navigate('/admin/problems/resolved');
  };

  // Expert Assignment Handler
  const handleConfirmAssignExpert = () => {
    if (!assignModalProblem || !selectedExpertId) return;
    setIsProcessing(true);

    try {
      const expert = verifiedExperts.find(e => e.id === selectedExpertId);
      if (!expert) throw new Error('বিশেষজ্ঞ নির্বাচন করুন');

      const updated = assignExpertToProblem(assignModalProblem.id, expert.id, expert.name);
      showToast(
        t(`"${assignModalProblem.title}" সমস্যায় ${expert.name}-কে নিযুক্ত করা হয়েছে।`, `Expert ${expert.name} assigned.`),
        'success'
      );

      setRefreshTrigger(prev => prev + 1);

      if (selectedProblem && selectedProblem.id === updated.id) {
        setSelectedProblem(updated);
      }

      setAssignModalProblem(null);
      setSelectedExpertId('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'অপারেশন ব্যর্থ হয়েছে';
      showToast(msg, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Status Change Handler
  const handleConfirmStatusChange = () => {
    if (!statusModalProblem) return;
    setIsProcessing(true);

    try {
      const updated = updateProblemStatus(statusModalProblem.id, targetStatus, solutionNoteInput);
      showToast(
        t(`সমস্যার স্ট্যাটাস পরিবর্তন করে "${STATUS_LABELS_BN[targetStatus]}" করা হয়েছে।`, `Status changed to ${STATUS_LABELS_BN[targetStatus]}.`),
        'success'
      );

      setRefreshTrigger(prev => prev + 1);

      if (selectedProblem && selectedProblem.id === updated.id) {
        setSelectedProblem(updated);
      }

      setStatusModalProblem(null);
      setSolutionNoteInput('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'অপারেশন ব্যর্থ হয়েছে';
      showToast(msg, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Priority Change Handler
  const handleChangePriority = (problemId: string, priority: ProblemPriority) => {
    try {
      const updated = updateProblemPriority(problemId, priority);
      showToast(
        t(`অগ্রাধিকার পরিবর্তন করে "${PRIORITY_LABELS_BN[priority]}" করা হয়েছে।`, `Priority updated.`),
        'info'
      );
      setRefreshTrigger(prev => prev + 1);
      if (selectedProblem && selectedProblem.id === updated.id) {
        setSelectedProblem(updated);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'অগ্রাধিকার পরিবর্তন ব্যর্থ হয়েছে';
      showToast(msg, 'error');
    }
  };

  // Render Status Badge
  const renderStatusBadge = (status: ProblemStatus) => {
    switch (status) {
      case 'new':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>{STATUS_LABELS_BN['new']}</span>
          </span>
        );
      case 'in-progress':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-300">
            <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
            <span>{STATUS_LABELS_BN['in-progress']}</span>
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{STATUS_LABELS_BN['resolved']}</span>
          </span>
        );
    }
  };

  // Render Priority Badge
  const renderPriorityBadge = (priority: ProblemPriority) => {
    switch (priority) {
      case 'high':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <Flag className="w-3 h-3 text-rose-600" />
            <span>{t('উচ্চ', 'High')}</span>
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-300">
            <Flag className="w-3 h-3 text-amber-600" />
            <span>{t('মাঝারি', 'Medium')}</span>
          </span>
        );
      case 'normal':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-300">
            <Flag className="w-3 h-3 text-slate-400" />
            <span>{t('সাধারণ', 'Normal')}</span>
          </span>
        );
    }
  };

  // Render Category Badge
  const renderCategoryBadge = (category: ProblemCategory) => {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
        <span>{CATEGORY_LABELS_BN[category] || category}</span>
      </span>
    );
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-7 pb-10">

        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/admin/dashboard" className="hover:text-emerald-700 transition-colors">
            {t('অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-800 font-semibold">{t('কৃষি সমস্যা', 'Crop Problems')}</span>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
              <Sprout className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t('Phase 4 • কৃষি সেবা ও সমস্যা সমাধান কনসোল', 'Phase 4 • Crop Problem Resolution Console')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('কৃষি প্রশ্ন ও সমস্যা ব্যবস্থাপনা', 'Crop Problem & Advisory Management')}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(
                'কৃষকদের জমা দেওয়া কৃষি সমস্যা পর্যালোচনা করুন, প্রয়োজন অনুযায়ী বিশেষজ্ঞ নিয়োগ করুন এবং সমাধানের অগ্রগতি পরিচালনা করুন।',
                'Review submitted farming queries, assign verified agronomists, and monitor resolution workflows.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setRefreshTrigger(prev => prev + 1);
                showToast(t('সমস্যা তালিকা রিফ্রেশ করা হয়েছে।', 'Problems refreshed.'), 'success');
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
          {/* Card 1: Total Problems */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-purple-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('মোট সমস্যা', 'Total Problems')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center">
                <Inbox className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 font-mono">
              {toBnDigits(totalCount)} <span className="text-sm font-normal text-slate-500">{t('টি', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('প্ল্যাটফর্মে জমাকৃত সর্বমোট সমস্যা', 'All submitted queries')}
            </p>
          </div>

          {/* Card 2: New Problems */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-amber-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('নতুন সমস্যা', 'New Problems')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-amber-600 font-mono">
              {toBnDigits(newCount)} <span className="text-sm font-normal text-slate-500">{t('টি', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('বিশেষজ্ঞ নিয়োগ বা পর্যালোচনার অপেক্ষায়', 'Awaiting review or assignment')}
            </p>
          </div>

          {/* Card 3: In Progress */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-blue-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('সমাধানাধীন', 'In Progress')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
                <RotateCcw className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-blue-600 font-mono">
              {toBnDigits(inProgressCount)} <span className="text-sm font-normal text-slate-500">{t('টি', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('বিশেষজ্ঞ পরামর্শ প্রদান করছেন', 'Under active consultation')}
            </p>
          </div>

          {/* Card 4: Resolved */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-emerald-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('সমাধান হয়েছে', 'Resolved')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-emerald-600 font-mono">
              {toBnDigits(resolvedCount)} <span className="text-sm font-normal text-slate-500">{t('টি', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('সফলভাবে সমাধান প্রদান সম্পন্ন', 'Successfully resolved cases')}
            </p>
          </div>
        </div>

        {/* Problem List and Filter Section */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          
          {/* Controls: Search, Status Tabs & Dropdowns */}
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
                    'কৃষক, সমস্যা, ফসল, আইডি বা এলাকা দিয়ে খুঁজুন...',
                    'Search by farmer, problem title, crop, ID or location...'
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

              {/* Status Filter Tabs (URL-synced sub-pages) */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-semibold self-start lg:self-auto">
                <button
                  type="button"
                  onClick={() => handleStatusTabChange('all')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('সকল', 'All')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700">
                    {toBnDigits(totalCount)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusTabChange('new')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'new'
                      ? 'bg-white text-amber-800 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('নতুন', 'New')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 font-bold">
                    {toBnDigits(newCount)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusTabChange('in-progress')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'in-progress'
                      ? 'bg-white text-blue-800 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('সমাধানাধীন', 'In Progress')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 font-bold">
                    {toBnDigits(inProgressCount)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusTabChange('resolved')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'resolved'
                      ? 'bg-white text-emerald-800 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('সমাধান হয়েছে', 'Resolved')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    {toBnDigits(resolvedCount)}
                  </span>
                </button>
              </div>

            </div>

            {/* Dropdown Filters for Category & Priority */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
              
              <div className="flex flex-wrap items-center gap-3">
                {/* Category Dropdown */}
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500 font-semibold">{t('ক্যাটাগরি:', 'Category:')}</span>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value as any)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs font-medium cursor-pointer"
                  >
                    <option value="all">{t('সকল ক্যাটাগরি', 'All Categories')}</option>
                    <option value="pest-disease">{CATEGORY_LABELS_BN['pest-disease']}</option>
                    <option value="fertilizer-soil">{CATEGORY_LABELS_BN['fertilizer-soil']}</option>
                    <option value="irrigation">{CATEGORY_LABELS_BN['irrigation']}</option>
                    <option value="weather">{CATEGORY_LABELS_BN['weather']}</option>
                    <option value="crop-selection">{CATEGORY_LABELS_BN['crop-selection']}</option>
                    <option value="other">{CATEGORY_LABELS_BN['other']}</option>
                  </select>
                </div>

                {/* Priority Dropdown */}
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500 font-semibold">{t('অগ্রাধিকার:', 'Priority:')}</span>
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value as any)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs font-medium cursor-pointer"
                  >
                    <option value="all">{t('সকল অগ্রাধিকার', 'All Priorities')}</option>
                    <option value="high">{t('উচ্চ অগ্রাধিকার (High)', 'High')}</option>
                    <option value="medium">{t('মাঝারি (Medium)', 'Medium')}</option>
                    <option value="normal">{t('সাধারণ (Normal)', 'Normal')}</option>
                  </select>
                </div>
              </div>

              {/* Reset Filters button */}
              <div className="flex items-center gap-3">
                <span className="text-slate-500">
                  {t('মোট', 'Showing')}{' '}
                  <strong className="text-slate-800">{toBnDigits(filteredProblems.length)}</strong>{' '}
                  {t('টি সমস্যা প্রদর্শিত হচ্ছে', 'problems found')}
                </span>

                {(searchTerm || statusFilter !== 'all' || categoryFilter !== 'all' || priorityFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      handleStatusTabChange('all');
                      setCategoryFilter('all');
                      setPriorityFilter('all');
                    }}
                    className="text-emerald-700 hover:underline font-semibold cursor-pointer"
                  >
                    {t('ফিল্টার রিসেট করুন', 'Reset Filters')}
                  </button>
                )}
              </div>

            </div>

          </div>

          {/* Problem List (Desktop Table / Mobile Cards) */}
          {filteredProblems.length === 0 ? (
            <div className="text-center py-16 px-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Inbox className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {t('কোনো সমস্যা পাওয়া যায়নি', 'No problems found')}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchTerm || statusFilter !== 'all' || categoryFilter !== 'all' || priorityFilter !== 'all'
                  ? t('আপনার বর্তমান অনুসন্ধান বা ফিল্টারের সাথে মিল রেখে কোনো সমস্যা পাওয়া যায়নি।', 'No issues match your current search/filter.')
                  : t('বর্তমানে সিস্টেমে কোনো সমস্যা নিবন্ধিত নেই।', 'No issues recorded currently.')}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop View Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-200/80 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                      <th className="py-3.5 px-5">{t('সমস্যা ও ফসল', 'Problem & Crop')}</th>
                      <th className="py-3.5 px-4">{t('কৃষক ও অবস্থান', 'Farmer & Location')}</th>
                      <th className="py-3.5 px-4">{t('ক্যাটাগরি', 'Category')}</th>
                      <th className="py-3.5 px-4">{t('তারিখ', 'Date')}</th>
                      <th className="py-3.5 px-4">{t('অগ্রাধিকার', 'Priority')}</th>
                      <th className="py-3.5 px-4">{t('নিযুক্ত বিশেষজ্ঞ', 'Assigned Expert')}</th>
                      <th className="py-3.5 px-4">{t('স্ট্যাটাস', 'Status')}</th>
                      <th className="py-3.5 px-5 text-right">{t('অ্যাকশন', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredProblems.map((problem) => {
                      return (
                        <tr key={problem.id} className="hover:bg-slate-50/60 transition-colors group">
                          
                          {/* 1. Problem Title & Crop */}
                          <td className="py-4 px-5 max-w-[240px]">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[10px] text-slate-400 font-bold">
                                  {problem.id}
                                </span>
                                <span className="px-2 py-0.2 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-[10px]">
                                  {problem.cropName}
                                </span>
                              </div>
                              <h4 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1 text-xs">
                                {problem.title}
                              </h4>
                            </div>
                          </td>

                          {/* 2. Farmer & Location */}
                          <td className="py-4 px-4 space-y-1">
                            <span className="font-semibold text-slate-800 block">
                              {problem.farmerName}
                            </span>
                            <div className="flex items-center gap-1 text-[11px] text-slate-500">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate max-w-[150px]">{problem.farmerLocation}</span>
                            </div>
                          </td>

                          {/* 3. Category */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            {renderCategoryBadge(problem.category)}
                          </td>

                          {/* 4. Date */}
                          <td className="py-4 px-4 whitespace-nowrap text-slate-600">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{formatBanglaDate(problem.submittedAt)}</span>
                            </div>
                          </td>

                          {/* 5. Priority */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            {renderPriorityBadge(problem.priority)}
                          </td>

                          {/* 6. Assigned Expert */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            {problem.assignedExpertName ? (
                              <div className="flex items-center gap-1.5 text-blue-800 font-semibold">
                                <BadgeCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                <span>{problem.assignedExpertName}</span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedExpertId('');
                                  setAssignModalProblem(problem);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition-colors cursor-pointer"
                              >
                                <span>+ বিশেষজ্ঞ নিয়োগ</span>
                              </button>
                            )}
                          </td>

                          {/* 7. Status */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            {renderStatusBadge(problem.status)}
                          </td>

                          {/* 8. Actions */}
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* View Details */}
                              <button
                                type="button"
                                onClick={() => setSelectedProblem(problem)}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
                                title={t('বিস্তারিত দেখুন', 'View Details')}
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-500" />
                                <span>{t('বিস্তারিত', 'View')}</span>
                              </button>

                              {/* Quick Change Status */}
                              <button
                                type="button"
                                onClick={() => {
                                  setStatusModalProblem(problem);
                                  setTargetStatus(problem.status === 'resolved' ? 'in-progress' : 'resolved');
                                  setSolutionNoteInput(problem.solutionNote || '');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-semibold transition-colors cursor-pointer"
                                title={t('স্ট্যাটাস পরিবর্তন', 'Change Status')}
                              >
                                <span>{t('স্ট্যাটাস', 'Status')}</span>
                              </button>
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
                {filteredProblems.map((problem) => {
                  return (
                    <div key={problem.id} className="pt-4 first:pt-0 space-y-3.5">
                      
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-slate-400 font-bold">
                              {problem.id}
                            </span>
                            <span className="px-2 py-0.2 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-[10px]">
                              {problem.cropName}
                            </span>
                            {renderPriorityBadge(problem.priority)}
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm">
                            {problem.title}
                          </h4>
                        </div>
                        <div>
                          {renderStatusBadge(problem.status)}
                        </div>
                      </div>

                      {/* Info Grid */}
                      <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/70 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">{t('কৃষক:', 'Farmer:')}</span>
                          <span className="font-semibold text-slate-800">{problem.farmerName}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">{t('অবস্থান:', 'Location:')}</span>
                          <span className="text-slate-700">{problem.farmerLocation}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">{t('ক্যাটাগরি:', 'Category:')}</span>
                          <div>{renderCategoryBadge(problem.category)}</div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">{t('তারিখ:', 'Date:')}</span>
                          <span className="text-slate-700">{formatBanglaDate(problem.submittedAt)}</span>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-slate-200/50">
                          <span className="text-slate-500">{t('নিযুক্ত বিশেষজ্ঞ:', 'Expert:')}</span>
                          <span className="font-semibold text-blue-800">
                            {problem.assignedExpertName || t('নিযুক্ত করা হয়নি', 'Not Assigned')}
                          </span>
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedProblem(problem)}
                          className="flex-1 py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500" />
                          <span>{t('বিস্তারিত দেখুন', 'View Details')}</span>
                        </button>

                        {!problem.assignedExpertName && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedExpertId('');
                              setAssignModalProblem(problem);
                            }}
                            className="py-2 px-3 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <span>+ বিশেষজ্ঞ নিয়োগ</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setStatusModalProblem(problem);
                            setTargetStatus(problem.status === 'resolved' ? 'in-progress' : 'resolved');
                            setSolutionNoteInput(problem.solutionNote || '');
                          }}
                          className="py-2 px-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>{t('স্ট্যাটাস', 'Status')}</span>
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
      {/* 9. PROBLEM DETAILS MODAL (বিস্তারিত দেখুন)             */}
      {/* ==================================================== */}
      {selectedProblem && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs bg-white/20 px-2.5 py-0.5 rounded-full text-white">
                    {selectedProblem.id}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/30 text-emerald-300 border border-emerald-400/30">
                    {selectedProblem.cropName}
                  </span>
                  {renderStatusBadge(selectedProblem.status)}
                  {renderPriorityBadge(selectedProblem.priority)}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                  {selectedProblem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProblem(null)}
                className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6 text-xs sm:text-sm">
              
              {/* 1. Farmer Information */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2 text-emerald-700">
                  <User className="w-4 h-4" />
                  <span>{t('১. আবেদনকারী কৃষকের তথ্য', '1. Farmer Information')}</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                  <div>
                    <span className="text-slate-500 text-xs block">{t('কৃষকের নাম', 'Farmer Name')}</span>
                    <span className="font-semibold text-slate-800">{selectedProblem.farmerName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs block">{t('মোবাইল নম্বর', 'Mobile')}</span>
                    <span className="font-mono font-semibold text-slate-800">{selectedProblem.farmerPhone}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs block">{t('অবস্থান ও ঠিকানা', 'Location')}</span>
                    <span className="text-slate-800">{selectedProblem.farmerLocation}</span>
                  </div>
                </div>
              </div>

              {/* 2. Problem Description */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2 text-emerald-700">
                  <FileText className="w-4 h-4" />
                  <span>{t('২. সমস্যার বিবরণ ও ফসল', '2. Problem Description & Crop')}</span>
                </h4>
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/60">
                    <div>
                      <span className="text-slate-500 text-xs">{t('ক্যাটাগরি:', 'Category:')} </span>
                      <strong className="text-slate-800">{CATEGORY_LABELS_BN[selectedProblem.category]}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 text-xs">{t('দাখিলের তারিখ:', 'Submitted On:')} </span>
                      <span className="text-slate-700">{formatBanglaDate(selectedProblem.submittedAt)}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs block mb-1">{t('কৃষকের দেওয়া পূর্ণ বিবরণ:', 'Full Description:')}</span>
                    <p className="text-slate-800 leading-relaxed bg-white p-3 rounded-xl border border-slate-200/70">
                      {selectedProblem.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* 3. Management & Expert Assignment */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2 text-emerald-700">
                  <BadgeCheck className="w-4 h-4" />
                  <span>{t('৩. বিশেষজ্ঞ পরামর্শ ও সমাধানের তথ্য', '3. Expert & Resolution')}</span>
                </h4>
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-slate-500 text-xs block">{t('নিযুক্ত কৃষি বিশেষজ্ঞ', 'Assigned Expert')}</span>
                      {selectedProblem.assignedExpertName ? (
                        <div className="flex items-center gap-1.5 font-bold text-blue-800 mt-0.5">
                          <BadgeCheck className="w-4 h-4 text-blue-600" />
                          <span>{selectedProblem.assignedExpertName}</span>
                        </div>
                      ) : (
                        <span className="text-amber-700 font-semibold text-xs mt-0.5 block">
                          {t('এখনও কোনো বিশেষজ্ঞ নিয়োগ করা হয়নি', 'Awaiting expert assignment')}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedExpertId('');
                        setAssignModalProblem(selectedProblem);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {selectedProblem.assignedExpertName ? t('বিশেষজ্ঞ পরিবর্তন করুন', 'Change Expert') : t('বিশেষজ্ঞ নিয়োগ করুন', 'Assign Expert')}
                    </button>
                  </div>

                  {/* Priority selector */}
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-3">
                    <span className="text-slate-500 text-xs">{t('অগ্রাধিকার পরিবর্তন:', 'Change Priority:')}</span>
                    <div className="flex items-center gap-1">
                      {(['normal', 'medium', 'high'] as ProblemPriority[]).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => handleChangePriority(selectedProblem.id, p)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            selectedProblem.priority === p
                              ? 'bg-purple-700 text-white shadow-xs'
                              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                          }`}
                        >
                          {PRIORITY_LABELS_BN[p]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Solution Note if available */}
                  {selectedProblem.solutionNote && (
                    <div className="pt-2 border-t border-slate-200/60 space-y-1">
                      <span className="text-emerald-800 font-bold text-xs block">
                        {t('প্রদত্ত সমাধান / প্রেসক্রিপশন নোট:', 'Provided Solution Note:')}
                      </span>
                      <p className="text-slate-800 bg-emerald-50/80 p-3 rounded-xl border border-emerald-200 text-xs leading-relaxed">
                        {selectedProblem.solutionNote}
                      </p>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSelectedProblem(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
              >
                {t('বন্ধ করুন', 'Close')}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatusModalProblem(selectedProblem);
                  setTargetStatus(selectedProblem.status === 'resolved' ? 'in-progress' : 'resolved');
                  setSolutionNoteInput(selectedProblem.solutionNote || '');
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>{t('স্ট্যাটাস পরিবর্তন ও সমাধান প্রদান', 'Update Status & Solution')}</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 10. ASSIGN EXPERT MODAL                              */}
      {/* ==================================================== */}
      {assignModalProblem && (
        <div className="fixed inset-0 z-60 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <BadgeCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  {t('কৃষি বিশেষজ্ঞ নিয়োগ করুন', 'Assign Agricultural Expert')}
                </h3>
                <p className="text-xs text-slate-500">
                  {t(`"${assignModalProblem.title}" সমস্যার সমাধানের জন্য যাচাইকৃত বিশেষজ্ঞ নির্বাচন করুন।`, 'Select a verified specialist for this case.')}
                </p>
              </div>
            </div>

            {/* Expert Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">
                {t('যাচাইকৃত বিশেষজ্ঞদের তালিকা:', 'Verified Specialists List:')}
              </label>

              {verifiedExperts.length === 0 ? (
                <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
                  {t('বর্তমানে কোনো যাচাইকৃত বিশেষজ্ঞ সক্রিয় নেই। প্রথমে বিশেষজ্ঞ অনুমোদন করুন।', 'No verified experts available.')}
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {verifiedExperts.map((exp) => (
                    <label
                      key={exp.id}
                      className={`p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                        selectedExpertId === exp.id
                          ? 'bg-blue-50 border-blue-500 shadow-2xs'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="expertSelection"
                          value={exp.id}
                          checked={selectedExpertId === exp.id}
                          onChange={(e) => setSelectedExpertId(e.target.value)}
                          className="text-blue-600 focus:ring-blue-500"
                        />
                        <div>
                          <span className="font-bold text-slate-900 text-xs block">{exp.name}</span>
                          <span className="text-[11px] text-slate-500 block truncate max-w-[200px]">
                            {exp.specialization || exp.qualifications || 'কৃষিবিদ'}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold">
                        {t('যাচাইকৃত', 'Verified')}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  setAssignModalProblem(null);
                  setSelectedExpertId('');
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
              >
                {t('বাতিল', 'Cancel')}
              </button>

              <button
                type="button"
                disabled={isProcessing || !selectedExpertId}
                onClick={handleConfirmAssignExpert}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                {isProcessing ? (
                  <span>{t('নিয়োগ চলছে...', 'Assigning...')}</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{t('নিশ্চিত করুন', 'Confirm Assignment')}</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 11. STATUS CHANGE MODAL                             */}
      {/* ==================================================== */}
      {statusModalProblem && (
        <div className="fixed inset-0 z-60 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  {t('সমস্যার স্ট্যাটাস পরিবর্তন', 'Update Problem Status')}
                </h3>
                <p className="text-xs text-slate-500">
                  {t(`"${statusModalProblem.title}" সমস্যার বর্তমান স্ট্যাটাস পরিবর্তন করুন।`, 'Update case resolution status.')}
                </p>
              </div>
            </div>

            {/* Target Status Selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">
                {t('নতুন স্ট্যাটাস নির্বাচন করুন:', 'Select Target Status:')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['new', 'in-progress', 'resolved'] as ProblemStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setTargetStatus(st)}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold cursor-pointer border transition-all text-center ${
                      targetStatus === st
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {STATUS_LABELS_BN[st]}
                  </button>
                ))}
              </div>
            </div>

            {/* Solution Note Input (Required or Optional) */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">
                {targetStatus === 'resolved' 
                  ? t('সমাধান / প্রেসক্রিপশন নোট (কৃষকের জন্য):', 'Solution / Advice Note:') 
                  : t('অতিরিক্ত পর্যবেক্ষণ নোট (ঐচ্ছিক):', 'Additional Notes (Optional):')}
              </label>
              <textarea
                value={solutionNoteInput}
                onChange={(e) => setSolutionNoteInput(e.target.value)}
                placeholder={t(
                  'যেমন: ছত্রাকনাশক স্প্রে এর পরামর্শ দেওয়া হয়েছে...',
                  'e.g. Advised fungicide spray and soil nutrition management...'
                )}
                rows={3}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 resize-none bg-slate-50"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  setStatusModalProblem(null);
                  setSolutionNoteInput('');
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
              >
                {t('বাতিল', 'Cancel')}
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleConfirmStatusChange}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm cursor-pointer transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                {isProcessing ? (
                  <span>{t('আপডেট হচ্ছে...', 'Updating...')}</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{t('স্ট্যাটাস আপডেট করুন', 'Update Status')}</span>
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

