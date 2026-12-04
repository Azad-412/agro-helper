import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { cropCareApi, usersApi, cropsApi } from '../services/api';
import {
  Sprout,
  Calendar as CalendarIcon,
  Droplets,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  RefreshCw,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit2,
  Trash2,
  Layers,
  ArrowRight,
  Check,
  X,
  CloudRain,
  Sun,
  Wind,
  Thermometer,
  FileText,
  AlertCircle,
  TrendingUp,
  Activity,
  Bug,
  Compass,
  Building
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';

// Convert English digits to Bengali numerals
const toBnDigits = (num: number | string): string => {
  return num.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

// Format date into human-readable Bengali
const formatBanglaDate = (isoOrDateString?: string): string => {
  if (!isoOrDateString) return 'অনির্দিষ্ট';
  try {
    const d = new Date(isoOrDateString);
    if (isNaN(d.getTime())) return isoOrDateString;
    const monthsBn = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];
    return `${toBnDigits(d.getDate())} ${monthsBn[d.getMonth()]} ${toBnDigits(d.getFullYear())}`;
  } catch {
    return isoOrDateString;
  }
};

const formatShortDate = (isoOrDateString?: string): string => {
  if (!isoOrDateString) return 'অনির্দিষ্ট';
  try {
    const d = new Date(isoOrDateString);
    if (isNaN(d.getTime())) return isoOrDateString;
    const monthsBn = [
      'জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'
    ];
    return `${toBnDigits(d.getDate())} ${monthsBn[d.getMonth()]}`;
  } catch {
    return isoOrDateString;
  }
};

export const FarmerCropCarePage: React.FC = () => {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // Active Sub-Tab / View from URL path or query parameter
  const currentView = useMemo(() => {
    const p = location.pathname;
    const searchParams = new URLSearchParams(location.search);
    const tabParam = searchParams.get('tab');
    if (tabParam && ['calendar', 'irrigation', 'fertilizer', 'protection', 'tasks'].includes(tabParam)) {
      return tabParam;
    }
    if (p.endsWith('/calendar')) return 'calendar';
    if (p.endsWith('/irrigation')) return 'irrigation';
    if (p.endsWith('/fertilizer')) return 'fertilizer';
    if (p.endsWith('/protection')) return 'protection';
    if (p.endsWith('/tasks')) return 'tasks';
    return 'overview';
  }, [location.pathname, location.search]);

  // Master State
  const [activities, setActivities] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    todayCount: 0,
    completedCount: 0,
    pendingCount: 0,
    overdueCount: 0,
    inProgressCount: 0
  });
  const [registeredCrops, setRegisteredCrops] = useState<string[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Weather state (for irrigation advisory)
  const [weather, setWeather] = useState<{
    temp: number;
    humidity: number;
    rainProbability: number;
    windSpeed: number;
    conditionBn: string;
  } | null>(null);

  // Calendar State
  const [calendarViewMode, setCalendarViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [calendarCurrentDate, setCalendarCurrentDate] = useState(new Date());
  const [calendarActivityFilter, setCalendarActivityFilter] = useState<string>('all');
  const [calendarStatusFilter, setCalendarStatusFilter] = useState<string>('all');
  const [selectedDateForDetail, setSelectedDateForDetail] = useState<string>(new Date().toISOString().split('T')[0]);

  // Modals state
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<any | null>(null);
  const [selectedActivityDetail, setSelectedActivityDetail] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState<any | null>(null);

  // Form State
  const [formActivityType, setFormActivityType] = useState<string>('irrigation');
  const [formCropName, setFormCropName] = useState<string>('');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formScheduledDate, setFormScheduledDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [formScheduledTime, setFormScheduledTime] = useState<string>('সকাল ০৮:০০');
  const [formPriority, setFormPriority] = useState<string>('normal');
  const [formPlotName, setFormPlotName] = useState<string>('');
  const [formIrrigationMethod, setFormIrrigationMethod] = useState<string>('ফ্লাড সেচ (প্লাবন)');
  const [formWaterAmount, setFormWaterAmount] = useState<string>('২ ইঞ্চি');
  const [formDurationMinutes, setFormDurationMinutes] = useState<number>(60);
  const [formFertilizerName, setFormFertilizerName] = useState<string>('ইউরিয়া');
  const [formRecommendedAmount, setFormRecommendedAmount] = useState<string>('প্রতি শতকে ২৫০ গ্রাম');
  const [formAppliedAmount, setFormAppliedAmount] = useState<string>('');
  const [formFertilizerUnit, setFormFertilizerUnit] = useState<string>('কেজি');
  const [formPestName, setFormPestName] = useState<string>('');
  const [formRiskLevel, setFormRiskLevel] = useState<string>('medium');
  const [formPreventionNotes, setFormPreventionNotes] = useState<string>('');
  const [formNotes, setFormNotes] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  // Task Filter
  const [taskStatusFilter, setTaskStatusFilter] = useState<string>('all');
  const [taskPriorityFilter, setTaskPriorityFilter] = useState<string>('all');
  const [taskSearchQuery, setTaskSearchQuery] = useState<string>('');

  // Load registered crops from profile with rich fallback so modal form always has selectable crops
  useEffect(() => {
    const defaultCrops = ['ধান', 'গম', 'আলু', 'ভুট্টা', 'টমেটো', 'সরিষা'];
    const userCrops = user?.mainCrops;
    if (userCrops && Array.isArray(userCrops) && userCrops.length > 0) {
      setRegisteredCrops(userCrops);
      setFormCropName(prev => prev || userCrops[0]);
    } else {
      usersApi.getUserById(user?.id || '').then((res: any) => {
        const u = res?.user || res;
        if (u?.mainCrops && Array.isArray(u.mainCrops) && u.mainCrops.length > 0) {
          setRegisteredCrops(u.mainCrops);
          setFormCropName(prev => prev || u.mainCrops[0]);
        } else {
          setRegisteredCrops(defaultCrops);
          setFormCropName(prev => prev || defaultCrops[0]);
        }
      }).catch(() => {
        setRegisteredCrops(defaultCrops);
        setFormCropName(prev => prev || defaultCrops[0]);
      });
    }
  }, [user]);

  // Load Real Open-Meteo Weather for agricultural spray / irrigation check
  useEffect(() => {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=24.37&longitude=88.60&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&timezone=auto')
      .then(res => res.json())
      .then(data => {
        if (data?.current) {
          const cur = data.current;
          let cond = 'পরিষ্কার আবহাওয়া';
          if (cur.precipitation > 0) cond = 'বৃষ্টিপাতের সম্ভাবনা';
          else if (cur.relative_humidity_2m > 80) cond = 'অতিরিক্ত আর্দ্র / কুয়াশাচ্ছন্ন';
          else if (cur.wind_speed_10m > 18) cond = 'দমকা বাতাস';

          setWeather({
            temp: Math.round(cur.temperature_2m),
            humidity: Math.round(cur.relative_humidity_2m),
            rainProbability: cur.precipitation > 0 ? 80 : 15,
            windSpeed: Math.round(cur.wind_speed_10m),
            conditionBn: cond
          });
        }
      })
      .catch(() => {
        // Fallback or unavailable indicator
        setWeather(null);
      });
  }, []);

  // Fetch activities and stats
  const loadData = async () => {
    setIsLoading(true);
    try {
      const [acts, st] = await Promise.all([
        cropCareApi.getActivities({ cropName: selectedCrop }),
        cropCareApi.getStats(selectedCrop)
      ]);
      setActivities(acts || []);
      if (st) setStats(st);
    } catch (err: any) {
      showToast(err?.message || 'তথ্য লোড করা সম্ভব হয়নি', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedCrop]);

  // Open Create Modal
  const handleOpenCreateModal = (defaultType?: string, defaultDate?: string) => {
    setEditingActivity(null);
    setFormActivityType(defaultType || (currentView === 'irrigation' ? 'irrigation' : currentView === 'fertilizer' ? 'fertilizer' : currentView === 'protection' ? 'protection' : 'general_task'));
    setFormCropName((selectedCrop && selectedCrop !== 'all') ? selectedCrop : (registeredCrops[0] || 'ধান'));
    setFormTitle('');
    setFormDescription('');
    setFormScheduledDate(defaultDate || new Date().toISOString().split('T')[0]);
    setFormScheduledTime('সকাল ০৮:০০');
    setFormPriority('normal');
    setFormPlotName('');
    setFormIrrigationMethod('ফ্লাড সেচ (প্লাবন)');
    setFormWaterAmount('২ ইঞ্চি');
    setFormDurationMinutes(60);
    setFormFertilizerName('ইউরিয়া');
    setFormRecommendedAmount('প্রতি শতকে ২৫০ গ্রাম');
    setFormAppliedAmount('');
    setFormFertilizerUnit('কেজি');
    setFormPestName('');
    setFormRiskLevel('medium');
    setFormPreventionNotes('');
    setFormNotes('');
    setIsActivityModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (activity: any) => {
    setEditingActivity(activity);
    setFormActivityType(activity.activityType);
    setFormCropName(activity.cropName);
    setFormTitle(activity.title);
    setFormDescription(activity.description || '');
    setFormScheduledDate(activity.scheduledDate);
    setFormScheduledTime(activity.scheduledTime || 'সকাল ০৮:০০');
    setFormPriority(activity.priority || 'normal');
    setFormPlotName(activity.plotName || '');
    setFormIrrigationMethod(activity.irrigationMethod || 'ফ্লাড সেচ (প্লাবন)');
    setFormWaterAmount(activity.waterAmount || '');
    setFormDurationMinutes(activity.durationMinutes || 60);
    setFormFertilizerName(activity.fertilizerName || 'ইউরিয়া');
    setFormRecommendedAmount(activity.recommendedAmount || '');
    setFormAppliedAmount(activity.appliedAmount || '');
    setFormFertilizerUnit(activity.fertilizerUnit || 'কেজি');
    setFormPestName(activity.pestOrDiseaseName || '');
    setFormRiskLevel(activity.riskLevel || 'medium');
    setFormPreventionNotes(activity.preventionNotes || '');
    setFormNotes(activity.notes || '');
    setIsActivityModalOpen(true);
  };

  // Save Activity (Create or Update)
  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCropName || !formTitle.trim() || !formScheduledDate) {
      showToast(t('অনুগ্রহ করে প্রয়োজনীয় তথ্য পূরণ করুন', 'Please fill required fields'), 'error');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        cropName: formCropName,
        activityType: formActivityType,
        title: formTitle.trim(),
        description: formDescription.trim() || undefined,
        scheduledDate: formScheduledDate,
        scheduledTime: formScheduledTime || undefined,
        priority: formPriority,
        plotName: formPlotName.trim() || undefined,
        irrigationMethod: formActivityType === 'irrigation' ? formIrrigationMethod : undefined,
        waterAmount: formActivityType === 'irrigation' ? formWaterAmount : undefined,
        durationMinutes: formActivityType === 'irrigation' ? Number(formDurationMinutes) : undefined,
        fertilizerName: formActivityType === 'fertilizer' ? formFertilizerName : undefined,
        recommendedAmount: formActivityType === 'fertilizer' ? formRecommendedAmount : undefined,
        appliedAmount: formActivityType === 'fertilizer' ? formAppliedAmount : undefined,
        fertilizerUnit: formActivityType === 'fertilizer' ? formFertilizerUnit : undefined,
        pestOrDiseaseName: formActivityType === 'protection' || formActivityType === 'inspection' ? formPestName : undefined,
        riskLevel: formActivityType === 'protection' || formActivityType === 'inspection' ? formRiskLevel : undefined,
        preventionNotes: formActivityType === 'protection' ? formPreventionNotes : undefined,
        notes: formNotes.trim() || undefined
      };

      if (editingActivity) {
        await cropCareApi.updateActivity(editingActivity.id, payload);
        showToast(t('কার্যক্রম সফলভাবে আপডেট করা হয়েছে', 'Activity successfully updated'), 'success');
      } else {
        await cropCareApi.createActivity(payload);
        showToast(t('নতুন পরিচর্যা কার্যক্রম সফলভাবে শিডিউল করা হয়েছে', 'Care activity scheduled successfully'), 'success');
      }

      setIsActivityModalOpen(false);
      if (selectedCrop !== 'all' && formCropName !== selectedCrop) {
        setSelectedCrop('all');
      } else {
        loadData();
      }
    } catch (err: any) {
      showToast(err?.message || 'সংরক্ষণ ব্যর্থ হয়েছে', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle or Update Status
  const handleToggleStatus = async (activity: any, targetStatus?: string) => {
    const newStatus = targetStatus || (activity.status === 'completed' ? 'pending' : 'completed');
    try {
      await cropCareApi.updateStatus(activity.id, newStatus);
      showToast(
        newStatus === 'completed'
          ? t('কার্যক্রমটি সম্পন্ন হিসেবে চিহ্নিত করা হয়েছে!', 'Marked as completed!')
          : t('কার্যক্রমটি পুনরায় অপেক্ষমাণ করা হয়েছে', 'Marked as pending'),
        'success'
      );
      loadData();
      if (selectedActivityDetail?.id === activity.id) {
        setSelectedActivityDetail({ ...selectedActivityDetail, status: newStatus });
      }
    } catch (err: any) {
      showToast(err?.message || 'স্ট্যাটাস আপডেট ব্যর্থ হয়েছে', 'error');
    }
  };

  // Delete Activity
  const handleDeleteActivity = async () => {
    if (!activityToDelete) return;
    setIsDeleting(true);
    try {
      await cropCareApi.deleteActivity(activityToDelete.id);
      showToast(t('কার্যক্রমটি সফলভাবে মুছে ফেলা হয়েছে', 'Activity deleted successfully'), 'success');
      setActivityToDelete(null);
      setSelectedActivityDetail(null);
      loadData();
    } catch (err: any) {
      showToast(err?.message || 'মুছে ফেলতে ব্যর্থ হয়েছে', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Helper Labels & Colors
  const getActivityBadge = (type: string) => {
    switch (type) {
      case 'irrigation':
        return { label: t('সেচ কার্যক্রম', 'Irrigation'), icon: Droplets, bg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800' };
      case 'fertilizer':
        return { label: t('সার ও পুষ্টি', 'Fertilizer'), icon: Sparkles, bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-200 dark:border-amber-800' };
      case 'protection':
      case 'inspection':
        return { label: t('রোগবালাই প্রতিরোধ', 'Protection'), icon: ShieldCheck, bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-200 dark:border-rose-800' };
      case 'weed_management':
        return { label: t('আগাছা দমন', 'Weed Control'), icon: Sprout, bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' };
      case 'harvest':
        return { label: t('ফসল সংগ্রহ', 'Harvest'), icon: CheckCircle2, bg: 'bg-teal-100 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300 border border-teal-200 dark:border-teal-800' };
      default:
        return { label: t('সাধারণ করণীয়', 'General Task'), icon: CheckCircle2, bg: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700' };
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return { label: t('সম্পন্ন', 'Completed'), icon: CheckCircle2, bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300' };
      case 'in-progress':
        return { label: t('চলমান', 'In Progress'), icon: Activity, bg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300' };
      case 'overdue':
        return { label: t('বিলম্বিত / বাকি', 'Overdue'), icon: AlertTriangle, bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300' };
      default:
        return { label: t('অপেক্ষমাণ', 'Pending'), icon: Clock, bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300' };
    }
  };

  // Calendar Helpers
  const year = calendarCurrentDate.getFullYear();
  const month = calendarCurrentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const monthNamesBn = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const prevMonth = () => {
    setCalendarCurrentDate(new Date(year, month - 1, 1));
  };
  const nextMonth = () => {
    setCalendarCurrentDate(new Date(year, month + 1, 1));
  };
  const goToToday = () => {
    setCalendarCurrentDate(new Date());
    setSelectedDateForDetail(new Date().toISOString().split('T')[0]);
  };

  // Group activities by date
  const activitiesByDate = useMemo(() => {
    const map: { [dateStr: string]: any[] } = {};
    activities.forEach((act) => {
      if (calendarActivityFilter !== 'all' && act.activityType !== calendarActivityFilter) return;
      if (calendarStatusFilter !== 'all' && act.status !== calendarStatusFilter) return;
      if (!map[act.scheduledDate]) {
        map[act.scheduledDate] = [];
      }
      map[act.scheduledDate].push(act);
    });
    return map;
  }, [activities, calendarActivityFilter, calendarStatusFilter]);

  // Today, Upcoming, and Overdue lists for Overview View
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = activities.filter(a => a.scheduledDate === todayStr);
  const overdueTasks = activities.filter(a => a.status === 'overdue' || (a.status === 'pending' && a.scheduledDate < todayStr));
  const upcomingTasks = activities.filter(a => a.scheduledDate > todayStr && a.status !== 'completed').slice(0, 5);
  const recentCompleted = activities.filter(a => a.status === 'completed').slice(0, 4);

  // Irrigation specific list
  const irrigationList = activities.filter(a => a.activityType === 'irrigation');
  // Fertilizer specific list
  const fertilizerList = activities.filter(a => a.activityType === 'fertilizer');
  // Protection specific list
  const protectionList = activities.filter(a => a.activityType === 'protection' || a.activityType === 'inspection');
  // Tasks list
  const taskList = useMemo(() => {
    return activities.filter(a => {
      if (taskStatusFilter !== 'all' && a.status !== taskStatusFilter) return false;
      if (taskPriorityFilter !== 'all' && a.priority !== taskPriorityFilter) return false;
      if (taskSearchQuery.trim()) {
        const q = taskSearchQuery.toLowerCase();
        return a.title.toLowerCase().includes(q) || (a.description || '').toLowerCase().includes(q) || a.cropName.toLowerCase().includes(q);
      }
      return true;
    });
  }, [activities, taskStatusFilter, taskPriorityFilter, taskSearchQuery]);

  // Agronomy Guidance Tips (Tailored to selected crop)
  const agronomyGuidance = useMemo(() => {
    const targetCrop = selectedCrop === 'all' ? (registeredCrops[0] || 'ধান') : selectedCrop;
    if (targetCrop.includes('ধান')) {
      return {
        crop: 'ধান (Rice)',
        irrigationTip: 'শিষ বের হওয়া ও দানায় দুধ আসার সময় জমিতে ২-৩ ইঞ্চি পানি ধরে রাখুন। অতিরিক্ত বা অপর্যাপ্ত পানি ফলন কমিয়ে দেয়।',
        fertilizerTip: 'ইউরিয়া সার সমান ৩ কিস্তিতে (চারা রোপণের ১৫-২০ দিন পর, কুশি গজানোর সময় এবং থোর আসার আগে) উপরি প্রয়োগ করুন।',
        protectionTip: 'কুয়াশা ও মেঘলা আবহাওয়ায় ব্লাস্ট রোগ ও বাদামি ঘাসফড়িং আক্রমণের ঝুঁকি বাড়ে। নিয়মিত বিল বা ডাল পর্যবেক্ষণ করুন।'
      };
    }
    if (targetCrop.includes('আলু')) {
      return {
        crop: 'আলু (Potato)',
        irrigationTip: 'গাছ গজানোর ২০-২৫ দিন পর ১ম হালকা সেচ দিন। আলু বড় হওয়ার সময় জমিতে পর্যাপ্ত জো বজায় রাখুন, তবে পানি জমতে দেবেন না।',
        fertilizerTip: 'ইউরিয়া ও পটাশ সার ভেলি বাঁধার সময় শেষ কিস্তিতে দিন। বোরন ও জিংক অভাব দেখা দিলে অনুমোদিত স্প্রে করুন।',
        protectionTip: 'টানা কুয়াশা থাকলে নাবি ধসা (Late Blight) রোগের চরম ঝুঁকি থাকে। অগ্রিম প্রতিরোধক হিসেবে রিভার্স বা ম্যানকোজেব নির্দেশিকা অনুসরণ করুন।'
      };
    }
    if (targetCrop.includes('গম')) {
      return {
        crop: 'গম (Wheat)',
        irrigationTip: 'বপনের ১৭-২১ দিনের মাথায় (প্রথম শিকড় বের হওয়ার সময়) অত্যন্ত জরুরি ১ম সেচ দিন। শিষ আসার সময় ২য় সেচ দিন।',
        fertilizerTip: 'ইউরিয়ার অর্ধেক এবং সমস্ত টিএসপি, এমওপি, জিপসাম জমি তৈরির সময় দিন। বাকি ইউরিয়া ১ম সেচের সময় দিন।',
        protectionTip: 'পাতার মরিচা ও ব্লাস্ট রোগের আক্রমণ প্রতিরোধে নিয়মিত জমির পাতা পরীক্ষা করুন।'
      };
    }
    return {
      crop: targetCrop,
      irrigationTip: 'মাটির আর্দ্রতা পরীক্ষা করে নিয়মিত পরিমিত সেচ দিন। বৃষ্টির সম্ভাবনা থাকলে সেচ সাময়িক স্থগিত রাখুন।',
      fertilizerTip: 'সুষম সার প্রয়োগ নিশ্চিত করুন। ফসল বাড়ন্ত অবস্থায় নাইট্রোজেন এবং ফুল ও ফল ধারণে পটাশ সার জরুরি।',
      protectionTip: 'সকালবেলা বা বিকালে ফসলের পাতা ও কাণ্ড নিবিড়ভাবে পর্যবেক্ষণ করুন। কোনো পোকা বা দাগ দেখলে দ্রুত নোট রাখুন।'
    };
  }, [selectedCrop, registeredCrops]);

  return (
    <>
      <div className="space-y-6 sm:space-y-8 pb-12">

        {/* =================================================================== */}
        {/* 1. TOP HEADER & CROP SELECTOR                                       */}
        {/* =================================================================== */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
                {t('কৃষি ক্যালেন্ডার ও স্মার্ট পরিচর্যা', 'Smart Agronomy & Crop Planning')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t('ফসল পরিচর্যা পরিকল্পনা', 'Crop Care Planning')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
              {t('আপনার নিবন্ধিত ফসলের পরিচর্যা, সেচ, সার প্রয়োগ ও কৃষিকাজের সময়সূচি এক জায়গা থেকে পরিচালনা করুন।', 'Manage your registered crops care, irrigation, fertilization and agricultural activity schedule from one place.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Crop Selector */}
            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 shadow-2xs">
              <Sprout className="w-4 h-4 text-emerald-600" />
              <select
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                className="text-xs font-bold bg-transparent text-slate-900 dark:text-white focus:outline-hidden cursor-pointer"
              >
                <option value="all">{t('সকল নিবন্ধিত ফসল (All Crops)', 'All Registered Crops')}</option>
                {registeredCrops.map(c => (
                  <option key={c} value={c}>🌾 {c}</option>
                ))}
              </select>
            </div>

            {/* Refresh */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadData}
              disabled={isLoading}
              className="text-xs border-slate-200 dark:border-slate-700"
              title={t('তাজা করুন', 'Refresh')}
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : 'text-slate-600 dark:text-slate-300'}`} />
            </Button>

            {/* Add Activity Button */}
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => handleOpenCreateModal()}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-700/20"
            >
              <Plus className="w-4 h-4" />
              <span>{t('নতুন কার্যক্রম যুক্ত করুন', 'Add Activity')}</span>
            </Button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 2. SUB-NAVIGATION TABS (URL SYNCHRONIZED)                            */}
        {/* =================================================================== */}
        <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 min-w-max pb-2">
            {[
              { path: '/dashboard/farmer/crop-care', key: 'overview', labelBn: 'পরিচর্যা ড্যাশবোর্ড', labelEn: 'Care Dashboard', icon: Sprout },
              { path: '/dashboard/farmer/crop-care/calendar', key: 'calendar', labelBn: 'পরিচর্যা ক্যালেন্ডার', labelEn: 'Care Calendar', icon: CalendarIcon },
              { path: '/dashboard/farmer/crop-care/irrigation', key: 'irrigation', labelBn: 'সেচ ব্যবস্থাপনা', labelEn: 'Irrigation', icon: Droplets },
              { path: '/dashboard/farmer/crop-care/fertilizer', key: 'fertilizer', labelBn: 'সার ও পুষ্টি ব্যবস্থাপনা', labelEn: 'Fertilizers', icon: Sparkles },
              { path: '/dashboard/farmer/crop-care/protection', key: 'protection', labelBn: 'রোগবালাই প্রতিরোধ', labelEn: 'Crop Protection', icon: ShieldCheck },
              { path: '/dashboard/farmer/crop-care/tasks', key: 'tasks', labelBn: 'কাজের তালিকা', labelEn: 'Task List', icon: CheckCircle2 }
            ].map((tab) => {
              const isActive = currentView === tab.key;
              const TabIcon = tab.icon;
              return (
                <Link
                  key={tab.key}
                  to={tab.path}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <TabIcon className="w-4 h-4" />
                  <span>{language === 'bn' ? tab.labelBn : tab.labelEn}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* =================================================================== */}
        {/* 3. FOUR REAL STATS CARDS                                            */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* 1. Total */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-emerald-500 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {t('নিবন্ধিত রেকর্ড', 'All Activities')}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('মোট পরিচর্যা কার্যক্রম', 'Total Care Activities')}
            </p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {toBnDigits(stats.total)} <span className="text-xs font-normal text-slate-500">টি</span>
            </h3>
          </div>

          {/* 2. Today */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-amber-500 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                {t('আজকের করণীয়', 'Today')}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('আজকের নির্ধারিত কাজ', 'Today Scheduled')}
            </p>
            <h3 className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
              {toBnDigits(stats.todayCount)} <span className="text-xs font-normal text-slate-500">টি</span>
            </h3>
          </div>

          {/* 3. Completed */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-emerald-500 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                {t('সফলভাবে সম্পন্ন', 'Done')}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('সম্পন্ন কার্যক্রম', 'Completed Tasks')}
            </p>
            <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {toBnDigits(stats.completedCount)} <span className="text-xs font-normal text-slate-500">টি</span>
            </h3>
          </div>

          {/* 4. Overdue & Remaining */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-rose-500 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 flex items-center justify-center font-bold">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300">
                {t('বাকি ও বিলম্বিত', 'Pending')}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('বাকি কার্যক্রম', 'Pending & Overdue')}
            </p>
            <h3 className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
              {toBnDigits(stats.pendingCount + stats.overdueCount)} <span className="text-xs font-normal text-slate-500">টি</span>
            </h3>
          </div>
        </div>

        {/* =================================================================== */}
        {/* VIEW 1: DASHBOARD OVERVIEW                                          */}
        {/* =================================================================== */}
        {currentView === 'overview' && (
          <div className="space-y-6">
            
            {/* Today's Tasks & Weather Advisory Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Left 2 Cols: Today's Tasks */}
              <div className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-600" />
                    <span>{t('আজকের করণীয় কার্যক্রম', 'Today\'s Scheduled Agricultural Activities')}</span>
                  </h3>
                  <span className="text-xs font-bold text-slate-500">
                    {formatBanglaDate(todayStr)}
                  </span>
                </div>

                {todayTasks.length === 0 ? (
                  <div className="p-8 text-center rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {t('আজকে কোনো নির্ধারিত কাজ বাকি নেই!', 'No activities scheduled for today!')}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {t('আসন্ন সময়সূচি দেখতে ক্যালেন্ডার ব্রাউজ করুন অথবা নতুন কাজ যুক্ত করুন।', 'Browse the calendar for upcoming schedules or add a new activity.')}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {todayTasks.map((task) => {
                      const badge = getActivityBadge(task.activityType);
                      const BadgeIcon = badge.icon;
                      const isCompleted = task.status === 'completed';

                      return (
                        <div
                          key={task.id}
                          className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                            isCompleted
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900 opacity-80'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-emerald-400'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(task)}
                              className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                                isCompleted
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500'
                              }`}
                              title={isCompleted ? t('অসম্পন্ন করুন', 'Mark pending') : t('সম্পন্ন করুন', 'Mark completed')}
                            >
                              {isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
                            </button>

                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300">
                                  🌾 {task.cropName}
                                </span>
                                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${badge.bg} flex items-center gap-1`}>
                                  <BadgeIcon className="w-2.5 h-2.5" />
                                  <span>{badge.label}</span>
                                </span>
                              </div>
                              <h4 className={`text-xs font-bold mt-0.5 ${isCompleted ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                                {task.title}
                              </h4>
                              {task.description && (
                                <p className="text-[11px] text-slate-500 line-clamp-1">{task.description}</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedActivityDetail(task)}
                              className="text-xs px-2.5 py-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Col: Live Weather Context & Agronomy Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-950 text-white shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-emerald-700/50 pb-2.5">
                  <div className="flex items-center gap-2">
                    <CloudRain className="w-5 h-5 text-emerald-300" />
                    <span className="font-bold text-xs uppercase tracking-wider text-emerald-200">
                      {t('কৃষি আবহাওয়া সতর্কতা', 'Agricultural Weather Alert')}
                    </span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                    {t('লাইভ মেট্রিক্স', 'Live Data')}
                  </span>
                </div>

                {weather ? (
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-3xl font-black">{toBnDigits(weather.temp)}°C</span>
                        <p className="text-xs text-emerald-200 mt-0.5">{weather.conditionBn}</p>
                      </div>
                      <Sun className="w-8 h-8 text-amber-300" />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-emerald-700/40 text-xs">
                      <div>
                        <span className="text-[10px] text-emerald-300 block">{t('বাতাসের আর্দ্রতা', 'Humidity')}</span>
                        <span className="font-bold">{toBnDigits(weather.humidity)}%</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-emerald-300 block">{t('বৃষ্টির সম্ভাবনা', 'Rain Chance')}</span>
                        <span className="font-bold">{toBnDigits(weather.rainProbability)}%</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-700/50 text-[11px] leading-relaxed text-emerald-100">
                      💡 {weather.rainProbability > 50
                        ? t('আজ বৃষ্টিপাতের সম্ভাবনা রয়েছে। সেচ ও সার প্রয়োগ স্থগিত রাখা বুদ্ধিমানের কাজ হবে।', 'Rain expected today. Defer irrigation and fertilizer spraying.')
                        : t('আবহাওয়া অনুকূলে রয়েছে। পরিকল্পিত সেচ ও সার প্রয়োগ কাজ সম্পন্ন করতে পারেন।', 'Weather is favorable for scheduled irrigation and field activities.')}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 text-emerald-200 text-xs space-y-2">
                    <CloudRain className="w-8 h-8 mx-auto opacity-70" />
                    <p>{t('আবহাওয়া সংক্রান্ত তথ্য এই মুহূর্তে লোড হচ্ছে...', 'Loading live agricultural meteorological data...')}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Overdue Tasks Alert (if any) */}
            {overdueTasks.length > 0 && (
              <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>{t('বিলম্বিত কৃষি কার্যক্রম (অবিলম্বে সম্পন্ন করা প্রয়োজন)', 'Overdue Agricultural Activities - Immediate Attention Required')}</span>
                  </h4>
                  <span className="text-xs font-mono font-bold text-rose-600">
                    {toBnDigits(overdueTasks.length)} {t('টি বাকি', 'Pending')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {overdueTasks.slice(0, 3).map(task => (
                    <div key={task.id} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-rose-600">🌾 {task.cropName} • {formatShortDate(task.scheduledDate)}</span>
                        <p className="font-bold text-slate-900 dark:text-white line-clamp-1">{task.title}</p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleStatus(task, 'completed')}
                        className="text-[11px] px-2 py-1 text-emerald-700 border-emerald-300"
                      >
                        {t('সম্পন্ন', 'Done')}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Crop Specific Agronomy Guidance */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>{t('ফসলের বৈজ্ঞানিক পরিচর্যা গাইডলাইন', 'Crop Agronomy & Best Practices')} • {agronomyGuidance.crop}</span>
                </h3>
                <Link to="/crops" className="text-xs text-emerald-800 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1">
                  <span>{t('সম্পূর্ণ ক্যাটালগ', 'Advisory Catalog')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 space-y-1.5">
                  <div className="flex items-center gap-2 text-blue-800 dark:text-blue-300 font-bold text-xs">
                    <Droplets className="w-4 h-4" />
                    <span>{t('সেচ পরামর্শ', 'Irrigation Guidance')}</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {agronomyGuidance.irrigationTip}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 space-y-1.5">
                  <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-xs">
                    <Sparkles className="w-4 h-4" />
                    <span>{t('সার ও পুষ্টি পরামর্শ', 'Fertilizer Guidance')}</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {agronomyGuidance.fertilizerTip}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 space-y-1.5">
                  <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-bold text-xs">
                    <ShieldCheck className="w-4 h-4" />
                    <span>{t('বালাই ও রোগ সতর্কতা', 'Protection Guidance')}</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {agronomyGuidance.protectionTip}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => handleOpenCreateModal('irrigation')}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 shadow-2xs text-left cursor-pointer transition-all"
              >
                <Droplets className="w-6 h-6 text-blue-600 mb-2" />
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">{t('সেচ শিডিউল করুন', 'Schedule Irrigation')}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{t('পানি দেওয়ার সময় নির্ধারণ', 'Plan watering')}</p>
              </button>

              <button
                type="button"
                onClick={() => handleOpenCreateModal('fertilizer')}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 shadow-2xs text-left cursor-pointer transition-all"
              >
                <Sparkles className="w-6 h-6 text-amber-600 mb-2" />
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">{t('সার প্রয়োগ যোগ করুন', 'Add Fertilizer')}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{t('সুষম পুষ্টি প্রয়োগ', 'Nutrient planning')}</p>
              </button>

              <button
                type="button"
                onClick={() => handleOpenCreateModal('protection')}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-rose-500 shadow-2xs text-left cursor-pointer transition-all"
              >
                <ShieldCheck className="w-6 h-6 text-rose-600 mb-2" />
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">{t('বালাই নিরীক্ষা শিডিউল', 'Pest Inspection')}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{t('মাঠ পর্যবেক্ষণ লগ', 'Field check')}</p>
              </button>

              <button
                type="button"
                onClick={() => handleOpenCreateModal('general_task')}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 shadow-2xs text-left cursor-pointer transition-all"
              >
                <CheckCircle2 className="w-6 h-6 text-emerald-600 mb-2" />
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">{t('নতুন কাজ যোগ করুন', 'Add General Task')}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{t('নিড়ানি ও পরিচর্যা', 'Weed & weeding')}</p>
              </button>
            </div>

          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 2: INTERACTIVE CALENDAR                                        */}
        {/* =================================================================== */}
        {currentView === 'calendar' && (
          <div className="space-y-4">
            {/* Calendar Controls */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={prevMonth}
                    className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-bold text-xs px-2 text-slate-900 dark:text-white min-w-[120px] text-center">
                    {language === 'bn' ? monthNamesBn[month] : monthNamesEn[month]} {toBnDigits(year)}
                  </span>
                  <button
                    type="button"
                    onClick={nextMonth}
                    className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={goToToday}
                  className="text-xs font-bold"
                >
                  {t('আজ (Today)', 'Today')}
                </Button>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={calendarActivityFilter}
                  onChange={(e) => setCalendarActivityFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                >
                  <option value="all">{t('সকল কার্যক্রম (All Types)', 'All Activity Types')}</option>
                  <option value="irrigation">{t('সেচ কার্যক্রম', 'Irrigation')}</option>
                  <option value="fertilizer">{t('সার প্রয়োগ', 'Fertilizer')}</option>
                  <option value="protection">{t('রোগবালাই প্রতিরোধ', 'Protection')}</option>
                  <option value="inspection">{t('ফসল নিরীক্ষা', 'Inspection')}</option>
                  <option value="general_task">{t('সাধারণ কাজ', 'General Task')}</option>
                </select>

                <select
                  value={calendarStatusFilter}
                  onChange={(e) => setCalendarStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                >
                  <option value="all">{t('সকল অবস্থা', 'All Status')}</option>
                  <option value="pending">{t('অপেক্ষমাণ', 'Pending')}</option>
                  <option value="completed">{t('সম্পন্ন', 'Completed')}</option>
                  <option value="overdue">{t('বিলম্বিত', 'Overdue')}</option>
                </select>
              </div>
            </div>

            {/* Monthly Calendar Grid */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
              {/* Day headers */}
              <div className="grid grid-cols-7 bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800 text-center text-[11px] font-bold text-slate-600 dark:text-slate-400 py-2.5">
                <span>{t('রবি', 'Sun')}</span>
                <span>{t('সোম', 'Mon')}</span>
                <span>{t('মঙ্গল', 'Tue')}</span>
                <span>{t('বুধ', 'Wed')}</span>
                <span>{t('বৃহঃ', 'Thu')}</span>
                <span>{t('শুক্র', 'Fri')}</span>
                <span>{t('শনি', 'Sat')}</span>
              </div>

              {/* Day cells */}
              <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800/80">
                {/* Empty cells before month start */}
                {Array.from({ length: firstDayIndex }).map((_, i) => (
                  <div key={`empty-${i}`} className="min-h-[90px] bg-slate-50/30 dark:bg-slate-950/20 p-1" />
                ))}

                {/* Actual Month Days */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                  const dayActivities = activitiesByDate[dateStr] || [];
                  const isToday = dateStr === todayStr;
                  const isSelected = dateStr === selectedDateForDetail;

                  return (
                    <div
                      key={dateStr}
                      onClick={() => setSelectedDateForDetail(dateStr)}
                      className={`min-h-[95px] sm:min-h-[110px] p-1.5 transition-colors cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/40 ring-2 ring-emerald-500/50'
                          : isToday
                          ? 'bg-amber-50/40 dark:bg-amber-950/20'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          isToday
                            ? 'bg-emerald-600 text-white'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}>
                          {toBnDigits(dayNum)}
                        </span>

                        {dayActivities.length > 0 && (
                          <span className="text-[9px] font-mono font-bold text-slate-400">
                            {toBnDigits(dayActivities.length)}
                          </span>
                        )}
                      </div>

                      {/* Event chips */}
                      <div className="space-y-1 mt-1 overflow-hidden">
                        {dayActivities.slice(0, 2).map((act) => {
                          const isDone = act.status === 'completed';
                          return (
                            <div
                              key={act.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedActivityDetail(act);
                              }}
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded truncate ${
                                isDone
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 line-through'
                                  : act.activityType === 'irrigation'
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                  : act.activityType === 'fertilizer'
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                  : act.activityType === 'protection'
                                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                  : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                              }`}
                            >
                              {act.title}
                            </div>
                          );
                        })}
                        {dayActivities.length > 2 && (
                          <span className="text-[9px] text-slate-400 block text-right font-medium">
                            +{toBnDigits(dayActivities.length - 2)} {t('আরও', 'more')}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Date Details Panel */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-emerald-600" />
                  <span>{formatBanglaDate(selectedDateForDetail)} {t('এর নির্ধারিত কার্যক্রম', 'Scheduled Activities')}</span>
                </h4>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenCreateModal('general_task', selectedDateForDetail)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2.5 py-1"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  {t('কার্যক্রম যোগ করুন', 'Add Activity')}
                </Button>
              </div>

              {(!activitiesByDate[selectedDateForDetail] || activitiesByDate[selectedDateForDetail].length === 0) ? (
                <p className="text-xs text-slate-500 py-3 text-center">
                  {t('এই তারিখে কোনো কার্যক্রম নির্ধারিত নেই। নতুন কার্যক্রম যুক্ত করতে পারেন।', 'No activities scheduled for this date. Click above to add one.')}
                </p>
              ) : (
                <div className="space-y-2">
                  {activitiesByDate[selectedDateForDetail].map(act => (
                    <div
                      key={act.id}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(act)}
                          className={`w-5 h-5 rounded flex items-center justify-center border cursor-pointer ${
                            act.status === 'completed'
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300'
                          }`}
                        >
                          {act.status === 'completed' && <Check className="w-3.5 h-3.5" />}
                        </button>
                        <div>
                          <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400">🌾 {act.cropName}</span>
                          <h5 className={`font-bold ${act.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                            {act.title}
                          </h5>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedActivityDetail(act)}
                          className="text-xs px-2 py-1"
                        >
                          {t('বিস্তারিত', 'View')}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 3: IRRIGATION MANAGEMENT                                       */}
        {/* =================================================================== */}
        {currentView === 'irrigation' && (
          <div className="space-y-5">
            {/* Summary Banner */}
            <div className="p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-blue-950 dark:text-blue-100 flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-blue-600" />
                  <span>{t('স্মার্ট সেচ ব্যবস্থাপনা ও শিডিউল', 'Smart Irrigation & Water Management')}</span>
                </h3>
                <p className="text-xs text-blue-800 dark:text-blue-300">
                  {t('মাটির আর্দ্রতা ও আবহাওয়ার পূর্বাভাস মিলিয়ে জমিতে সঠিক সময়ে সুষম সেচ নিশ্চিত করুন।', 'Ensure timely, adequate irrigation based on soil moisture and rain forecasts.')}
                </p>
              </div>

              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => handleOpenCreateModal('irrigation')}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                {t('নতুন সেচ শিডিউল', 'Schedule Irrigation')}
              </Button>
            </div>

            {/* Irrigation Records Table */}
            <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                  {t('সেচ কার্যক্রম তালিকা ও ইতিহাস', 'Irrigation Schedules & History')}
                </h4>
                <span className="text-xs font-mono text-slate-500">
                  {toBnDigits(irrigationList.length)} {t('টি রেকর্ড', 'records')}
                </span>
              </div>

              {irrigationList.length === 0 ? (
                <div className="p-8 text-center text-slate-400 space-y-2">
                  <Droplets className="w-8 h-8 mx-auto opacity-50" />
                  <p className="text-xs">{t('কোনো সেচ কার্যক্রম নির্ধারিত নেই', 'No irrigation schedules recorded')}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 uppercase">
                        <th className="py-3 px-4">{t('ফসল ও প্লট', 'Crop & Plot')}</th>
                        <th className="py-3 px-4">{t('শিরোনাম ও তারিখ', 'Title & Date')}</th>
                        <th className="py-3 px-4">{t('সেচ পদ্ধতি', 'Method')}</th>
                        <th className="py-3 px-4">{t('পানির পরিমাণ / সময়', 'Amount / Duration')}</th>
                        <th className="py-3 px-4">{t('অবস্থা', 'Status')}</th>
                        <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {irrigationList.map(item => {
                        const statusBadge = getStatusBadge(item.status);
                        const isDone = item.status === 'completed';
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="py-3 px-4">
                              <span className="font-bold text-emerald-800 dark:text-emerald-400 block">🌾 {item.cropName}</span>
                              <span className="text-[10px] text-slate-400">{item.plotName || t('প্রধান মাঠ', 'Main Plot')}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-bold text-slate-900 dark:text-white block">{item.title}</span>
                              <span className="text-[10px] text-slate-500 font-mono">{formatBanglaDate(item.scheduledDate)}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-semibold text-slate-700 dark:text-slate-300">{item.irrigationMethod || 'প্লাবন সেচ'}</span>
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px]">
                              {item.waterAmount || '২ ইঞ্চি'} {item.durationMinutes ? `(${toBnDigits(item.durationMinutes)} মিনিট)` : ''}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadge.bg}`}>
                                {statusBadge.label}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleToggleStatus(item)}
                                  className={`text-xs px-2 py-1 ${isDone ? 'text-amber-700' : 'text-emerald-700'}`}
                                >
                                  {isDone ? t('পুনরায় চালু', 'Undo') : t('সম্পন্ন', 'Done')}
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleOpenEditModal(item)}
                                  className="text-xs px-2 py-1"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setActivityToDelete(item)}
                                  className="text-xs px-2 py-1 text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 4: FERTILIZER & NUTRIENT MANAGEMENT                            */}
        {/* =================================================================== */}
        {currentView === 'fertilizer' && (
          <div className="space-y-5">
            {/* Header Banner */}
            <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-amber-950 dark:text-amber-100 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-600" />
                  <span>{t('সার ও পুষ্টি ব্যবস্থাপনা শিডিউল', 'Fertilizer & Soil Nutrient Management')}</span>
                </h3>
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  {t('সুষম সার প্রয়োগের মাধ্যমে মাটির উর্বরতা ধরে রাখুন এবং ফলন সর্বোচ্চ করুন।', 'Apply balanced fertilizers on schedule to sustain soil health and maximize yield.')}
                </p>
              </div>

              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => handleOpenCreateModal('fertilizer')}
                className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-4 py-2"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                {t('নতুন সার প্রয়োগ', 'Add Fertilizer')}
              </Button>
            </div>

            {/* Standard Dosage Guidance Reference */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
              <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>{t('প্রমিত সার প্রয়োগ রেফারেন্স (প্রতি শতকে অনুমোদিত গড় মাত্রা):', 'Standard Recommended Nutrient Reference (per decimal):')}</span>
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-[11px]">
                <div className="p-2 rounded bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 block">ইউরিয়া (Urea)</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">৭০০ - ৯০০ গ্রাম</span>
                </div>
                <div className="p-2 rounded bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 block">টিএসপি / ডিএপি</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">৪০০ - ৫০০ গ্রাম</span>
                </div>
                <div className="p-2 rounded bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 block">এমওপি (পটাশ)</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">৫০০ - ৬০০ গ্রাম</span>
                </div>
                <div className="p-2 rounded bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 block">জিপসাম / দস্তা</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">২০০ - ২৫০ গ্রাম</span>
                </div>
              </div>
            </div>

            {/* Fertilizer Application Table */}
            <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                  {t('সার প্রয়োগ কার্যক্রম ও ইতিহাস', 'Fertilizer Schedules & History')}
                </h4>
                <span className="text-xs font-mono text-slate-500">
                  {toBnDigits(fertilizerList.length)} {t('টি রেকর্ড', 'records')}
                </span>
              </div>

              {fertilizerList.length === 0 ? (
                <div className="p-8 text-center text-slate-400 space-y-2">
                  <Sparkles className="w-8 h-8 mx-auto opacity-50" />
                  <p className="text-xs">{t('কোনো সার প্রয়োগের রেকর্ড নেই', 'No fertilizer schedules recorded')}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 uppercase">
                        <th className="py-3 px-4">{t('ফসল', 'Crop')}</th>
                        <th className="py-3 px-4">{t('সারের নাম ও মাত্রা', 'Fertilizer & Quantity')}</th>
                        <th className="py-3 px-4">{t('নির্ধারিত তারিখ', 'Date')}</th>
                        <th className="py-3 px-4">{t('অবস্থা', 'Status')}</th>
                        <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {fertilizerList.map(item => {
                        const statusBadge = getStatusBadge(item.status);
                        const isDone = item.status === 'completed';
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="py-3 px-4">
                              <span className="font-bold text-emerald-800 dark:text-emerald-400">🌾 {item.cropName}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-bold text-slate-900 dark:text-white block">{item.title}</span>
                              <span className="text-[10px] text-slate-500 font-mono">
                                {item.fertilizerName ? `${item.fertilizerName} • ` : ''}{item.recommendedAmount || item.appliedAmount || 'সুষম মাত্রা'} {item.fertilizerUnit || ''}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px]">
                              {formatBanglaDate(item.scheduledDate)}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadge.bg}`}>
                                {statusBadge.label}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleToggleStatus(item)}
                                  className={`text-xs px-2 py-1 ${isDone ? 'text-amber-700' : 'text-emerald-700'}`}
                                >
                                  {isDone ? t('পুনরায় চালু', 'Undo') : t('সম্পন্ন', 'Applied')}
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleOpenEditModal(item)}
                                  className="text-xs px-2 py-1"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setActivityToDelete(item)}
                                  className="text-xs px-2 py-1 text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 5: PEST & DISEASE PREVENTION                                   */}
        {/* =================================================================== */}
        {currentView === 'protection' && (
          <div className="space-y-5">
            {/* Header Banner */}
            <div className="p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-rose-950 dark:text-rose-100 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-rose-600" />
                  <span>{t('রোগবালাই প্রতিরোধ ও নিয়মিত নিরীক্ষা', 'Pest & Disease Prevention & Monitoring')}</span>
                </h3>
                <p className="text-xs text-rose-800 dark:text-rose-300">
                  {t('ফসল আক্রান্ত হওয়ার আগেই নিয়মিত মাঠ নিরীক্ষা ও সমন্বিত বালাই ব্যবস্থাপনা (IPM) নিশ্চিত করুন।', 'Monitor fields regularly and implement IPM practices before outbreaks spread.')}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to="/dashboard/farmer/problems"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-rose-300 text-rose-700 text-xs font-bold hover:bg-rose-50"
                >
                  {t('সমস্যা জানান (Submit Issue)', 'Report Problem')}
                </Link>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenCreateModal('protection')}
                  className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-4 py-2"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  {t('নতুন নিরীক্ষা শিডিউল', 'Schedule Check')}
                </Button>
              </div>
            </div>

            {/* Inspections Table */}
            <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                  {t('মাঠ নিরীক্ষা ও বালাই প্রতিরোধ লগ', 'Crop Inspection & Protection Logs')}
                </h4>
                <span className="text-xs font-mono text-slate-500">
                  {toBnDigits(protectionList.length)} {t('টি রেকর্ড', 'records')}
                </span>
              </div>

              {protectionList.length === 0 ? (
                <div className="p-8 text-center text-slate-400 space-y-2">
                  <ShieldCheck className="w-8 h-8 mx-auto opacity-50" />
                  <p className="text-xs">{t('কোনো নিরীক্ষা কার্যক্রম শিডিউল করা নেই', 'No inspection logs recorded')}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 uppercase">
                        <th className="py-3 px-4">{t('ফসল', 'Crop')}</th>
                        <th className="py-3 px-4">{t('লক্ষ্যিত রোগ / পোকা', 'Target Pest/Disease')}</th>
                        <th className="py-3 px-4">{t('ঝুঁকির মাত্রা', 'Risk Level')}</th>
                        <th className="py-3 px-4">{t('তারিখ', 'Date')}</th>
                        <th className="py-3 px-4">{t('অবস্থা', 'Status')}</th>
                        <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {protectionList.map(item => {
                        const statusBadge = getStatusBadge(item.status);
                        const isDone = item.status === 'completed';
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="py-3 px-4">
                              <span className="font-bold text-emerald-800 dark:text-emerald-400">🌾 {item.cropName}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-bold text-slate-900 dark:text-white block">{item.title}</span>
                              {item.pestOrDiseaseName && (
                                <span className="text-[10px] text-slate-500 font-mono block">{item.pestOrDiseaseName}</span>
                              )}
                              {item.preventionNotes && (
                                <p className="text-[10px] text-slate-400 line-clamp-1">{item.preventionNotes}</p>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                item.riskLevel === 'high' ? 'bg-rose-100 text-rose-800' : item.riskLevel === 'medium' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                              }`}>
                                {item.riskLevel === 'high' ? t('উচ্চ ঝুঁকি', 'High Risk') : item.riskLevel === 'medium' ? t('মাঝারি', 'Medium') : t('সাধারণ', 'Low Risk')}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px]">
                              {formatBanglaDate(item.scheduledDate)}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadge.bg}`}>
                                {statusBadge.label}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleToggleStatus(item)}
                                  className={`text-xs px-2 py-1 ${isDone ? 'text-amber-700' : 'text-emerald-700'}`}
                                >
                                  {isDone ? t('পুনরায় চালু', 'Undo') : t('নিরীক্ষিত', 'Inspected')}
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleOpenEditModal(item)}
                                  className="text-xs px-2 py-1"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setActivityToDelete(item)}
                                  className="text-xs px-2 py-1 text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 6: TASK MANAGEMENT                                             */}
        {/* =================================================================== */}
        {currentView === 'tasks' && (
          <div className="space-y-4">
            {/* Filters Bar */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={taskSearchQuery}
                  onChange={(e) => setTaskSearchQuery(e.target.value)}
                  placeholder={t('কাজের শিরোনাম বা বিবরণ খুঁজুন...', 'Search tasks by title...')}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={taskStatusFilter}
                  onChange={(e) => setTaskStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                >
                  <option value="all">{t('সকল অবস্থা', 'All Status')}</option>
                  <option value="pending">{t('অপেক্ষমাণ (Pending)', 'Pending')}</option>
                  <option value="completed">{t('সম্পন্ন (Completed)', 'Completed')}</option>
                  <option value="overdue">{t('বিলম্বিত (Overdue)', 'Overdue')}</option>
                </select>

                <select
                  value={taskPriorityFilter}
                  onChange={(e) => setTaskPriorityFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                >
                  <option value="all">{t('সকল অগ্রাধিকার', 'All Priority')}</option>
                  <option value="high">{t('উচ্চ অগ্রাধিকার', 'High')}</option>
                  <option value="medium">{t('মাঝারি', 'Medium')}</option>
                  <option value="normal">{t('সাধারণ', 'Normal')}</option>
                </select>

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenCreateModal('general_task')}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-1.5"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  {t('নতুন কাজ', 'Add Task')}
                </Button>
              </div>
            </div>

            {/* Task Items */}
            <div className="space-y-2.5">
              {taskList.length === 0 ? (
                <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">{t('কোনো কাজ খুঁজে পাওয়া যায়নি', 'No tasks matched your criteria')}</p>
                </div>
              ) : (
                taskList.map(task => {
                  const isDone = task.status === 'completed';
                  const isOverdue = task.status === 'overdue' || (task.status === 'pending' && task.scheduledDate < todayStr);

                  return (
                    <div
                      key={task.id}
                      className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                        isDone
                          ? 'bg-slate-50/60 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 opacity-75'
                          : isOverdue
                          ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-300 dark:border-rose-900'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-emerald-400'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(task)}
                          className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                            isDone
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500'
                          }`}
                        >
                          {isDone && <Check className="w-4 h-4 stroke-[3]" />}
                        </button>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                              🌾 {task.cropName}
                            </span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                              task.priority === 'high' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {task.priority === 'high' ? t('উচ্চ অগ্রাধিকার', 'High') : t('সাধারণ', 'Normal')}
                            </span>
                          </div>

                          <h4 className={`text-xs font-bold mt-1 ${isDone ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                            {task.title}
                          </h4>
                          {task.description && (
                            <p className="text-[11px] text-slate-500 line-clamp-1">{task.description}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className={`text-xs font-mono font-bold block ${isOverdue ? 'text-rose-600' : 'text-slate-600 dark:text-slate-400'}`}>
                            {formatBanglaDate(task.scheduledDate)}
                          </span>
                          {isOverdue && !isDone && (
                            <span className="text-[10px] text-rose-600 font-bold block">
                              ⚠️ {t('বিলম্বিত', 'Overdue')}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenEditModal(task)}
                            className="text-xs px-2 py-1"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setActivityToDelete(task)}
                            className="text-xs px-2 py-1 text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: ADD / EDIT ACTIVITY MODAL                                    */}
      {/* ===================================================================== */}
      <Modal
        isOpen={isActivityModalOpen}
        onClose={() => setIsActivityModalOpen(false)}
        title={editingActivity ? t('কার্যক্রম সম্পাদনা করুন', 'Edit Care Activity') : t('নতুন পরিচর্যা কার্যক্রম শিডিউল করুন', 'Schedule New Care Activity')}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveActivity} className="space-y-4">
          {/* Activity Type & Crop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                {t('কার্যক্রমের ধরন *', 'Activity Type *')}
              </label>
              <select
                value={formActivityType}
                onChange={(e) => setFormActivityType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                required
              >
                <option value="irrigation">{t('সেচ কার্যক্রম (Irrigation)', 'Irrigation')}</option>
                <option value="fertilizer">{t('সার প্রয়োগ (Fertilizer)', 'Fertilizer')}</option>
                <option value="protection">{t('রোগবালাই প্রতিরোধ (Protection)', 'Protection')}</option>
                <option value="inspection">{t('ফসল নিরীক্ষা (Crop Inspection)', 'Inspection')}</option>
                <option value="weed_management">{t('আগাছা দমন / নিড়ানি (Weed Control)', 'Weed Control')}</option>
                <option value="harvest">{t('ফসল সংগ্রহ প্রস্তুতি (Harvest Prep)', 'Harvest Prep')}</option>
                <option value="general_task">{t('অন্যান্য কৃষি কাজ (General Task)', 'General Task')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                {t('ফসল নির্বাচন *', 'Select Crop *')}
              </label>
              <select
                value={formCropName}
                onChange={(e) => setFormCropName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                required
              >
                {registeredCrops.map(c => (
                  <option key={c} value={c}>🌾 {c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              {t('কার্যক্রমের শিরোনাম *', 'Activity Title *')}
            </label>
            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder={t('যেমন: ২য় কিস্তির ইউরিয়া সার প্রয়োগ / বিকেলে হালকা সেচ', 'e.g., 2nd dose Urea / Evening light watering')}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              required
            />
          </div>

          {/* Date, Time & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                {t('নির্ধারিত তারিখ *', 'Scheduled Date *')}
              </label>
              <input
                type="date"
                value={formScheduledDate}
                onChange={(e) => setFormScheduledDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                {t('সময়সূচি', 'Time')}
              </label>
              <input
                type="text"
                value={formScheduledTime}
                onChange={(e) => setFormScheduledTime(e.target.value)}
                placeholder={t('সকাল ০৮:০০', '08:00 AM')}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                {t('অগ্রাধিকার', 'Priority')}
              </label>
              <select
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                <option value="normal">{t('সাধারণ', 'Normal')}</option>
                <option value="medium">{t('মাঝারি', 'Medium')}</option>
                <option value="high">{t('উচ্চ / অতি জরুরি', 'High Priority')}</option>
              </select>
            </div>
          </div>

          {/* Dynamic Fields for Irrigation */}
          {formActivityType === 'irrigation' && (
            <div className="p-3.5 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 space-y-3">
              <span className="text-xs font-bold text-blue-900 dark:text-blue-200 block">
                💧 {t('সেচ সম্পর্কিত বিশেষ তথ্য', 'Irrigation Details')}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">{t('সেচ পদ্ধতি', 'Method')}</label>
                  <select
                    value={formIrrigationMethod}
                    onChange={(e) => setFormIrrigationMethod(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white dark:bg-slate-900"
                  >
                    <option value="ফ্লাড সেচ (প্লাবন)">ফ্লাড সেচ (প্লাবন)</option>
                    <option value="ড্রিপ সেচ (বিন্দু)">ড্রিপ সেচ (বিন্দু)</option>
                    <option value="স্প্রিংকলার (ঝর্ণা)">স্প্রিংকলার (ঝর্ণা)</option>
                    <option value="ফারো সেচ (নালা)">ফারো সেচ (নালা)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">{t('পানির পরিমাণ', 'Water Amount')}</label>
                  <input
                    type="text"
                    value={formWaterAmount}
                    onChange={(e) => setFormWaterAmount(e.target.value)}
                    placeholder="যেমন: ২ ইঞ্চি / ৫০ লিটার"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">{t('সময়কাল (মিনিট)', 'Duration (min)')}</label>
                  <input
                    type="number"
                    value={formDurationMinutes}
                    onChange={(e) => setFormDurationMinutes(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white dark:bg-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Dynamic Fields for Fertilizer */}
          {formActivityType === 'fertilizer' && (
            <div className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 space-y-3">
              <span className="text-xs font-bold text-amber-900 dark:text-amber-200 block">
                🌱 {t('সার ও পুষ্টি সম্পর্কিত তথ্য', 'Fertilizer Details')}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">{t('সারের নাম', 'Fertilizer')}</label>
                  <input
                    type="text"
                    value={formFertilizerName}
                    onChange={(e) => setFormFertilizerName(e.target.value)}
                    placeholder="ইউরিয়া / টিএসপি / পটাশ"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">{t('অনুমোদিত মাত্রা', 'Recommended')}</label>
                  <input
                    type="text"
                    value={formRecommendedAmount}
                    onChange={(e) => setFormRecommendedAmount(e.target.value)}
                    placeholder="প্রতি শতকে ৫০০ গ্রাম"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">{t('প্রয়োগের একক', 'Unit')}</label>
                  <select
                    value={formFertilizerUnit}
                    onChange={(e) => setFormFertilizerUnit(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white dark:bg-slate-900"
                  >
                    <option value="কেজি">কেজি (kg)</option>
                    <option value="গ্রাম">গ্রাম (g)</option>
                    <option value="বস্তা">বস্তা (Bag)</option>
                    <option value="লিটার">লিটার (Liter)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Dynamic Fields for Protection */}
          {(formActivityType === 'protection' || formActivityType === 'inspection') && (
            <div className="p-3.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 space-y-3">
              <span className="text-xs font-bold text-rose-900 dark:text-rose-200 block">
                🛡️ {t('বালাই ও রোগ নিরীক্ষা তথ্য', 'Protection Details')}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">{t('লক্ষ্যিত রোগ / পোকা', 'Target Pest/Disease')}</label>
                  <input
                    type="text"
                    value={formPestName}
                    onChange={(e) => setFormPestName(e.target.value)}
                    placeholder="যেমন: মাজরা পোকা / নাবি ধসা"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">{t('ঝুঁকির মাত্রা', 'Risk Level')}</label>
                  <select
                    value={formRiskLevel}
                    onChange={(e) => setFormRiskLevel(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white dark:bg-slate-900"
                  >
                    <option value="low">{t('সাধারণ / কম ঝুঁকি', 'Low Risk')}</option>
                    <option value="medium">{t('মাঝারি ঝুঁকি', 'Medium Risk')}</option>
                    <option value="high">{t('উচ্চ ঝুঁকি', 'High Risk')}</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Description / Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              {t('বিবরণ ও করণীয় নোট (ঐচ্ছিক)', 'Description & Action Notes (Optional)')}
            </label>
            <textarea
              rows={2}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder={t('কার্যক্রম সম্পর্কে বিশেষ নির্দেশনা লিখুন...', 'Add any special observations or steps...')}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsActivityModalOpen(false)}
            >
              {t('বাতিল', 'Cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSaving}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
            >
              {isSaving ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : editingActivity ? t('আপডেট করুন', 'Update Activity') : t('শিডিউল করুন', 'Schedule Activity')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ===================================================================== */}
      {/* MODAL 2: ACTIVITY DETAILS & ACTION MODAL                              */}
      {/* ===================================================================== */}
      {selectedActivityDetail && (
        <Modal
          isOpen={Boolean(selectedActivityDetail)}
          onClose={() => setSelectedActivityDetail(null)}
          title={`${t('কার্যক্রম বিবরণ', 'Activity Details')} • 🌾 ${selectedActivityDetail.cropName}`}
          maxWidth="md"
        >
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getActivityBadge(selectedActivityDetail.activityType).bg}`}>
                  {getActivityBadge(selectedActivityDetail.activityType).label}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusBadge(selectedActivityDetail.status).bg}`}>
                  {getStatusBadge(selectedActivityDetail.status).label}
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                {selectedActivityDetail.title}
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                📅 {formatBanglaDate(selectedActivityDetail.scheduledDate)} {selectedActivityDetail.scheduledTime ? `(${selectedActivityDetail.scheduledTime})` : ''}
              </p>
            </div>

            {selectedActivityDetail.description && (
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 block">{t('বিবরণ / নোট:', 'Description / Notes:')}</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  {selectedActivityDetail.description}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setActivityToDelete(selectedActivityDetail);
                }}
                className="text-xs text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                {t('মুছুন', 'Delete')}
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const act = selectedActivityDetail;
                    setSelectedActivityDetail(null);
                    handleOpenEditModal(act);
                  }}
                  className="text-xs"
                >
                  <Edit2 className="w-3.5 h-3.5 mr-1" />
                  {t('সম্পাদনা', 'Edit')}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleToggleStatus(selectedActivityDetail)}
                  className={`text-xs font-bold ${
                    selectedActivityDetail.status === 'completed'
                      ? 'bg-amber-600 hover:bg-amber-500 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {selectedActivityDetail.status === 'completed' ? t('অসম্পন্ন করুন', 'Mark Pending') : t('সম্পন্ন মার্ক করুন', 'Mark Completed')}
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: DELETE CONFIRMATION MODAL                                    */}
      {/* ===================================================================== */}
      {activityToDelete && (
        <Modal
          isOpen={Boolean(activityToDelete)}
          onClose={() => setActivityToDelete(null)}
          title={t('কার্যক্রম মুছে ফেলার নিশ্চয়তা', 'Confirm Delete Activity')}
          maxWidth="sm"
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {t(`আপনি কি নিশ্চিতভাবে "${activityToDelete.title}" কার্যক্রমটি মুছে ফেলতে চান?`, `Are you sure you want to delete "${activityToDelete.title}"?`)}
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActivityToDelete(null)}
              >
                {t('বাতিল', 'Cancel')}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={isDeleting}
                onClick={handleDeleteActivity}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                {isDeleting ? t('মুছে ফেলা হচ্ছে...', 'Deleting...') : t('স্থায়ীভাবে মুছুন', 'Delete')}
              </Button>
            </div>
          </div>
        </Modal>
      )}

    </>
  );
};
