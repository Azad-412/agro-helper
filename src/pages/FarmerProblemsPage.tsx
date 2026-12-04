import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { problemsApi, usersApi } from '../services/api';
import { CropProblem, ProblemCategory, ProblemPriority } from '../types/problem';
import {
  Bug,
  Plus,
  RefreshCw,
  Search,
  Filter,
  Eye,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  Activity,
  FileText,
  ShieldCheck,
  ChevronRight,
  X,
  Upload,
  Image as ImageIcon,
  Trash2,
  Layers,
  Sparkles,
  Award,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  ExternalLink,
  User,
  Building
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';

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
    const hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const ampmBn = hours >= 12 ? 'অপরাহ্ন' : 'পূর্বাহ্ন';
    const displayHour = hours % 12 || 12;
    return `${day} ${month} ${year}, ${ampmBn} ${toBnDigits(displayHour)}:${toBnDigits(minutes)}`;
  } catch {
    return isoString;
  }
};

const formatShortDate = (isoString?: string): string => {
  if (!isoString) return 'অনির্দিষ্ট';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const monthsBn = [
      'জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'
    ];
    return `${toBnDigits(d.getDate())} ${monthsBn[d.getMonth()]} ${toBnDigits(d.getFullYear())}`;
  } catch {
    return isoString;
  }
};

export const FarmerProblemsPage: React.FC = () => {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // State
  const [problems, setProblems] = useState<CropProblem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [registeredCrops, setRegisteredCrops] = useState<string[]>([]);

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('all');
  const [selectedDateRange, setSelectedDateRange] = useState<string>('all');

  // Modals state
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState<any | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [selectedImagePreview, setSelectedImagePreview] = useState<string | null>(null);

  // New Problem Form state
  const [newCropName, setNewCropName] = useState('');
  const [customCropName, setCustomCropName] = useState('');
  const [newCategory, setNewCategory] = useState<ProblemCategory>('pest-disease');
  const [newPriority, setNewPriority] = useState<ProblemPriority>('normal');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Parse initial filter from URL query
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const statusParam = params.get('status');
    if (statusParam) {
      if (['new', 'in-progress', 'in_progress', 'resolved', 'pending', 'answered'].includes(statusParam)) {
        setSelectedStatusTab(statusParam === 'in_progress' ? 'in-progress' : statusParam);
      }
    }
  }, [location.search]);

  // Load Farmer's Problems
  const loadFarmerProblems = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Backend automatically isolates data for req.user.role === 'farmer'
      const data = await problemsApi.getProblems();
      const list = Array.isArray(data) ? data : (data as any)?.problems || [];
      setProblems(list);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'সমস্যা লোড করতে ব্যর্থ হয়েছে';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Load Farmer's registered crops
  useEffect(() => {
    loadFarmerProblems();

    // Load profile crops
    if (user?.mainCrops && Array.isArray(user.mainCrops)) {
      setRegisteredCrops(user.mainCrops);
      if (user.mainCrops.length > 0) {
        setNewCropName(user.mainCrops[0]);
      }
    } else {
      usersApi.getUserById(user?.id || '').then((res: any) => {
        const u = res?.user || res;
        if (u?.mainCrops && Array.isArray(u.mainCrops)) {
          setRegisteredCrops(u.mainCrops);
          if (u.mainCrops.length > 0) setNewCropName(u.mainCrops[0]);
        }
      }).catch(() => {});
    }
  }, [user]);

  // Compute Statistics Cards (Real authenticated data)
  const stats = useMemo(() => {
    const total = problems.length;
    const newOrPending = problems.filter(p => p.status === 'new' || !p.assignedExpertId).length;
    const inProgress = problems.filter(p => p.status === 'in-progress' || (p as any).status === 'in_progress').length;
    const resolved = problems.filter(p => p.status === 'resolved' || (p as any).prescriptionCount > 0 || (p as any).prescription).length;
    const answered = problems.filter(p => (p as any).prescriptionCount > 0 || (p as any).prescription || p.solutionNote).length;

    return { total, newOrPending, inProgress, resolved, answered };
  }, [problems]);

  // Tab definitions with counts
  const tabs = useMemo(() => [
    {
      id: 'all',
      labelBn: 'সকল সমস্যা',
      labelEn: 'All Problems',
      count: stats.total
    },
    {
      id: 'new',
      labelBn: 'নতুন সমস্যা',
      labelEn: 'New Cases',
      count: problems.filter(p => p.status === 'new').length
    },
    {
      id: 'pending',
      labelBn: 'অপেক্ষমাণ',
      labelEn: 'Pending Review',
      count: stats.newOrPending
    },
    {
      id: 'in-progress',
      labelBn: 'পর্যালোচনাধীন',
      labelEn: 'Under Review',
      count: stats.inProgress
    },
    {
      id: 'answered',
      labelBn: 'বিশেষজ্ঞের উত্তর',
      labelEn: 'Answered Cases',
      count: stats.answered
    },
    {
      id: 'resolved',
      labelBn: 'সমাধানকৃত',
      labelEn: 'Resolved',
      count: stats.resolved
    }
  ], [stats, problems]);

  // Filter problems by search query, tab, category, urgency, and date range
  const filteredProblems = useMemo(() => {
    return problems.filter((problem) => {
      // 1. Status Tab Filter
      if (selectedStatusTab !== 'all') {
        if (selectedStatusTab === 'new' && problem.status !== 'new') return false;
        if (selectedStatusTab === 'pending' && !(problem.status === 'new' || !problem.assignedExpertId)) return false;
        if (selectedStatusTab === 'in-progress' && !(problem.status === 'in-progress' || (problem as any).status === 'in_progress')) return false;
        if (selectedStatusTab === 'answered' && !((problem as any).prescriptionCount > 0 || (problem as any).prescription || problem.solutionNote)) return false;
        if (selectedStatusTab === 'resolved' && problem.status !== 'resolved') return false;
      }

      // 2. Category Filter
      if (selectedCategory !== 'all' && problem.category !== selectedCategory) {
        return false;
      }

      // 3. Urgency Filter
      if (selectedUrgency !== 'all' && problem.priority !== selectedUrgency) {
        return false;
      }

      // 4. Date Range Filter
      if (selectedDateRange !== 'all') {
        const submittedTime = new Date(problem.submittedAt).getTime();
        const now = Date.now();
        const oneDay = 24 * 60 * 60 * 1000;
        if (selectedDateRange === 'today' && now - submittedTime > oneDay) return false;
        if (selectedDateRange === 'week' && now - submittedTime > 7 * oneDay) return false;
        if (selectedDateRange === 'month' && now - submittedTime > 30 * oneDay) return false;
        if (selectedDateRange === 'three_months' && now - submittedTime > 90 * oneDay) return false;
      }

      // 5. Search Filter (Title, Crop name, Problem ID, Description)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesTitle = problem.title?.toLowerCase().includes(query);
        const matchesCrop = problem.cropName?.toLowerCase().includes(query);
        const matchesId = problem.id?.toLowerCase().includes(query);
        const matchesDesc = problem.description?.toLowerCase().includes(query);
        const matchesExpert = (problem as any).assignedExpertName?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesCrop && !matchesId && !matchesDesc && !matchesExpert) {
          return false;
        }
      }

      return true;
    });
  }, [problems, selectedStatusTab, selectedCategory, selectedUrgency, selectedDateRange, searchQuery]);

  // Check if any filter is active
  const hasActiveFilters = searchQuery.trim() !== '' ||
    selectedStatusTab !== 'all' ||
    selectedCategory !== 'all' ||
    selectedUrgency !== 'all' ||
    selectedDateRange !== 'all';

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedStatusTab('all');
    setSelectedCategory('all');
    setSelectedUrgency('all');
    setSelectedDateRange('all');
  };

  // Open Problem Details & Tracking View
  const handleOpenDetails = async (problem: CropProblem) => {
    if ((problem as any).isDiagnosisCase || (problem.id && problem.id.includes('-') && !problem.id.startsWith('prob-'))) {
      navigate(`/dashboard/farmer/diagnosis/${problem.id}/tracking`);
      return;
    }
    setSelectedProblem(problem);
    setIsDetailLoading(true);
    try {
      const fullDetails = await problemsApi.getProblemById(problem.id);
      if (fullDetails) {
        setSelectedProblem(fullDetails);
      }
    } catch {
      // Keep existing record
    } finally {
      setIsDetailLoading(false);
    }
  };

  // File Upload Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showToast(t('শুধুমাত্র JPG, PNG বা WebP ফরম্যাটের ছবি গ্রহণযোগ্য', 'Only JPG, PNG or WebP images allowed'), 'error');
      return;
    }

    // Validate size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      showToast(t('ছবির আকার সর্বোচ্চ ১০ মেগাবাইট হতে পারবে', 'Image size cannot exceed 10MB'), 'error');
      return;
    }

    setUploadedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setFilePreviewUrl(objectUrl);
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
      setFilePreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Submit New Problem
  const handleCreateProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalCrop = newCropName === 'custom' ? customCropName.trim() : newCropName;

    if (!finalCrop) {
      showToast(t('অনুগ্রহ করে ফসলের নাম লিখুন বা নির্বাচন করুন', 'Please enter or select crop name'), 'error');
      return;
    }
    if (!newTitle.trim()) {
      showToast(t('সমস্যার সংক্ষিপ্ত শিরোনাম আবশ্যক', 'Problem title is required'), 'error');
      return;
    }
    if (!newDescription.trim()) {
      showToast(t('সমস্যার লক্ষণ ও বিবরণ লিখুন', 'Symptoms and description required'), 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      let finalImageUrl: string | undefined = newImageUrl.trim() || undefined;

      // If an actual image file was chosen, upload it to the backend first
      if (uploadedFile) {
        try {
          const uploadRes = await problemsApi.uploadProblemImage(uploadedFile);
          if (uploadRes?.data?.imageUrl) {
            finalImageUrl = uploadRes.data.imageUrl;
          }
        } catch (uploadErr: any) {
          showToast(uploadErr?.message || 'ছবি আপলোড করতে ব্যর্থ হয়েছে, টেক্সট বিবরণ জমা হচ্ছে', 'info');
        }
      }

      await problemsApi.createProblem({
        cropName: finalCrop,
        title: newTitle.trim(),
        description: newDescription.trim(),
        category: newCategory,
        priority: newPriority,
        imageUrl: finalImageUrl
      });

      showToast(t('কৃষি সমস্যা সফলভাবে দাখিল হয়েছে! বিশেষজ্ঞরা দ্রুত পর্যালোচনা করবেন।', 'Problem successfully submitted! Experts will review soon.'), 'success');
      setIsSubmitModalOpen(false);
      setNewTitle('');
      setNewDescription('');
      setNewImageUrl('');
      handleRemoveFile();
      loadFarmerProblems();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'দাখিল সম্পন্ন করা যায়নি';
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper labels & icons
  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'pest-disease':
      case 'disease':
      case 'pest':
      case 'রোগ ও বালাই':
        return { label: t('রোগ ও বালাই', 'Pest & Disease'), bg: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800' };
      case 'fertilizer-soil':
      case 'সার ও মাটি':
        return { label: t('সার ও পুষ্টি', 'Fertilizer & Soil'), bg: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' };
      case 'irrigation':
      case 'সেচ':
        return { label: t('সেচ ও নিষ্কাশন', 'Irrigation'), bg: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800' };
      case 'weather':
      case 'আবহাওয়া':
        return { label: t('আবহাওয়া ও ক্ষতি', 'Weather Hazard'), bg: 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800' };
      default:
        return { label: t('সাধারণ কৃষি পরামর্শ', 'General Advisory'), bg: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' };
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return { label: t('উচ্চ জরুরিতা', 'High Priority'), bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-200 dark:border-rose-800' };
      case 'medium':
        return { label: t('মাঝারি', 'Medium'), bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-200 dark:border-amber-800' };
      default:
        return { label: t('সাধারণ', 'Normal'), bg: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700' };
    }
  };

  const getStatusBadge = (problem: CropProblem) => {
    const isResolved = problem.status === 'resolved' || (problem as any).prescriptionCount > 0;
    const isInProgress = problem.status === 'in-progress' || (problem as any).status === 'in_progress' || Boolean(problem.assignedExpertId && !isResolved);

    if (isResolved) {
      return {
        label: t('সমাধানকৃত ও প্রেসক্রিপশন', 'Resolved / Rx'),
        icon: ShieldCheck,
        bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
      };
    }
    if (isInProgress) {
      return {
        label: t('পর্যালোচনাধীন', 'In Review'),
        icon: Activity,
        bg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-300 dark:border-blue-800'
      };
    }
    return {
      label: t('নতুন / অপেক্ষমাণ', 'New / Pending'),
      icon: Clock,
      bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
    };
  };

  return (
    <>
      <div className="space-y-6 sm:space-y-8 pb-10">

        {/* =================================================================== */}
        {/* 1. PAGE HEADER                                                      */}
        {/* =================================================================== */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
                {t('কৃষক পোর্টাল • ফসল স্বাস্থ্য সেবা', 'Farmer Portal • Crop Care Module')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t('আমার ফসলের সমস্যা', 'My Crop Problems')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
              {t('আপনার জমা দেওয়া কৃষি সমস্যাগুলো পরিচালনা করুন এবং বিশেষজ্ঞের পরামর্শ অনুসরণ করুন।', 'Manage your submitted agricultural problems and track digital prescriptions from certified experts.')}
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadFarmerProblems}
              disabled={isLoading}
              className="text-xs border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
              title={t('তাজা করুন', 'Refresh')}
            >
              <RefreshCw className={`w-4 h-4 text-slate-600 dark:text-slate-300 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline ml-1.5">{t('রিফ্রেশ', 'Refresh')}</span>
            </Button>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => navigate('/dashboard/farmer/diagnosis/new')}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-700/20 text-xs px-4 py-2 rounded-xl flex items-center gap-2 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{t('নতুন সমস্যা জানান', 'Report New Problem')}</span>
            </Button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 2. FOUR PREMIUM STATISTICS CARDS                                    */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Card 1: Total Problems */}
          <button
            type="button"
            onClick={() => setSelectedStatusTab('all')}
            className={`p-5 rounded-2xl border text-left transition-all duration-200 cursor-pointer shadow-xs ${
              selectedStatusTab === 'all'
                ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold">
                <Bug className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {t('সকল রেকর্ড', 'All Cases')}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('মোট দাখিলকৃত সমস্যা', 'Total Problems')}
            </p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {toBnDigits(stats.total)} <span className="text-xs font-normal text-slate-500">টি</span>
            </h3>
            <p className="text-[11px] text-emerald-800 dark:text-emerald-400 mt-2 flex items-center gap-1 font-medium">
              <span>{t('ফিল্টার সক্রিয় করতে ক্লিক করুন', 'Click to filter all')}</span>
              <ChevronRight className="w-3 h-3" />
            </p>
          </button>

          {/* Card 2: New / Pending */}
          <button
            type="button"
            onClick={() => setSelectedStatusTab('pending')}
            className={`p-5 rounded-2xl border text-left transition-all duration-200 cursor-pointer shadow-xs ${
              selectedStatusTab === 'pending'
                ? 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-500 shadow-md ring-2 ring-amber-500/20'
                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-600 hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                {t('অপেক্ষমাণ', 'Waiting')}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('নতুন / অপেক্ষমাণ সমস্যা', 'New / Pending Review')}
            </p>
            <h3 className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
              {toBnDigits(stats.newOrPending)} <span className="text-xs font-normal text-slate-500">টি</span>
            </h3>
            <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-2 flex items-center gap-1 font-medium">
              <span>{t('পর্যালোচনার অপেক্ষায় আছে', 'Awaiting assignment')}</span>
              <ChevronRight className="w-3 h-3" />
            </p>
          </button>

          {/* Card 3: In Progress */}
          <button
            type="button"
            onClick={() => setSelectedStatusTab('in-progress')}
            className={`p-5 rounded-2xl border text-left transition-all duration-200 cursor-pointer shadow-xs ${
              selectedStatusTab === 'in-progress'
                ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-500 shadow-md ring-2 ring-blue-500/20'
                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 flex items-center justify-center font-bold">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
                {t('চলমান', 'Active')}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('পর্যালোচনাধীন সমস্যা', 'Under Expert Review')}
            </p>
            <h3 className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">
              {toBnDigits(stats.inProgress)} <span className="text-xs font-normal text-slate-500">টি</span>
            </h3>
            <p className="text-[11px] text-blue-700 dark:text-blue-400 mt-2 flex items-center gap-1 font-medium">
              <span>{t('বিশেষজ্ঞ পর্যবেক্ষণ করছেন', 'Currently being analyzed')}</span>
              <ChevronRight className="w-3 h-3" />
            </p>
          </button>

          {/* Card 4: Resolved */}
          <button
            type="button"
            onClick={() => setSelectedStatusTab('resolved')}
            className={`p-5 rounded-2xl border text-left transition-all duration-200 cursor-pointer shadow-xs ${
              selectedStatusTab === 'resolved'
                ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                {t('প্রেসক্রিপশন প্রাপ্ত', 'Rx Issued')}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('সমাধানকৃত সমস্যা', 'Resolved Cases')}
            </p>
            <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {toBnDigits(stats.resolved)} <span className="text-xs font-normal text-slate-500">টি</span>
            </h3>
            <p className="text-[11px] text-emerald-800 dark:text-emerald-400 mt-2 flex items-center gap-1 font-medium">
              <span>{t('ডিজিটাল প্রেসক্রিপশন প্রস্তুত', 'Prescriptions available')}</span>
              <ChevronRight className="w-3 h-3" />
            </p>
          </button>
        </div>

        {/* =================================================================== */}
        {/* 3. STATUS TABS                                                      */}
        {/* =================================================================== */}
        <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 min-w-max pb-2">
            {tabs.map((tab) => {
              const isActive = selectedStatusTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedStatusTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{language === 'bn' ? tab.labelBn : tab.labelEn}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}>
                    {toBnDigits(tab.count)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* =================================================================== */}
        {/* 4. SEARCH AND ADVANCED FILTER TOOLBAR                               */}
        {/* =================================================================== */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3.5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('শিরোনাম, ফসল, সমস্যা আইডি বা লক্ষণ দিয়ে খুঁজুন...', 'Search by title, crop, problem ID, description...')}
                className="w-full pl-9 pr-9 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div className="md:col-span-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                <option value="all">{t('সকল ক্যাটাগরি (All Categories)', 'All Categories')}</option>
                <option value="pest-disease">{t('রোগ ও বালাই (Pest & Disease)', 'Pest & Disease')}</option>
                <option value="fertilizer-soil">{t('সার ও পুষ্টি ঘাটতি (Fertilizer)', 'Fertilizer & Soil')}</option>
                <option value="irrigation">{t('সেচ ও নিষ্কাশন (Irrigation)', 'Irrigation')}</option>
                <option value="weather">{t('আবহাওয়া সংক্রান্ত (Weather)', 'Weather')}</option>
                <option value="crop-selection">{t('ফসল নির্বাচন ও জাত (Crop Selection)', 'Crop Selection')}</option>
                <option value="other">{t('অন্যান্য সমস্যা (Other)', 'Other')}</option>
              </select>
            </div>

            {/* Urgency Filter */}
            <div className="md:col-span-2">
              <select
                value={selectedUrgency}
                onChange={(e) => setSelectedUrgency(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                <option value="all">{t('সকল জরুরিতা', 'All Urgency')}</option>
                <option value="high">{t('উচ্চ / অতি জরুরি', 'High Priority')}</option>
                <option value="medium">{t('মাঝারি', 'Medium')}</option>
                <option value="normal">{t('সাধারণ', 'Normal')}</option>
              </select>
            </div>

            {/* Date Range Filter */}
            <div className="md:col-span-2">
              <select
                value={selectedDateRange}
                onChange={(e) => setSelectedDateRange(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                <option value="all">{t('সকল সময় (All Time)', 'All Time')}</option>
                <option value="today">{t('আজকে দাখিলকৃত', 'Today')}</option>
                <option value="week">{t('এই সপ্তাহ (৭ দিন)', 'This Week')}</option>
                <option value="month">{t('এই মাস (৩০ দিন)', 'This Month')}</option>
                <option value="three_months">{t('বিগত ৩ মাস', 'Past 3 Months')}</option>
              </select>
            </div>
          </div>

          {/* Results summary & Clear Filter Action */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
            <div className="text-slate-500 dark:text-slate-400">
              {t('প্রদর্শন:', 'Showing:')}{' '}
              <span className="font-bold text-slate-900 dark:text-white">
                {toBnDigits(filteredProblems.length)}
              </span>{' '}
              {t('টি সমস্যা পাওয়া গেছে', 'problems matched')}
              {hasActiveFilters && (
                <span className="ml-1 text-emerald-800 dark:text-emerald-400 font-medium">
                  ({t('ফিল্টার কার্যকর', 'Filtered')})
                </span>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>{t('ফিল্টার মুছুন', 'Clear Filters')}</span>
              </button>
            )}
          </div>
        </div>

        {/* =================================================================== */}
        {/* 5. PROBLEM LIST (TABLE & RESPONSIVE CARDS)                          */}
        {/* =================================================================== */}
        {isLoading ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
            <Activity className="w-9 h-9 animate-spin text-emerald-600 mx-auto" />
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {t('আপনার ফসলের সমস্যাগুলো লোড হচ্ছে...', 'Loading your agricultural problem records...')}
            </p>
          </div>
        ) : error ? (
          <div className="p-8 text-center bg-rose-50 dark:bg-rose-950/30 rounded-2xl border border-rose-200 dark:border-rose-900 space-y-3">
            <AlertTriangle className="w-8 h-8 text-rose-600 mx-auto" />
            <p className="text-sm font-bold text-rose-800 dark:text-rose-300">{error}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadFarmerProblems}
              className="text-xs border-rose-300 text-rose-700"
            >
              {t('পুনরায় চেষ্টা করুন', 'Retry')}
            </Button>
          </div>
        ) : filteredProblems.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center mx-auto">
              <Bug className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {hasActiveFilters
                  ? t('কোনো সমস্যা খুঁজে পাওয়া যায়নি', 'No problems match the selected filters')
                  : t('এখনো কোনো ফসলের সমস্যা দাখিল করেননি', 'You have not submitted any crop problems yet')}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {hasActiveFilters
                  ? t('অনুগ্রহ করে ফিল্টার পরিবর্তন করুন বা সার্চ শব্দ বদলে চেষ্টা করুন।', 'Try resetting filters or changing your search terms.')
                  : t('ফসলের যেকোনো রোগ, পোকা আক্রমণ বা পুষ্টি ঘাটতিতে বিশেষজ্ঞের সঠিক পরামর্শ পেতে নতুন সমস্যা দাখিল করুন।', 'Submit a new problem to receive accurate diagnosis and digital prescriptions from certified agricultural experts.')}
              </p>
            </div>

            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearAllFilters}
                className="text-xs"
              >
                {t('সকল ফিল্টার রিসেট করুন', 'Reset All Filters')}
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => navigate('/dashboard/farmer/diagnosis/new')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                {t('প্রথম সমস্যা জানান', 'Submit First Problem')}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4">{t('সমস্যা ও ফসল', 'Problem & Crop')}</th>
                      <th className="py-3 px-4">{t('ক্যাটাগরি', 'Category')}</th>
                      <th className="py-3 px-4">{t('দাখিলের তারিখ', 'Date Submitted')}</th>
                      <th className="py-3 px-4">{t('জরুরিতা', 'Urgency')}</th>
                      <th className="py-3 px-4">{t('বর্তমান অবস্থা', 'Status')}</th>
                      <th className="py-3 px-4">{t('দায়িত্বপ্রাপ্ত বিশেষজ্ঞ', 'Assigned Expert')}</th>
                      <th className="py-3 px-4">{t('প্রেসক্রিপশন / পরামর্শ', 'Prescription')}</th>
                      <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                    {filteredProblems.map((problem) => {
                      const categoryBadge = getCategoryBadge(problem.category);
                      const priorityBadge = getPriorityBadge(problem.priority);
                      const statusBadge = getStatusBadge(problem);
                      const StatusIcon = statusBadge.icon;
                      const hasPrescription = (problem as any).prescriptionCount > 0 || (problem as any).prescription || problem.solutionNote;

                      return (
                        <tr
                          key={problem.id}
                          className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          {/* 1. Problem & Crop */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-start gap-2.5">
                              {problem.imageUrl ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedImagePreview(problem.imageUrl || null)}
                                  className="w-10 h-10 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 hover:opacity-85 transition-opacity"
                                  title={t('ছবি বড় করে দেখুন', 'Preview image')}
                                >
                                  <img
                                    src={problem.imageUrl}
                                    alt={problem.cropName}
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              ) : (
                                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold shrink-0">
                                  🌾
                                </div>
                              )}
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-emerald-800 dark:text-emerald-400 text-[11px] px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950/80">
                                    {problem.cropName}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-mono">
                                    #{problem.id}
                                  </span>
                                </div>
                                <h4 className="font-bold text-slate-900 dark:text-white line-clamp-1 max-w-xs hover:text-emerald-600 transition-colors">
                                  {problem.title}
                                </h4>
                                <p className="text-[11px] text-slate-500 line-clamp-1 max-w-xs">
                                  {problem.description}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* 2. Category */}
                          <td className="py-3.5 px-4">
                            <span className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-full border ${categoryBadge.bg}`}>
                              {categoryBadge.label}
                            </span>
                          </td>

                          {/* 3. Date Submitted */}
                          <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                            {formatShortDate(problem.submittedAt)}
                          </td>

                          {/* 4. Urgency */}
                          <td className="py-3.5 px-4">
                            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md ${priorityBadge.bg}`}>
                              {priorityBadge.label}
                            </span>
                          </td>

                          {/* 5. Status */}
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${statusBadge.bg}`}>
                              <StatusIcon className="w-3.5 h-3.5" />
                              <span>{statusBadge.label}</span>
                            </span>
                          </td>

                          {/* 6. Assigned Expert */}
                          <td className="py-3.5 px-4">
                            {(problem as any).assignedExpertName ? (
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1 font-bold text-slate-900 dark:text-white text-[11px]">
                                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>{(problem as any).assignedExpertName}</span>
                                </div>
                                {(problem as any).assignedExpertSpecialization && (
                                  <p className="text-[10px] text-slate-400 line-clamp-1">
                                    {(problem as any).assignedExpertSpecialization}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">
                                {t('নিযুক্তির অপেক্ষায়', 'Pending Assignment')}
                              </span>
                            )}
                          </td>

                          {/* 7. Prescription */}
                          <td className="py-3.5 px-4">
                            {hasPrescription ? (
                              <div className="space-y-0.5">
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-600 text-white">
                                  <FileText className="w-3 h-3" />
                                  {t('প্রেসক্রিপশন তৈরি', 'Rx Available')}
                                </span>
                                {(problem as any).latestDiagnosis && (
                                  <p className="text-[10px] text-emerald-800 dark:text-emerald-400 font-semibold line-clamp-1 max-w-[140px]">
                                    {(problem as any).latestDiagnosis}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400">
                                {t('অপেক্ষমাণ', 'Pending')}
                              </span>
                            )}
                          </td>

                          {/* 8. Action */}
                          <td className="py-3.5 px-4 text-right">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenDetails(problem)}
                              className="text-xs border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 font-bold px-3 py-1 rounded-xl"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1" />
                              <span>{t('বিস্তারিত', 'View')}</span>
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile / Tablet Cards View */}
            <div className="lg:hidden space-y-3.5">
              {filteredProblems.map((problem) => {
                const categoryBadge = getCategoryBadge(problem.category);
                const priorityBadge = getPriorityBadge(problem.priority);
                const statusBadge = getStatusBadge(problem);
                const StatusIcon = statusBadge.icon;
                const hasPrescription = (problem as any).prescriptionCount > 0 || (problem as any).prescription || problem.solutionNote;

                return (
                  <div
                    key={problem.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70">
                          🌾 {problem.cropName}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          #{problem.id}
                        </span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadge.bg} flex items-center gap-1`}>
                        <StatusIcon className="w-3 h-3" />
                        <span>{statusBadge.label}</span>
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                        {problem.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                        {problem.description}
                      </p>
                    </div>

                    {problem.imageUrl && (
                      <div className="relative rounded-xl overflow-hidden max-h-36 border border-slate-200 dark:border-slate-800">
                        <img
                          src={problem.imageUrl}
                          alt={problem.cropName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${categoryBadge.bg}`}>
                        {categoryBadge.label}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${priorityBadge.bg}`}>
                        {priorityBadge.label}
                      </span>
                      <span className="text-slate-400 font-mono ml-auto">
                        {formatShortDate(problem.submittedAt)}
                      </span>
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <div>
                        {(problem as any).assignedExpertName ? (
                          <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                            <Award className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{(problem as any).assignedExpertName}</span>
                          </p>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic">
                            {t('বিশেষজ্ঞ নিয়োগ প্রক্রিয়াধীন', 'Awaiting expert')}
                          </p>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => handleOpenDetails(problem)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{t('বিস্তারিত ও প্রেসক্রিপশন', 'View Details')}</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: NEW PROBLEM SUBMISSION (WITH REAL FILE UPLOAD)               */}
      {/* ===================================================================== */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title={t('নতুন ফসলের সমস্যা জানান', 'Submit New Crop Problem')}
        maxWidth="lg"
      >
        <form onSubmit={handleCreateProblem} className="space-y-4">
          {/* 1. Crop Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              {t('আক্রান্ত ফসল নির্বাচন করুন *', 'Select Affected Crop *')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={newCropName}
                onChange={(e) => setNewCropName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                required
              >
                {registeredCrops.map((c) => (
                  <option key={c} value={c}>🌾 {c} ({t('আপনার খামার', 'My Farm')})</option>
                ))}
                <option value="ধান">ধান (Rice)</option>
                <option value="গম">গম (Wheat)</option>
                <option value="ভুট্টা">ভুট্টা (Maize)</option>
                <option value="আলু">আলু (Potato)</option>
                <option value="টমেটো">টমেটো (Tomato)</option>
                <option value="বেগুন">বেগুন (Brinjal)</option>
                <option value="মরিচ">মরিচ (Chili)</option>
                <option value="সরিষা">সরিষা (Mustard)</option>
                <option value="পাট">পাট (Jute)</option>
                <option value="আম">আম (Mango)</option>
                <option value="কলা">কলা (Banana)</option>
                <option value="custom">{t('+ অন্য ফসল লিখুন...', '+ Enter other crop...')}</option>
              </select>

              {newCropName === 'custom' && (
                <input
                  type="text"
                  value={customCropName}
                  onChange={(e) => setCustomCropName(e.target.value)}
                  placeholder={t('ফসলের নাম লিখুন...', 'Enter crop name...')}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  required
                />
              )}
            </div>
          </div>

          {/* 2. Category & Urgency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                {t('সমস্যার ধরন / ক্যাটাগরি *', 'Problem Category *')}
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as ProblemCategory)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                <option value="pest-disease">{t('রোগ ও বালাই আক্রমণ', 'Pest & Disease')}</option>
                <option value="fertilizer-soil">{t('সার ও পুষ্টি ঘাটতি', 'Fertilizer & Soil')}</option>
                <option value="irrigation">{t('সেচ ও পানি নিষ্কাশন', 'Irrigation')}</option>
                <option value="weather">{t('আবহাওয়া ও প্রাকৃতিক দুর্যোগ', 'Weather')}</option>
                <option value="crop-selection">{t('ফসল নির্বাচন ও বীজ', 'Crop Selection')}</option>
                <option value="other">{t('অন্যান্য সমস্যা', 'Other')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                {t('জরুরিতা / অগ্রাধিকার', 'Urgency / Priority')}
              </label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as ProblemPriority)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                <option value="normal">{t('সাধারণ (Normal)', 'Normal')}</option>
                <option value="medium">{t('মাঝারি (Medium)', 'Medium')}</option>
                <option value="high">{t('উচ্চ / অতি জরুরি (High)', 'High Priority')}</option>
              </select>
            </div>
          </div>

          {/* 3. Title */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              {t('সমস্যার সংক্ষিপ্ত শিরোনাম *', 'Problem Title *')}
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={t('যেমন: ধানের পাতায় বাদামি দাগ ও ডগা শুকিয়ে যাওয়া', 'e.g., Brown leaf spots and drying tips on rice')}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              required
            />
          </div>

          {/* 4. Description */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              {t('সমস্যার বিস্তারিত লক্ষণ ও বিবরণ *', 'Detailed Symptoms & Description *')}
            </label>
            <textarea
              rows={3}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder={t('কবে থেকে সমস্যা শুরু হয়েছে, আক্রান্ত অংশের লক্ষণ এবং জমিতে কি প্রয়োগ করেছিলেন বিস্তারিত লিখুন...', 'Describe when symptoms started, affected parts, and recent sprays...')}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              required
            />
          </div>

          {/* 5. Real Crop Photo Upload */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              {t('আক্রান্ত ফসলের ছবি আপলোড করুন (ঐচ্ছিক)', 'Upload Crop Photo (Optional)')}
            </label>

            {filePreviewUrl ? (
              <div className="relative rounded-xl overflow-hidden border-2 border-emerald-500 bg-slate-50 dark:bg-slate-950 p-2">
                <div className="flex items-center gap-3">
                  <img
                    src={filePreviewUrl}
                    alt="Preview"
                    className="w-20 h-20 object-cover rounded-lg border border-slate-200"
                  />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                      {uploadedFile?.name}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {uploadedFile ? `${(uploadedFile.size / 1024 / 1024).toFixed(2)} MB` : ''}
                    </p>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1 font-bold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t('ছবি সরান', 'Remove Photo')}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-2xl p-4 text-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-950/40"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  className="hidden"
                />
                <Upload className="w-6 h-6 text-emerald-600 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t('ছবি আপলোড করতে ক্লিক করুন', 'Click to browse crop image')}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {t('সর্বোচ্চ ১০ মেগাবাইট (JPG, PNG, WebP)', 'Max 10MB (JPG, PNG, WebP)')}
                </p>
              </div>
            )}
          </div>

          {/* Fallback Image URL input */}
          <div>
            <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              {t('অথবা সরাসরি ছবির ওয়েব লিংক প্রদান করুন (ঐচ্ছিক)', 'Or provide direct image URL (Optional)')}
            </label>
            <input
              type="url"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="https://example.com/crop-photo.jpg"
              className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-slate-700 dark:text-slate-300"
            />
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsSubmitModalOpen(false)}
            >
              {t('বাতিল', 'Cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-1.5">
                  <Activity className="w-4 h-4 animate-spin" />
                  {t('দাখিল হচ্ছে...', 'Submitting...')}
                </span>
              ) : (
                t('সমস্যা দাখিল করুন', 'Submit Problem')
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ===================================================================== */}
      {/* MODAL 2: COMPREHENSIVE PROBLEM DETAILS & DIGITAL PRESCRIPTION         */}
      {/* ===================================================================== */}
      {selectedProblem && (
        <Modal
          isOpen={Boolean(selectedProblem)}
          onClose={() => setSelectedProblem(null)}
          title={`${t('সমস্যার সম্পূর্ণ বিবরণ ও প্রেসক্রিপশন', 'Crop Case Details & Digital Prescription')} • #${selectedProblem.id}`}
          maxWidth="2xl"
        >
          {isDetailLoading ? (
            <div className="p-8 text-center text-slate-400">
              <Activity className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-600" />
              <p className="text-xs">{t('বিস্তারিত তথ্য লোড হচ্ছে...', 'Loading case details...')}</p>
            </div>
          ) : (
            <div className="space-y-5 max-h-[75vh] overflow-y-auto pr-1">

              {/* SECTION A: BASIC INFORMATION */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-600 text-white flex items-center gap-1">
                      🌾 {selectedProblem.cropName}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">
                      #{selectedProblem.id}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {formatBanglaDate(selectedProblem.submittedAt)}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {selectedProblem.title}
                  </h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-800 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">{t('ক্যাটাগরি', 'Category')}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {getCategoryBadge(selectedProblem.category).label}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">{t('অগ্রাধিকার', 'Priority')}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {getPriorityBadge(selectedProblem.priority).label}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">{t('অবস্থা', 'Status')}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {getStatusBadge(selectedProblem).label}
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION B: PROBLEM DESCRIPTION & PHOTO */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span>{t('কৃষকের মাঠের বিবরণ ও লক্ষণাদি', 'Farmer Symptoms & Field Description')}</span>
                </h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {selectedProblem.description}
                </p>

                {selectedProblem.imageUrl && (
                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-slate-500 block mb-1.5">{t('সংযুক্ত আক্রান্ত ফসলের ছবি:', 'Attached Crop Photo:')}</span>
                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 max-h-60 bg-slate-100">
                      <img
                        src={selectedProblem.imageUrl}
                        alt={selectedProblem.cropName}
                        className="w-full h-full object-contain cursor-pointer hover:opacity-95"
                        onClick={() => setSelectedImagePreview(selectedProblem.imageUrl)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION C: EXPERT ASSIGNMENT */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-600" />
                  <span>{t('নিযুক্ত কৃষি বিশেষজ্ঞের তথ্য', 'Assigned Agricultural Expert')}</span>
                </h4>

                {selectedProblem.assignedExpertName ? (
                  <div className="flex items-center gap-3 pt-1">
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                        <span>{selectedProblem.assignedExpertName}</span>
                        <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                          {t('যাচাইকৃত বিশেষজ্ঞ', 'Certified Expert')}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {selectedProblem.assignedExpertSpecialization || t('কৃষি প্রযুক্তি ও ফসল সুরক্ষা বিশেষজ্ঞ', 'Crop Protection Specialist')}
                        {selectedProblem.assignedExpertOrganization ? ` • ${selectedProblem.assignedExpertOrganization}` : ''}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>{t('এখনো কোনো বিশেষজ্ঞকে দায়িত্ব দেওয়া হয়নি। সিস্টেম দ্রুত একজন প্রত্যয়িত কৃষি বিশেষজ্ঞকে দায়িত্ব প্রদান করবে।', 'A certified expert will be assigned shortly by the system.')}</span>
                  </div>
                )}
              </div>

              {/* SECTION D: CHRONOLOGICAL TIMELINE */}
              {selectedProblem.timeline && selectedProblem.timeline.length > 0 && (
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-600" />
                    <span>{t('সমস্যার অগ্রগতি ও টাইমলাইন', 'Case Progress Timeline')}</span>
                  </h4>

                  <div className="space-y-3 pl-2 border-l-2 border-emerald-300 dark:border-emerald-800 ml-2">
                    {selectedProblem.timeline.map((step: any, idx: number) => (
                      <div key={idx} className="relative pl-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 absolute -left-[21px] top-1.5 ring-4 ring-white dark:ring-slate-900" />
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {step.action}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {formatBanglaDate(step.timestamp)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          {step.note || step.actor}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION E: EXPERT DIAGNOSIS & DIGITAL PRESCRIPTION */}
              {selectedProblem.prescription || selectedProblem.solutionNote || selectedProblem.latestDiagnosis ? (
                <div className="p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border-2 border-emerald-300 dark:border-emerald-700 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-emerald-200 dark:border-emerald-800">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-emerald-900 dark:text-emerald-100 text-sm">
                          {t('ডিজিটাল প্রেসক্রিপশন ও বিশেষজ্ঞ সমাধান', 'Official Digital Prescription')}
                        </h4>
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                          {t('পরামর্শক:', 'Consultant:')} {selectedProblem.assignedExpertName || selectedProblem.prescription?.expertName || 'কৃষি বিশেষজ্ঞ'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-600 text-white shadow-xs">
                      {t('যাচাইকৃত প্রেসক্রিপশন', 'Verified Rx')}
                    </span>
                  </div>

                  {/* Diagnosis */}
                  <div className="space-y-1">
                    <span className="font-bold text-emerald-900 dark:text-emerald-200 block text-xs">
                      {t('রোগ নির্ণয় (Diagnosis):', 'Official Diagnosis:')}
                    </span>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white/80 dark:bg-slate-900/80 p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-900">
                      {selectedProblem.prescription?.diagnosis || selectedProblem.latestDiagnosis || selectedProblem.solutionNote || 'রোগ সনাক্তকরণ সম্পন্ন'}
                    </p>
                  </div>

                  {/* Advice & Treatment */}
                  <div className="space-y-1">
                    <span className="font-bold text-emerald-900 dark:text-emerald-200 block text-xs">
                      {t('পরামর্শ ও ঔষধ প্রয়োগ নির্দেশিকা:', 'Advice & Application Guidance:')}
                    </span>
                    <p className="text-xs text-slate-800 dark:text-slate-200 bg-white/80 dark:bg-slate-900/80 p-3 rounded-xl border border-emerald-200 dark:border-emerald-900 whitespace-pre-wrap leading-relaxed">
                      {selectedProblem.prescription?.advice || selectedProblem.latestAdvice || selectedProblem.solutionNote || 'নির্দিষ্ট বালাইনাশক স্প্রে করুন।'}
                    </p>
                  </div>

                  {/* Prescribed Medicines */}
                  {selectedProblem.prescription?.medicines && selectedProblem.prescription.medicines.length > 0 && (
                    <div className="space-y-2">
                      <span className="font-bold text-emerald-900 dark:text-emerald-200 block text-xs">
                        {t('নির্ধারিত ঔষধ ও কীটনাশকের তালিকা:', 'Prescribed Medicines & Products:')}
                      </span>
                      <div className="space-y-1.5">
                        {selectedProblem.prescription.medicines.map((med: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between text-xs"
                          >
                            <span className="font-bold text-emerald-800 dark:text-emerald-300">
                              💊 {med.name}
                            </span>
                            <span className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                              {med.dose ? `${t('ডোজ:', 'Dose:')} ${med.dose}` : ''} {med.times ? `(${med.times})` : ''}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Prevention Tips */}
                  {selectedProblem.prescription?.preventionTips && (
                    <div className="space-y-1">
                      <span className="font-bold text-emerald-900 dark:text-emerald-200 block text-xs">
                        {t('ভবিষ্যতের জন্য সতর্কতা ও করণীয়:', 'Future Prevention & Tips:')}
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 bg-white/70 dark:bg-slate-900/70 p-2.5 rounded-xl border border-emerald-100 dark:border-emerald-900/60 leading-relaxed">
                        {selectedProblem.prescription.preventionTips}
                      </p>
                    </div>
                  )}

                  {/* Follow Up Date */}
                  {selectedProblem.prescription?.followUpDate && (
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 font-medium">
                      <span>{t('পরবর্তী ফলো-আপ তারিখ:', 'Next Follow-up Date:')}</span>
                      <span className="font-bold font-mono">
                        {formatShortDate(selectedProblem.prescription.followUpDate)}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-center space-y-2">
                  <Clock className="w-7 h-7 text-amber-600 mx-auto" />
                  <h4 className="font-bold text-amber-900 dark:text-amber-200 text-xs">
                    {t('বিশেষজ্ঞ পর্যালোচনাধীন রয়েছে', 'Case Under Expert Review')}
                  </h4>
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 max-w-sm mx-auto">
                    {t('বিশেষজ্ঞ পর্যালোচনা সম্পন্ন করে সমাধান ও প্রেসক্রিপশন দাখিল করলে তা এখানে স্বয়ংক্রিয়ভাবে দৃশ্যমান হবে।', 'When the expert issues an official diagnosis and prescription, it will appear here immediately.')}
                  </p>
                </div>
              )}

              {/* Close Button */}
              <div className="pt-2 flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedProblem(null)}
                >
                  {t('বন্ধ করুন', 'Close')}
                </Button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: IMAGE PREVIEW MODAL                                          */}
      {/* ===================================================================== */}
      {selectedImagePreview && (
        <Modal
          isOpen={Boolean(selectedImagePreview)}
          onClose={() => setSelectedImagePreview(null)}
          title={t('ফসলের আক্রান্ত অংশের ছবি', 'Crop Photo Inspection')}
          maxWidth="lg"
        >
          <div className="space-y-3">
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black/90 flex items-center justify-center p-1">
              <img
                src={selectedImagePreview}
                alt="Crop Photo Full"
                className="max-h-[70vh] w-auto object-contain rounded-xl"
              />
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedImagePreview(null)}
              >
                {t('বন্ধ করুন', 'Close')}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};
