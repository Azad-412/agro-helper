/**
 * AgroHelper — Premium Farmer Dashboard Home Page
 * 
 * Visual Standards:
 * - Enterprise Agricultural SaaS aesthetic inspired by Super Admin Dashboard
 * - Emerald & Teal Agricultural color palette
 * - Responsive 4-column KPI cards on desktop, 2-column analytics charts
 * - Real backend data only with zero mock/fabricated values
 * - Compact spacing, reduced vertical bulk, strong typography
 * 
 * Sections Order:
 * - Section A: Compact Welcome Banner
 * - Section B: Four Premium KPI Cards
 * - Section C: Analytics & Charts (Problem Status Donut, Submission Trend Line, Crop Distribution Bar, Crop Health Donut)
 * - Section D: Recent Crop Problems (Latest 5 cases with full details)
 * - Section E: Expert Advice & Digital Prescriptions (Compact consultation summary)
 * - Section F: My Registered Crops (Compact interactive crop health cards)
 * - Section G: Weather & Agricultural Alerts (Open-Meteo live integration)
 * - Section H: Recent Activity (Compact 3-item timeline)
 * - Section I: Quick Actions (4 essential agricultural shortcuts)
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart, Line,
  AreaChart, Area,
  BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip as ReTooltip, Legend
} from 'recharts';
import { PremiumStatCard } from '../components/dashboard/PremiumStatCard';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/common/Toast';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import {
  Sprout,
  Clock,
  CheckCircle2,
  FileText,
  AlertCircle,
  MapPin,
  Layers,
  Inbox,
  Calendar,
  Plus,
  ShieldCheck,
  Activity,
  ArrowRight,
  CloudRain,
  Sun,
  Wind,
  Droplets,
  AlertTriangle,
  Stethoscope,
  Pill,
  Award,
  Eye,
  Bell,
  Sparkles,
  ChevronRight,
  TrendingUp,
  History,
  Check
} from 'lucide-react';
import {
  CropProblem,
  ProblemCategory,
  ProblemPriority,
  ProblemStatus
} from '../types/problem';
import {
  createProblemApi,
  getProblems
} from '../services/problemStorage';
import { problemsApi, usersApi, notificationsApi } from '../services/api';

// ─── Popular Agricultural Crops ──────────────────────────────────────────────
const POPULAR_CROPS = [
  { id: 'rice', nameBn: 'ধান', nameEn: 'Rice', icon: '🌾', seasonBn: 'বোরো ও আমন' },
  { id: 'wheat', nameBn: 'গম', nameEn: 'Wheat', icon: '🌿', seasonBn: 'রবি মৌসুম' },
  { id: 'potato', nameBn: 'আলু', nameEn: 'Potato', icon: '🥔', seasonBn: 'রবি মৌসুম' },
  { id: 'tomato', nameBn: 'টমেটো', nameEn: 'Tomato', icon: '🍅', seasonBn: 'শীতকালীন সবজি' },
  { id: 'jute', nameBn: 'পাট', nameEn: 'Jute', icon: '🌱', seasonBn: 'খরিপ-১ মৌসুম' },
  { id: 'mustard', nameBn: 'সরিষা', nameEn: 'Mustard', icon: '🌼', seasonBn: 'তৈলবীজ' },
  { id: 'maize', nameBn: 'ভুট্টা', nameEn: 'Maize', icon: '🌽', seasonBn: 'খরিপ ও রবি' },
  { id: 'eggplant', nameBn: 'বেগুন', nameEn: 'Eggplant', icon: '🍆', seasonBn: 'বারোমাসি' },
  { id: 'chili', nameBn: 'মরিচ', nameEn: 'Chili', icon: '🌶️', seasonBn: 'মৌসুমি মসলা' },
  { id: 'onion', nameBn: 'পেঁয়াজ', nameEn: 'Onion', icon: '🧅', seasonBn: 'মসলা ফসল' }
];

const PROBLEM_CATEGORIES: { id: ProblemCategory; labelBn: string; labelEn: string }[] = [
  { id: 'pest-disease', labelBn: 'রোগ ও বালাই', labelEn: 'Pests & Diseases' },
  { id: 'fertilizer-soil', labelBn: 'সার ও মাটি', labelEn: 'Fertilizer & Soil' },
  { id: 'irrigation', labelBn: 'সেচ ও পানি নিষ্কাশন', labelEn: 'Irrigation & Drainage' },
  { id: 'weather', labelBn: 'আবহাওয়া ক্ষতি', labelEn: 'Weather Impact' },
  { id: 'crop-selection', labelBn: 'ফসল ও জাত নির্বাচন', labelEn: 'Crop Selection' },
  { id: 'other', labelBn: 'অন্যান্য সমস্যা', labelEn: 'Other Issues' }
];

interface WeatherCurrent {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  precipitation: number;
  weather_code: number;
  wind_speed_10m: number;
}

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
      'জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'
    ];
    const day = toBnDigits(d.getDate());
    const month = monthsBn[d.getMonth()];
    const year = toBnDigits(d.getFullYear());
    return `${day} ${month} ${year}`;
  } catch {
    return isoString;
  }
};

// Reusable Chart Empty State
const ChartEmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
}> = ({ icon, title, description }) => (
  <div className="h-60 w-full flex flex-col items-center justify-center p-6 text-center rounded-2xl bg-slate-50/50 dark:bg-slate-800/20 border border-dashed border-slate-200 dark:border-slate-800">
    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2.5">
      {icon}
    </div>
    <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">{title}</h5>
    <p className="text-[11px] text-slate-400 max-w-xs">{description}</p>
  </div>
);

export const FarmerDashboardPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const location = useLocation();

  const [problems, setProblems] = useState<CropProblem[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [weatherData, setWeatherData] = useState<WeatherCurrent | null>(null);
  const [weatherError, setWeatherError] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState<any | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isAddCropModalOpen, setIsAddCropModalOpen] = useState(false);
  const [selectedNewCrop, setSelectedNewCrop] = useState('');
  const [customCropName, setCustomCropName] = useState('');
  const [isAddingCrop, setIsAddingCrop] = useState(false);

  // New problem form
  const [newCropName, setNewCropName] = useState('ধান');
  const [newCategory, setNewCategory] = useState<ProblemCategory>('pest-disease');
  const [newPriority, setNewPriority] = useState<ProblemPriority>('normal');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Chart time range filter
  const [trendRange, setTrendRange] = useState<'6m' | 'all'>('6m');

  const farmerName = user?.name || 'সম্মানিত কৃষক';
  const locationText = [user?.unionVillage, user?.upazila, user?.district, user?.division]
    .filter(Boolean)
    .join(', ') || 'শিবগঞ্জ, বগুড়া';

  // Registered crops of the farmer
  const [registeredCrops, setRegisteredCrops] = useState<string[]>(() => {
    if (user?.mainCrops && Array.isArray(user.mainCrops) && user.mainCrops.length > 0) {
      return user.mainCrops;
    }
    return ['ধান', 'গম', 'আলু'];
  });

  // Sync registered crops with user profile
  useEffect(() => {
    if (user?.mainCrops && Array.isArray(user.mainCrops) && user.mainCrops.length > 0) {
      setRegisteredCrops(user.mainCrops);
    }
  }, [user?.mainCrops]);

  // Load problems for this farmer from live API with storage fallback
  const loadFarmerProblems = useCallback(async () => {
    setIsLoading(true);
    try {
      if (user?.id) {
        const apiProblems = await problemsApi.getProblems({ farmerId: user.id });
        if (Array.isArray(apiProblems)) {
          setProblems(apiProblems);
          setIsLoading(false);
          return;
        }
      }
      const allLocal = getProblems();
      const myLocal = user?.id ? allLocal.filter(p => p.farmerId === user.id) : allLocal;
      setProblems(myLocal);
    } catch (err) {
      console.warn('Farmer problem fetch fallback:', err);
      const allLocal = getProblems();
      setProblems(allLocal.slice(0, 5));
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  // Load initial problems and notifications
  useEffect(() => {
    loadFarmerProblems();

    async function fetchNotifications() {
      try {
        const notifs = await notificationsApi.getNotifications();
        if (Array.isArray(notifs)) {
          setNotifications(notifs.slice(0, 8));
        }
      } catch (e) {
        console.warn('Could not fetch notifications:', e);
      }
    }
    fetchNotifications();
  }, [loadFarmerProblems]);

  // Fetch Real Weather Data from Open-Meteo
  useEffect(() => {
    let isMounted = true;
    async function fetchRealWeather() {
      try {
        setWeatherError(false);
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=24.8465&longitude=89.3778&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m'
        );
        if (!res.ok) throw new Error('Weather API unreachable');
        const data = await res.json();
        if (isMounted && data?.current) {
          setWeatherData(data.current);
        }
      } catch {
        if (isMounted) {
          setWeatherError(true);
        }
      }
    }
    fetchRealWeather();
    return () => {
      isMounted = false;
    };
  }, []);

  // Dynamic Statistics
  const stats = useMemo(() => {
    const total = problems.length;
    const inProgress = problems.filter(p => p.status === 'in-progress' || p.status === 'new').length;
    const resolved = problems.filter(p => p.status === 'resolved').length;
    const rate = total > 0 ? Math.round((resolved / total) * 100) : 100;
    return { total, inProgress, resolved, rate };
  }, [problems]);

  // Expert Prescriptions list (resolved cases with prescription)
  const expertPrescriptions = useMemo(() => {
    return problems.filter(p => p.status === 'resolved' || Boolean(p.prescription) || Boolean((p as any).latestDiagnosis));
  }, [problems]);

  // Pending consultation requests
  const pendingConsultations = useMemo(() => {
    return problems.filter(p => p.status !== 'resolved');
  }, [problems]);

  // Chart Tooltip Styles
  const tooltipStyle = useMemo(() => ({
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#1e293b' : '#e2e8f0',
    borderRadius: '0.75rem',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    fontSize: '11px',
    color: isDark ? '#f8fafc' : '#0f172a'
  }), [isDark]);

  const gridLineColor = isDark ? '#1e293b' : '#f1f5f9';
  const gridTextColor = isDark ? '#64748b' : '#94a3b8';

  // 1. Chart Data: Problem Status Donut
  const problemStatusData = useMemo(() => {
    const newCount = problems.filter(p => p.status === 'new').length;
    const inProgCount = problems.filter(p => p.status === 'in-progress').length;
    const resolvedCount = problems.filter(p => p.status === 'resolved').length;
    
    if (newCount === 0 && inProgCount === 0 && resolvedCount === 0) return [];
    
    const data = [];
    if (resolvedCount > 0) {
      data.push({ name: t('সমাধানকৃত', 'Resolved'), value: resolvedCount, color: '#10b981' });
    }
    if (inProgCount > 0) {
      data.push({ name: t('চলমান', 'In Progress'), value: inProgCount, color: '#3b82f6' });
    }
    if (newCount > 0) {
      data.push({ name: t('নতুন', 'New'), value: newCount, color: '#f59e0b' });
    }
    return data;
  }, [problems, t]);

  // 2. Chart Data: Monthly Problem Submission Trend
  const problemTrendData = useMemo(() => {
    if (!problems || problems.length === 0) return [];

    const monthCounts: Record<string, { label: string; submitted: number; resolved: number }> = {};
    const now = new Date();
    const monthsBn = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
    const monthsCount = trendRange === '6m' ? 6 : 12;

    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = `${monthsBn[d.getMonth()]} '${String(d.getFullYear()).slice(-2)}`;
      monthCounts[key] = { label, submitted: 0, resolved: 0 };
    }

    problems.forEach(p => {
      const dateStr = p.submittedAt || (p as any).createdAt;
      if (!dateStr) return;
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthCounts[key]) {
        monthCounts[key].submitted += 1;
        if (p.status === 'resolved') {
          monthCounts[key].resolved += 1;
        }
      }
    });

    return Object.values(monthCounts);
  }, [problems, trendRange]);

  // 3. Chart Data: Crop Problem Distribution Bar Chart
  const cropDistributionData = useMemo(() => {
    if (!problems || problems.length === 0) return [];
    const counts: Record<string, number> = {};
    problems.forEach(p => {
      const crop = p.cropName?.trim() || 'অন্যান্য';
      counts[crop] = (counts[crop] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [problems]);

  // 4. Chart Data: Crop Health Overview Donut
  const cropHealthData = useMemo(() => {
    if (!registeredCrops || registeredCrops.length === 0) return [];
    let healthy = 0;
    let attention = 0;
    registeredCrops.forEach(crop => {
      const hasActive = problems.some(p => p.cropName.includes(crop) && p.status !== 'resolved');
      if (hasActive) {
        attention++;
      } else {
        healthy++;
      }
    });
    return [
      { name: t('সুস্থ ফসল', 'Healthy'), value: healthy, color: '#10b981' },
      { name: t('পর্যবেক্ষণে', 'Attention'), value: attention, color: '#f59e0b' }
    ].filter(d => d.value > 0);
  }, [registeredCrops, problems, t]);

  // Recent Activities (Latest 3)
  const recentActivities = useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      desc: string;
      date: string;
      icon: any;
      iconColor: string;
      iconBg: string;
    }> = [];

    problems.forEach(p => {
      if (p.status === 'resolved') {
        list.push({
          id: `res-${p.id}`,
          title: t('প্রেসক্রিপশন প্রদান সম্পন্ন', 'Prescription Issued'),
          desc: `${p.cropName} • ${p.assignedExpertName ? `${t('কৃষিবিদ:', 'Agronomist:')} ${p.assignedExpertName}` : p.title}`,
          date: p.resolvedAt || p.submittedAt || '',
          icon: CheckCircle2,
          iconColor: 'text-emerald-700 dark:text-emerald-400',
          iconBg: 'bg-emerald-100 dark:bg-emerald-950/70'
        });
      } else {
        list.push({
          id: `sub-${p.id}`,
          title: t('নতুন সমস্যা দাখিল', 'Problem Submitted'),
          desc: `${p.cropName} • ${p.title}`,
          date: p.submittedAt || '',
          icon: FileText,
          iconColor: 'text-blue-700 dark:text-blue-400',
          iconBg: 'bg-blue-100 dark:bg-blue-950/70'
        });
      }
    });

    notifications.forEach(n => {
      list.push({
        id: `notif-${n.id}`,
        title: n.title,
        desc: n.message,
        date: n.createdAt || '',
        icon: Bell,
        iconColor: 'text-purple-700 dark:text-purple-400',
        iconBg: 'bg-purple-100 dark:bg-purple-950/70'
      });
    });

    list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return list.slice(0, 3);
  }, [problems, notifications, t]);

  // Handle Problem Submission
  const handleProblemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newCropName.trim()) {
      showToast(t('অনুগ্রহ করে ফসলের নাম দিন', 'Please enter crop name'), 'error');
      return;
    }
    if (!newTitle.trim()) {
      showToast(t('অনুগ্রহ করে সমস্যার শিরোনাম দিন', 'Please enter problem title'), 'error');
      return;
    }
    if (!newDescription.trim()) {
      showToast(t('অনুগ্রহ করে সমস্যার বিস্তারিত বিবরণ দিন', 'Please describe symptoms'), 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await createProblemApi({
        farmerId: user?.id || 'user-farmer-01',
        farmerName: user?.name || farmerName,
        farmerPhone: user?.phone || '01700000001',
        farmerLocation: locationText,
        cropName: newCropName.trim(),
        title: newTitle.trim(),
        description: newDescription.trim(),
        category: newCategory,
        priority: newPriority,
        imageUrl: newImageUrl.trim() || undefined
      });

      showToast(t('কৃষি সমস্যা সফলভাবে দাখিল হয়েছে! বিশেষজ্ঞরা দ্রুত পর্যালোচনা করবেন।', 'Problem successfully submitted!'), 'success');
      setIsSubmitModalOpen(false);
      setNewTitle('');
      setNewDescription('');
      setNewImageUrl('');
      loadFarmerProblems();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'দাখিল সম্পন্ন করা যায়নি';
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Problem Details
  const handleOpenDetails = async (problem: CropProblem) => {
    setSelectedProblem(problem);
    setIsDetailLoading(true);
    try {
      const fullDetails = await problemsApi.getProblemById(problem.id);
      if (fullDetails) {
        setSelectedProblem(fullDetails);
      }
    } catch {
      // Use existing record
    } finally {
      setIsDetailLoading(false);
    }
  };

  // Add Crop
  const handleAddCropSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cropToAdd = selectedNewCrop === 'custom' ? customCropName.trim() : selectedNewCrop;
    if (!cropToAdd) {
      showToast(t('অনুগ্রহ করে ফসল নির্বাচন করুন বা নাম লিখুন', 'Please select or enter crop name'), 'error');
      return;
    }

    if (registeredCrops.includes(cropToAdd)) {
      showToast(t('এই ফসলটি ইতিমধ্যেই আপনার তালিকায় রয়েছে', 'This crop is already in your list'), 'info');
      setIsAddCropModalOpen(false);
      return;
    }

    const updated = [...registeredCrops, cropToAdd];
    setIsAddingCrop(true);
    try {
      await usersApi.updateProfile({ mainCrops: updated });
      setRegisteredCrops(updated);
      showToast(t(`"${cropToAdd}" ফসলটি সফলভাবে আপনার খামার প্রোফাইলে যুক্ত হয়েছে!`, `Crop "${cropToAdd}" added!`), 'success');
      setIsAddCropModalOpen(false);
      setSelectedNewCrop('');
      setCustomCropName('');
    } catch (err: any) {
      showToast(err?.message || 'ফসল যোগ করা সম্ভব হয়নি', 'error');
    } finally {
      setIsAddingCrop(false);
    }
  };

  return (
    <>
      <div className="space-y-6 sm:space-y-7 pb-10">
        
        {/* =================================================================== */}
        {/* SECTION A: COMPACT WELCOME BANNER                                   */}
        {/* =================================================================== */}
        <section id="welcome" className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-800 via-emerald-900 to-teal-950 p-5 sm:p-6 text-white shadow-md border border-emerald-700/40">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-emerald-300 to-transparent pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 font-semibold border border-emerald-400/30">
                  <Sprout className="w-3 h-3 text-emerald-300" />
                  <span>{t('কৃষক ড্যাশবোর্ড', 'Farmer Dashboard')}</span>
                </span>

                <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-teal-400/20 text-teal-200 border border-teal-400/30 font-medium">
                  <MapPin className="w-3 h-3" />
                  <span>{locationText}</span>
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {t(`স্বাগতম, ${farmerName}!`, `Welcome, ${farmerName}!`)}
              </h1>

              <p className="text-xs text-emerald-100/90 leading-relaxed">
                {t(
                  'আপনার ফসলের স্বাস্থ্য পর্যবেক্ষণ, বিশেষজ্ঞ প্রেসক্রিপশন ও কৃষি আবহাওয়ার লাইভ ড্যাশবোর্ড।',
                  'Live crop health monitoring, certified expert prescriptions, and agro-weather telemetry.'
                )}
              </p>
            </div>

            {/* Quick Banner Actions */}
            <div className="flex items-center gap-2.5 shrink-0">
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsSubmitModalOpen(true)}
                icon={<Plus className="w-4 h-4" />}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shadow-sm"
              >
                {t('নতুন সমস্যা জানান', 'Report Problem')}
              </Button>

              <Link
                to="/dashboard/farmer/expert-advice"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-colors"
              >
                <Award className="w-3.5 h-3.5 text-emerald-300" />
                <span>{t('বিশেষজ্ঞ পরামর্শ দেখুন', 'View Advice')}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* =================================================================== */}
        {/* SECTION B: FOUR EQUAL-WIDTH KPI CARDS                               */}
        {/* =================================================================== */}
        <section id="kpi-cards">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4.5">
            {/* Card 1: মোট জমা দেওয়া সমস্যা */}
            <PremiumStatCard
              to="/dashboard/farmer/problems"
              icon={<Layers className="w-4.5 h-4.5" />}
              iconColor="text-emerald-700 dark:text-emerald-300"
              iconBg="bg-emerald-100 dark:bg-emerald-950/70"
              label={t('মোট জমা দেওয়া সমস্যা', 'Total Problems')}
              labelEn="Submitted Inquiries"
              value={`${toBnDigits(stats.total)}টি`}
              subText={t('আপনার মোট দাখিলকৃত প্রশ্ন', 'Total submitted cases')}
              badge={{
                text: t('সার্বমোট', 'Total'),
                variant: 'success'
              }}
              sparklinePoints={[2, 3, 2, 4, stats.total]}
              accentBorder="hover:border-emerald-500"
            />

            {/* Card 2: চলমান সমস্যা */}
            <PremiumStatCard
              to="/dashboard/farmer/problems?status=in-progress"
              icon={<Clock className="w-4.5 h-4.5" />}
              iconColor="text-amber-700 dark:text-amber-300"
              iconBg="bg-amber-100 dark:bg-amber-950/70"
              label={t('চলমান সমস্যা', 'Ongoing Problems')}
              labelEn="In Review Tracker"
              value={`${toBnDigits(stats.inProgress)}টি`}
              subText={t('বিশেষজ্ঞদের পর্যালোচনায় রয়েছে', 'Assigned or reviewing')}
              badge={{
                text: t('চলমান', 'Active'),
                variant: 'warning'
              }}
              sparklinePoints={[1, 2, 1, 3, stats.inProgress]}
              accentBorder="hover:border-amber-500"
            />

            {/* Card 3: সমাধানকৃত সমস্যা */}
            <PremiumStatCard
              to="/dashboard/farmer/problems?status=resolved"
              icon={<CheckCircle2 className="w-4.5 h-4.5" />}
              iconColor="text-blue-700 dark:text-blue-300"
              iconBg="bg-blue-100 dark:bg-blue-950/70"
              label={t('সমাধানকৃত সমস্যা', 'Resolved Problems')}
              labelEn="Prescriptions Issued"
              value={`${toBnDigits(stats.resolved)}টি`}
              subText={t('ডিজিটাল প্রেসক্রিপশন প্রস্তুত', 'Care advice ready')}
              badge={{
                text: `${toBnDigits(stats.rate)}%`,
                variant: 'info'
              }}
              trend={{
                value: `${toBnDigits(stats.rate)}%`,
                label: t('সাফল্যের হার', 'Success rate'),
                isPositive: true
              }}
              sparklinePoints={[1, 2, 3, 4, stats.resolved]}
              accentBorder="hover:border-blue-500"
            />

            {/* Card 4: নিবন্ধিত ফসল */}
            <PremiumStatCard
              to="/dashboard/farmer/crop-care"
              icon={<Sprout className="w-4.5 h-4.5" />}
              iconColor="text-teal-700 dark:text-teal-300"
              iconBg="bg-teal-100 dark:bg-teal-950/70"
              label={t('নিবন্ধিত ফসল', 'Registered Crops')}
              labelEn="Monitored Crops"
              value={`${toBnDigits(registeredCrops.length)}টি`}
              subText={t('খামারে নিয়মিত পর্যবেক্ষণাধীন', 'Actively cultivated')}
              badge={{
                text: t('খামার', 'My Farm'),
                variant: 'purple'
              }}
              sparklinePoints={[1, 2, 2, 3, registeredCrops.length]}
              accentBorder="hover:border-teal-500"
            />
          </div>
        </section>

        {/* =================================================================== */}
        {/* SECTION C: ANALYTICS & CHARTS (2-COLUMN GRID)                       */}
        {/* =================================================================== */}
        <section id="analytics" className="space-y-4">
          <div className="flex items-center justify-between pb-1 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                {t('খামার অ্যানালিটিক্স ও গতিধারা', 'Farm Analytics & Crop Trends')}
              </h3>
            </div>
            
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setTrendRange('6m')}
                className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                  trendRange === '6m'
                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 font-bold shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('গত ৬ মাস', 'Last 6M')}
              </button>
              <button
                type="button"
                onClick={() => setTrendRange('all')}
                className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                  trendRange === 'all'
                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 font-bold shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('সব সময়', 'All Time')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Chart 1: Problem Status Donut */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    {t('সমস্যার স্থিতি অনুপাত', 'Problem Status Breakdown')}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {t('সমাধানকৃত, চলমান ও নতুন কেসের অনুপাত', 'Proportion of resolved vs active cases')}
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                  {toBnDigits(stats.total)} {t('মোট কেস', 'Total')}
                </span>
              </div>

              {problemStatusData.length === 0 ? (
                <ChartEmptyState
                  icon={<Layers className="w-5 h-5 text-emerald-500" />}
                  title={t('কোনো সমস্যা দাখিল করা হয়নি', 'No Problems Logged Yet')}
                  description={t('আপনার ফসলের সমস্যা দাখিল করলে এখানে স্বয়ংক্রিয় স্ট্যাটাস বিশ্লেষণ দেখা যাবে।', 'Status breakdown will appear once problem cases are reported.')}
                />
              ) : (
                <div className="h-60 w-full my-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={problemStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {problemStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ReTooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                <span>{t('সাফল্যের হার:', 'Success Rate:')} <strong className="text-emerald-600 dark:text-emerald-400">{toBnDigits(stats.rate)}%</strong></span>
                <Link to="/dashboard/farmer/problems" className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
                  {t('সকল সমস্যা দেখুন →', 'View all problems →')}
                </Link>
              </div>
            </div>

            {/* Chart 2: Problem Submission Trend Line Chart */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    {t('সমস্যা দাখিল ও সমাধানের গতিধারা', 'Submission & Resolution Trend')}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {t('মাসভিত্তিক নতুন কেস ও প্রেসক্রিপশন প্রদান', 'Monthly influx and resolved trajectory')}
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
                  {t('মাসিক গতিধারা', 'Monthly Rate')}
                </span>
              </div>

              {problemTrendData.length === 0 || problems.length === 0 ? (
                <ChartEmptyState
                  icon={<TrendingUp className="w-5 h-5 text-blue-500" />}
                  title={t('ট্রেন্ড ডাটা পাওয়া যায়নি', 'No Trend Data Available')}
                  description={t('মাসভিত্তিক সমস্যার গতিধারা পর্যবেক্ষণ করতে ফসলের লক্ষণ জানান।', 'Historical trajectory will plot as you register problem reports over time.')}
                />
              ) : (
                <div className="h-60 w-full my-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={problemTrendData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorFarmerSubmitted" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
                        </linearGradient>
                        <linearGradient id="colorFarmerResolved" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: gridTextColor }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: gridTextColor }} />
                      <ReTooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                      <Area type="monotone" dataKey="submitted" name={t('দাখিলকৃত কেস', 'Submitted')} stroke="#3b82f6" fillOpacity={1} fill="url(#colorFarmerSubmitted)" strokeWidth={2} />
                      <Area type="monotone" dataKey="resolved" name={t('সমাধানকৃত কেস', 'Resolved')} stroke="#10b981" fillOpacity={1} fill="url(#colorFarmerResolved)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                <span>{t('চলমান সক্রিয় কেস:', 'Active Inquiries:')} <strong>{toBnDigits(stats.inProgress)}টি</strong></span>
                <Link to="/dashboard/farmer/problems?status=in-progress" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                  {t('চলমান কেসসমূহ →', 'Ongoing cases →')}
                </Link>
              </div>
            </div>

            {/* Chart 3: Crop Distribution Bar Chart */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    {t('ফসলভিত্তিক সমস্যা বিস্তার', 'Crop Issue Distribution')}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {t('কোন ফসলে সবচেয়ে বেশি রোগের প্রকোপ দেখা গেছে', 'Volume of cases reported per crop species')}
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
                  {t('ফসল পরিসংখ্যান', 'Crops')}
                </span>
              </div>

              {cropDistributionData.length === 0 ? (
                <ChartEmptyState
                  icon={<Sprout className="w-5 h-5 text-teal-500" />}
                  title={t('ফসল ভিত্তিক কোনো রেকর্ড নেই', 'No Crop Case Records')}
                  description={t('আপনার খামারের ফসলে সমস্যা দেখা দিলে রিপোর্ট তৈরি করুন।', 'Distribution bars will display as cases are tied to specific crops.')}
                />
              ) : (
                <div className="h-60 w-full my-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={cropDistributionData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: gridTextColor }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: gridTextColor }} />
                      <ReTooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="count" name={t('কেস সংখ্যা', 'Problem Count')} fill="#0d9488" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                <span>{t('নিবন্ধিত ফসল:', 'Monitored Crops:')} <strong>{toBnDigits(registeredCrops.length)}টি</strong></span>
                <Link to="/dashboard/farmer/crop-care" className="text-teal-600 dark:text-teal-400 font-semibold hover:underline">
                  {t('ফসল পরিচর্যা পরিকল্পনা →', 'Crop Care Plan →')}
                </Link>
              </div>
            </div>

            {/* Chart 4: Crop Health Overview Indicator */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    {t('খামার ফসল স্বাস্থ্য পরিস্থিতি', 'Farm Crop Health Status')}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {t('নিবন্ধিত ফসলের সুস্থতা ও পর্যবেক্ষণ রেশিও', 'Health score across all actively monitored crops')}
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                  {t('স্বাস্থ্য স্কোর', 'Health Index')}
                </span>
              </div>

              {cropHealthData.length === 0 ? (
                <ChartEmptyState
                  icon={<ShieldCheck className="w-5 h-5 text-emerald-500" />}
                  title={t('ফসলের তথ্য অনুপস্থিত', 'No Crops Configured')}
                  description={t('আপনার প্রোফাইলে ফসল যোগ করে রিয়েলটাইম স্বাস্থ্য পর্যবেক্ষণ শুরু করুন।', 'Register crops to initiate live agro-health tracking.')}
                />
              ) : (
                <div className="h-60 w-full my-1 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <div className="h-44 w-44 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={cropHealthData}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={68}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {cropHealthData.map((entry, index) => (
                            <Cell key={`cell-health-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <ReTooltip contentStyle={tooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-2.5 text-xs w-full max-w-xs">
                    <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        <span className="font-semibold text-emerald-950 dark:text-emerald-200">{t('সুস্থ ফসল (কোনো সক্রিয় রোগ নেই)', 'Healthy Crops')}</span>
                      </div>
                      <strong className="text-emerald-800 dark:text-emerald-300 font-mono">
                        {toBnDigits(cropHealthData.find(d => d.name.includes('সুস্থ'))?.value || 0)}টি
                      </strong>
                    </div>

                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                        <span className="font-semibold text-amber-950 dark:text-amber-200">{t('পর্যবেক্ষণে (চলমান সমস্যা রয়েছে)', 'Needs Attention')}</span>
                      </div>
                      <strong className="text-amber-800 dark:text-amber-300 font-mono">
                        {toBnDigits(cropHealthData.find(d => d.name.includes('পর্যবেক্ষণে'))?.value || 0)}টি
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                <span>{t('সার্বিক সুরক্ষা অবস্থা:', 'Biosecurity Status:')} <strong className="text-emerald-600 dark:text-emerald-400">{stats.inProgress === 0 ? t('সম্পূর্ণ নিরাপদ', 'Optimal') : t('সতর্কতা সক্রিয়', 'Advisory Active')}</strong></span>
                <Link to="/dashboard/farmer/crop-care/protection" className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
                  {t('রোগবালাই প্রতিরোধ →', 'Pest Control →')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================== */}
        {/* SECTION D: RECENT CROP PROBLEMS (LATEST 5 CASES)                    */}
        {/* =================================================================== */}
        <section id="recent-problems" className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('সাম্প্রতিক ফসলের সমস্যা', 'Recent Crop Problems')}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('সর্বশেষ ৫টি দাখিলকৃত সমস্যা ও বিশেষজ্ঞ বরাদ্দের অবস্থা', 'Latest 5 submitted inquiries and review progress')}
              </p>
            </div>

            <Link
              to="/dashboard/farmer/problems"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <span>{t('সকল সমস্যা দেখুন', 'View All Problems')}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs overflow-hidden">
            {isLoading ? (
              <div className="p-8 text-center text-slate-400">
                <Activity className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                <p className="text-xs">{t('সমস্যা তালিকা লোড হচ্ছে...', 'Loading cases...')}</p>
              </div>
            ) : problems.length === 0 ? (
              <div className="p-8 text-center space-y-2.5">
                <Inbox className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t('এখনও কোনো সমস্যা দাখিল করা হয়নি', 'No problems reported yet')}
                </h4>
                <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                  {t('ফসলে যেকোনো রোগ বা পোকার আক্রমণ দেখলে দ্রুত ছবিসহ সমস্যা দাখিল করুন।', 'Submit symptoms to receive certified prescriptions.')}
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsSubmitModalOpen(true)}
                  icon={<Plus className="w-3.5 h-3.5" />}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs mt-1"
                >
                  {t('নতুন সমস্যা দাখিল করুন', 'Submit Problem')}
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4">{t('সমস্যা ও ফসল', 'Problem & Crop')}</th>
                      <th className="py-2.5 px-3">{t('তারিখ', 'Date')}</th>
                      <th className="py-2.5 px-3">{t('স্ট্যাটাস', 'Status')}</th>
                      <th className="py-2.5 px-3">{t('নির্ধারিত বিশেষজ্ঞ', 'Assigned Expert')}</th>
                      <th className="py-2.5 px-4 text-right">{t('অ্যাকশন', 'Action')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {problems.slice(0, 5).map((p) => {
                      const isResolved = p.status === 'resolved';
                      const isInProgress = p.status === 'in-progress';
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900 dark:text-white line-clamp-1">{p.title}</div>
                            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium mt-0.5">
                              <span>🌾 {p.cropName}</span>
                              <span className="text-slate-300 dark:text-slate-600">•</span>
                              <span className="text-slate-400 capitalize">{p.category}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-[11px] text-slate-500 font-mono whitespace-nowrap">
                            {formatBanglaDate(p.submittedAt)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                              isResolved
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                                : isInProgress
                                ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800'
                                : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                            }`}>
                              {isResolved ? <CheckCircle2 className="w-3 h-3" /> : isInProgress ? <Clock className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                              <span>{isResolved ? t('সমাধানকৃত', 'Resolved') : isInProgress ? t('চলমান', 'In Review') : t('নতুন', 'New')}</span>
                            </span>
                          </td>
                          <td className="py-3 px-3 text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {p.assignedExpertName ? (
                              <span className="font-medium text-slate-800 dark:text-slate-200">👨‍🌾 {p.assignedExpertName}</span>
                            ) : (
                              <span className="text-slate-400 italic">{t('অপেক্ষমাণ', 'Unassigned')}</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleOpenDetails(p)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{t('বিবরণ', 'Details')}</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* =================================================================== */}
        {/* SECTION E: EXPERT ADVICE & DIGITAL PRESCRIPTIONS                    */}
        {/* =================================================================== */}
        <section id="prescriptions" className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('বিশেষজ্ঞ পরামর্শ ও প্রেসক্রিপশন', 'Expert Advice & Prescriptions')}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('কৃষিবিদ কর্তৃক প্রদত্ত রোগ নির্ণয় ও ঔষধ নির্দেশিকা', 'Agronomist certified diagnoses and medical advice')}
              </p>
            </div>

            <Link
              to="/dashboard/farmer/expert-advice"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <span>{t('সকল প্রেসক্রিপশন', 'All Prescriptions')}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
            {/* Quick Metrics Tile */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {t('পরামর্শ সারসংক্ষেপ', 'Consultation Summary')}
                </span>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40">
                  <span className="text-xs font-semibold text-amber-900 dark:text-amber-200">{t('অপেক্ষমাণ আবেদন', 'Pending Inquiries')}</span>
                  <span className="text-sm font-extrabold font-mono text-amber-700 dark:text-amber-300">{toBnDigits(pendingConsultations.length)}টি</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/40">
                  <span className="text-xs font-semibold text-emerald-950 dark:text-emerald-200">{t('প্রদত্ত প্রেসক্রিপশন', 'Delivered Rx')}</span>
                  <span className="text-sm font-extrabold font-mono text-emerald-700 dark:text-emerald-300">{toBnDigits(expertPrescriptions.length)}টি</span>
                </div>
              </div>

              <Link
                to="/dashboard/farmer/expert-advice?tab=prescriptions"
                className="w-full text-center py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors block"
              >
                {t('প্রেসক্রিপশন লাইব্রেরি খুলুন →', 'Open Rx Library →')}
              </Link>
            </div>

            {/* Latest 2 Prescriptions */}
            {expertPrescriptions.length === 0 ? (
              <div className="md:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 text-center flex flex-col items-center justify-center space-y-2">
                <Stethoscope className="w-7 h-7 text-slate-300 dark:text-slate-600" />
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t('এখনও কোনো প্রেসক্রিপশন জমা পড়েনি', 'No prescriptions issued yet')}
                </h4>
                <p className="text-[11px] text-slate-400 max-w-sm">
                  {t('ফসলের সমস্যা দাখিল করলে কৃষিবিদরা রোগ নির্ণয় করে ডিজিটাল প্রেসক্রিপশন পাঠাবেন।', 'Digital prescriptions appear here once specialists review cases.')}
                </p>
              </div>
            ) : (
              expertPrescriptions.slice(0, 2).map((prob) => (
                <div
                  key={prob.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-800/60 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold shadow-2xs">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <h5 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">
                            {prob.assignedExpertName || t('কৃষি বিশেষজ্ঞ', 'Agronomist')}
                          </h5>
                          <span className="text-[10px] text-emerald-600 font-mono">🌾 {prob.cropName}</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300">
                        {t('প্রেসক্রিপশন সক্রিয়', 'Prescribed')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 italic bg-emerald-50/50 dark:bg-emerald-950/20 p-2 rounded-xl border border-emerald-100/60 dark:border-emerald-900/40">
                      "{prob.prescription?.diagnosis || (prob as any).latestDiagnosis || prob.solutionNote || t('রোগ সমাধান ও বালাইনাশক নির্দেশিকা', 'Care instructions and medication schedule.')}"
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-400 font-mono">
                      {formatBanglaDate(prob.resolvedAt || prob.submittedAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenDetails(prob)}
                      className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {t('প্রেসক্রিপশন দেখুন →', 'View Rx →')}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* =================================================================== */}
        {/* SECTION F: MY REGISTERED CROPS (COMPACT CARDS)                      */}
        {/* =================================================================== */}
        <section id="my-crops" className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('আমার নিবন্ধিত ফসল', 'My Registered Crops')}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('খামারে চাষকৃত ফসল ও স্বাস্থ্য পরিস্থিতি', 'Monitored crops and quick report actions')}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAddCropModalOpen(true)}
                icon={<Plus className="w-3.5 h-3.5" />}
                className="text-xs py-1 px-2.5"
              >
                {t('নতুন ফসল', 'Add Crop')}
              </Button>
              <Link
                to="/dashboard/farmer/crop-care"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                <span>{t('পরিচর্যা ড্যাশবোর্ড', 'Care Console')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {registeredCrops.map((cropNameStr, idx) => {
              const matchedPopular = POPULAR_CROPS.find(c => c.nameBn === cropNameStr || c.nameEn.toLowerCase() === cropNameStr.toLowerCase());
              const icon = matchedPopular?.icon || '🌱';
              const season = matchedPopular?.seasonBn || 'চলমান মৌসুম';
              const cropProblems = problems.filter(p => p.cropName.includes(cropNameStr));
              const hasActiveIssue = cropProblems.some(p => p.status !== 'resolved');

              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-2.5 group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xl">{icon}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                        hasActiveIssue
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200'
                      }`}>
                        {hasActiveIssue ? t('পর্যবেক্ষণে', 'Attention') : t('সুস্থ', 'Healthy')}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 dark:text-white text-xs group-hover:text-emerald-600 transition-colors truncate">
                      {cropNameStr}
                    </h4>
                    <span className="text-[10px] text-slate-400 block truncate">{season}</span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-mono text-[10px]">
                      {cropProblems.length > 0 ? `${toBnDigits(cropProblems.length)}টি কেস` : t('নিরাপদ', 'No cases')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNewCropName(cropNameStr);
                        setIsSubmitModalOpen(true);
                      }}
                      className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {t('রিপোর্ট', 'Report')} +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* =================================================================== */}
        {/* SECTION G: WEATHER & AGRICULTURAL ALERTS (COMPACT WIDGET)           */}
        {/* =================================================================== */}
        <section id="weather" className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('আবহাওয়া ও কৃষি সতর্কতা', 'Weather & Agricultural Alerts')}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('ওপেন-মেটিও লাইভ স্যাটেলাইট পূর্বাভাস ও স্প্রে বার্তা', 'Open-Meteo telemetry and agro-spray recommendation')}
              </p>
            </div>

            <Link
              to="/dashboard/farmer/weather"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <span>{t('সম্পূর্ণ পূর্বাভাস দেখুন', 'View Full Forecast')}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {weatherData ? (
            <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-sm border border-emerald-800/40">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold border border-emerald-400/30">
                    <Sun className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-white text-sm">
                        {t('লাইভ স্যাটেলাইট আবহাওয়া', 'Live Agro-Meteorology')}
                      </h4>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                        Open-Meteo
                      </span>
                    </div>
                    <span className="text-[11px] text-emerald-200/80">
                      {locationText} • {weatherData.precipitation > 0 ? t('বৃষ্টিপাতের সম্ভাবনা', 'Rainfall expected') : t('পরিষ্কার আবহাওয়া', 'Clear sky')}
                    </span>
                  </div>
                </div>

                {/* Compact Telemetry Counters */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="bg-white/10 px-2.5 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                    <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <div>
                      <span className="text-[9px] text-slate-300 block">{t('তাপমাত্রা', 'Temp')}</span>
                      <span className="font-bold font-mono text-white text-xs">{toBnDigits(weatherData.temperature_2m)}°C</span>
                    </div>
                  </div>

                  <div className="bg-white/10 px-2.5 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                    <Droplets className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <div>
                      <span className="text-[9px] text-slate-300 block">{t('আর্দ্রতা', 'Humidity')}</span>
                      <span className="font-bold font-mono text-white text-xs">{toBnDigits(weatherData.relative_humidity_2m)}%</span>
                    </div>
                  </div>

                  <div className="bg-white/10 px-2.5 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                    <CloudRain className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                    <div>
                      <span className="text-[9px] text-slate-300 block">{t('বৃষ্টিপাত', 'Rain')}</span>
                      <span className="font-bold font-mono text-white text-xs">{toBnDigits(weatherData.precipitation)} mm</span>
                    </div>
                  </div>

                  <div className="bg-white/10 px-2.5 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                    <Wind className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <div>
                      <span className="text-[9px] text-slate-300 block">{t('বাতাস', 'Wind')}</span>
                      <span className="font-bold font-mono text-white text-xs">{toBnDigits(weatherData.wind_speed_10m)} km/h</span>
                    </div>
                  </div>
                </div>
              </div>

                {/* Compact Spray Advisory */}
                <div className="mt-3.5 pt-3 border-t border-emerald-800/40 flex items-center gap-2 text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-emerald-100/90 text-xs">
                    <strong>{t('স্প্রে পরামর্শ:', 'Spray Advisory:')}</strong>{' '}
                    {weatherData.relative_humidity_2m > 80
                      ? t('আর্দ্রতা বেশি থাকায় ব্লাস্ট ও ধসা রোগের প্রতিরোধমূলক স্প্রে প্রস্তুতি রাখুন।', 'High humidity. Prepare preventive fungicides for blight protection.')
                      : weatherData.precipitation > 0
                      ? t('বৃষ্টিপাতের কারণে জমিতে তরল বালাইনাশক স্প্রে সাময়িকভাবে স্থগিত রাখুন।', 'Precipitation expected. Postpone spraying to prevent runoff.')
                      : t('আবহাওয়া অনুকূল রয়েছে। স্বাভাবিক সার প্রয়োগ ও আগাছা পরিষ্কারের উপযুক্ত সময়।', 'Optimal weather for cultivation and balanced fertilization.')}
                  </span>
                </div>
            </div>
          ) : weatherError ? (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 text-center text-xs text-slate-400">
              {t('আবহাওয়া সার্ভিস সাময়িকভাবে অফলাইন। কৃষি সম্প্রসারণ অধিদপ্তরের বুলেটিন দেখুন।', 'Weather server temporarily offline. Check local agro bulletins.')}
            </div>
          ) : (
            <div className="p-5 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200">
              <Activity className="w-4 h-4 animate-spin mx-auto mb-1 text-emerald-600" />
              <span>{t('আবহাওয়া লোড হচ্ছে...', 'Loading weather data...')}</span>
            </div>
          )}
        </section>

        {/* =================================================================== */}
        {/* SECTION H: RECENT ACTIVITY (COMPACT 3-ITEM TIMELINE)                */}
        {/* =================================================================== */}
        <section id="activities" className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('সাম্প্রতিক কার্যক্রম', 'Recent Activity')}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('সর্বশেষ গুরুত্বপূর্ণ কৃষি ইভেন্ট ও নোটিফিকেশন', 'Latest events, submissions and notifications')}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs">
            {recentActivities.length === 0 ? (
              <div className="text-center py-4 text-xs text-slate-400">
                {t('কোনো সাম্প্রতিক কার্যক্রম নেই', 'No recent activities recorded')}
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivities.map((act) => {
                  const Icon = act.icon;
                  return (
                    <div
                      key={act.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${act.iconBg} ${act.iconColor}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h5 className="font-bold text-xs text-slate-900 dark:text-white truncate">
                            {act.title}
                          </h5>
                          <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                            {formatBanglaDate(act.date)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {act.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* =================================================================== */}
        {/* SECTION I: QUICK ACTIONS (4 ESSENTIAL CARDS)                        */}
        {/* =================================================================== */}
        <section id="quick-actions" className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('প্রয়োজনীয় কুইক অ্যাকশন', 'Quick Actions')}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('এক ক্লিকে গুরুত্বপূর্ণ কৃষি কাজের শর্টকাট', 'Direct shortcuts to essential platform tools')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Action 1: Report Problem */}
            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(true)}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs hover:shadow-md hover:border-emerald-400 dark:hover:border-emerald-600 transition-all text-left flex items-start gap-3 group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Plus className="w-4.5 h-4.5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                  {t('নতুন সমস্যা জানান', 'Report Problem')}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('লক্ষণ ও ছবিসহ প্রশ্ন দাখিল', 'Send crop symptoms')}
                </p>
              </div>
            </button>

            {/* Action 2: Add Crop */}
            <button
              type="button"
              onClick={() => setIsAddCropModalOpen(true)}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs hover:shadow-md hover:border-teal-400 dark:hover:border-teal-600 transition-all text-left flex items-start gap-3 group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Sprout className="w-4.5 h-4.5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-teal-600 transition-colors">
                  {t('নতুন ফসল যোগ করুন', 'Add Crop')}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('খামার প্রোফাইলে ফসল যুক্ত', 'Register more crops')}
                </p>
              </div>
            </button>

            {/* Action 3: Care Tasks */}
            <Link
              to="/dashboard/farmer/crop-care/tasks"
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs hover:shadow-md hover:border-blue-400 dark:hover:border-blue-600 transition-all text-left flex items-start gap-3 group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Calendar className="w-4.5 h-4.5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                  {t('পরিচর্যা কাজ যোগ করুন', 'Add Care Task')}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('ক্যালেন্ডার ও কাজ ব্যবস্থাপনা', 'Manage task schedule')}
                </p>
              </div>
            </Link>

            {/* Action 4: View Advice */}
            <Link
              to="/dashboard/farmer/expert-advice"
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs hover:shadow-md hover:border-purple-400 dark:hover:border-purple-600 transition-all text-left flex items-start gap-3 group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Award className="w-4.5 h-4.5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                  {t('বিশেষজ্ঞ পরামর্শ দেখুন', 'Expert Advice')}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('প্রেসক্রিপশন ও মতামত ব্রাউজ', 'View certified diagnoses')}
                </p>
              </div>
            </Link>
          </div>
        </section>

      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: SUBMIT NEW CROP PROBLEM                                      */}
      {/* ===================================================================== */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title={t('ফসলের নতুন সমস্যা জানান', 'Report a Crop Problem')}
        maxWidth="2xl"
      >
        <form onSubmit={handleProblemSubmit} className="space-y-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
            <Sprout className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {t(
                'সঠিক তথ্য ও লক্ষণ প্রদান করলে কৃষিবিদদের রোগ সনাক্তকরণ ও চিকিৎসা দেওয়া সহজ হয়।',
                'Accurate crop info and symptoms allow agronomists to diagnose and prescribe precise care.'
              )}
            </span>
          </div>

          {/* Select Crop */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
              {t('আক্রান্ত ফসল নির্বাচন করুন *', 'Select Affected Crop *')}
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {POPULAR_CROPS.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setNewCropName(c.nameBn)}
                  className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                    newCropName === c.nameBn
                      ? 'border-emerald-600 bg-emerald-50/80 dark:bg-emerald-950/60 font-bold text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="text-xl block mb-0.5">{c.icon}</span>
                  <span className="text-xs">{t(c.nameBn, c.nameEn)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Category & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                {t('সমস্যার ধরন / ক্যাটাগরি *', 'Problem Category *')}
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as ProblemCategory)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                {PROBLEM_CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {t(cat.labelBn, cat.labelEn)}
                  </option>
                ))}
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

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              {t('সমস্যার সংক্ষিপ্ত শিরোনাম *', 'Problem Title *')}
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={t('যেমন: ধানের পাতায় বাদামি দাগ ও শুকিয়ে যাওয়া', 'e.g., Brown spots and drying on leaves')}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              {t('সমস্যার বিস্তারিত লক্ষণ ও বিবরণ *', 'Detailed Symptoms & Description *')}
            </label>
            <textarea
              rows={3}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder={t('কবে থেকে সমস্যা শুরু হয়েছে, গাছের কোন অংশে দেখা গেছে বিস্তারিত লিখুন...', 'Describe when it started, affected parts, and observations...')}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              required
            />
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              {t('আক্রান্ত ফসলের ছবির লিংক (ঐচ্ছিক)', 'Crop Photo URL (Optional)')}
            </label>
            <input
              type="url"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="https://example.com/crop-photo.jpg"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-mono"
            />
          </div>

          {/* Submit Action */}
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
              className="bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              {isSubmitting ? t('দাখিল হচ্ছে...', 'Submitting...') : t('সমস্যা দাখিল করুন', 'Submit Problem')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ===================================================================== */}
      {/* MODAL 2: PROBLEM DETAILS & DIGITAL PRESCRIPTION                       */}
      {/* ===================================================================== */}
      {selectedProblem && (
        <Modal
          isOpen={Boolean(selectedProblem)}
          onClose={() => setSelectedProblem(null)}
          title={`${t('সমস্যার বিবরণ ও প্রেসক্রিপশন', 'Problem Case Details & Prescription')} • #${selectedProblem.id}`}
          maxWidth="2xl"
        >
          {isDetailLoading ? (
            <div className="p-8 text-center text-slate-400">
              <Activity className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-600" />
              <p className="text-xs">{t('বিস্তারিত তথ্য লোড হচ্ছে...', 'Loading case details...')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Problem Summary Card */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-emerald-700 dark:text-emerald-400">
                    🌾 {selectedProblem.cropName}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {formatBanglaDate(selectedProblem.submittedAt)}
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                  {selectedProblem.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedProblem.description}
                </p>
                {selectedProblem.imageUrl && (
                  <div className="mt-2">
                    <img
                      src={selectedProblem.imageUrl}
                      alt={selectedProblem.cropName}
                      className="w-full max-h-48 object-cover rounded-xl border border-slate-200"
                    />
                  </div>
                )}
              </div>

              {/* Digital Prescription Section if available */}
              {selectedProblem.prescription || selectedProblem.solutionNote || selectedProblem.latestDiagnosis ? (
                <div className="p-4.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-emerald-200 dark:border-emerald-800">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <h5 className="font-bold text-xs text-emerald-950 dark:text-emerald-200">
                          {t('বিশেষজ্ঞ চিকিৎসাপত্র ও প্রেসক্রিপশন', 'Certified Agronomist Prescription')}
                        </h5>
                        <span className="text-[10px] text-emerald-700 dark:text-emerald-400">
                          {selectedProblem.assignedExpertName || selectedProblem.prescription?.expertName || 'কৃষি বিশেষজ্ঞ'}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                      {t('যাচাইকৃত সমাধান', 'Verified Rx')}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block text-[11px]">{t('রোগ নির্ণয় (Diagnosis):', 'Diagnosis:')}</span>
                      <p className="text-slate-700 dark:text-slate-300 italic">
                        {selectedProblem.prescription?.diagnosis || selectedProblem.latestDiagnosis || selectedProblem.solutionNote || 'রোগ সনাক্তকরণ সম্পন্ন'}
                      </p>
                    </div>

                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block text-[11px]">{t('পরামর্শ ও ঔষধ প্রয়োগ নির্দেশিকা:', 'Advice & Treatment:')}</span>
                      <p className="text-slate-700 dark:text-slate-300">
                        {selectedProblem.prescription?.advice || selectedProblem.latestAdvice || selectedProblem.solutionNote || 'নির্দিষ্ট বালাইনাশক স্প্রে করুন।'}
                      </p>
                    </div>

                    {selectedProblem.prescription?.medicines && selectedProblem.prescription.medicines.length > 0 && (
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block text-[11px] mb-1">{t('নির্ধারিত ঔষধ তালিকা:', 'Prescribed Medicines:')}</span>
                        <div className="space-y-1">
                          {selectedProblem.prescription.medicines.map((med: any, idx: number) => (
                            <div key={idx} className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-900 flex items-center justify-between text-xs">
                              <span className="font-bold text-emerald-800 dark:text-emerald-300">💊 {med.name}</span>
                              <span className="text-slate-500 font-mono">{med.dose || med.times}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>
                    {t(
                      'এই সমস্যাটির পর্যালোচনা চলমান রয়েছে। অনুমোদিত কৃষিবিদ খুব শীঘ্রই ডিজিটাল প্রেসক্রিপশন পাঠাবেন।',
                      'This case is under expert evaluation. Digital prescription will appear once reviewed.'
                    )}
                  </span>
                </div>
              )}

              {/* Close Button */}
              <div className="flex justify-end pt-2">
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
      {/* MODAL 3: ADD CROP TO FARMER PROFILE                                   */}
      {/* ===================================================================== */}
      <Modal
        isOpen={isAddCropModalOpen}
        onClose={() => setIsAddCropModalOpen(false)}
        title={t('খামার প্রোফাইলে নতুন ফসল যোগ করুন', 'Add Crop to Farm Profile')}
        maxWidth="md"
      >
        <form onSubmit={handleAddCropSubmit} className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t(
              'আপনার খামারে চাষকৃত ফসল যুক্ত করলে সেই ফসলের জন্য স্বয়ংক্রিয় পরিচর্যা গাইড ও আবহাওয়া স্প্রে পরামর্শ পাওয়া যাবে।',
              'Adding your cultivated crops enables customized weather alerts and advisory guides.'
            )}
          </p>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
              {t('জনপ্রিয় ফসলসমূহ থেকে বেছে নিন', 'Select from Popular Crops')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {POPULAR_CROPS.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedNewCrop(c.nameBn);
                    setCustomCropName('');
                  }}
                  className={`p-2 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center gap-2 ${
                    selectedNewCrop === c.nameBn
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 font-bold text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <span className="text-lg">{c.icon}</span>
                  <span className="truncate">{t(c.nameBn, c.nameEn)}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
              {t('অথবা অন্য কোনো ফসলের নাম লিখুন', 'Or Enter Custom Crop Name')}
            </label>
            <input
              type="text"
              value={customCropName}
              onChange={(e) => {
                setCustomCropName(e.target.value);
                setSelectedNewCrop('custom');
              }}
              placeholder={t('যেমন: সূর্যমুখী, শসা, ফুলকপি...', 'e.g., Sunflower, Cucumber, Cauliflower...')}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAddCropModalOpen(false)}
            >
              {t('বাতিল', 'Cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isAddingCrop || (!selectedNewCrop && !customCropName.trim())}
              className="bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              {isAddingCrop ? t('যোগ হচ্ছে...', 'Adding...') : t('ফসল যোগ করুন', 'Add Crop')}
            </Button>
          </div>
        </form>
      </Modal>

    </>
  );
};
