import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { getAuditLogs, AuditLog, AuditCategory } from '../services/auditStorage';
import {
  Activity,
  Users,
  UserCheck,
  BadgeCheck,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Search,
  RotateCcw,
  Server,
  Database,
  Cpu,
  Lock,
  ChevronRight,
  Sparkles,
  Info,
  AlertTriangle,
  HardDrive,
  Check,
  X,
  FileText,
  User,
  Sprout,
  Calendar
} from 'lucide-react';
import { Button } from '../components/common/Button';

// Convert English digits to Bengali numerals
const toBnDigits = (num: number | string): string => {
  return num.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

// Format date into human-readable Bengali
const formatBanglaDateTime = (isoString?: string): string => {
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
    
    // Time formatting
    let hours = d.getHours();
    const minutes = toBnDigits(d.getMinutes().toString().padStart(2, '0'));
    const ampm = hours >= 12 ? 'বিকাল/সন্ধ্যা' : 'সকাল';
    if (hours > 12) hours -= 12;
    if (hours === 0) hours = 12;
    const hoursBn = toBnDigits(hours);

    return `${day} ${month} ${year}, ${ampm} ${hoursBn}:${minutes}`;
  } catch {
    return isoString;
  }
};

export const AdminAuditPage: React.FC = () => {
  const { t } = useLanguage();
  const { getAllUsers } = useAuth();
  const { showToast } = useToast();

  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'expert' | 'farmer' | 'system' | 'settings' | 'support'>('all');
  const [isHealthChecking, setIsHealthChecking] = useState(false);
  const [lastCheckedTime, setLastCheckedTime] = useState<string>('এইমাত্র');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Users data from authStorage
  const allUsers = useMemo(() => {
    return getAllUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger]);

  const farmers = useMemo(() => allUsers.filter(u => u.role === 'farmer'), [allUsers]);
  const activeFarmers = useMemo(() => farmers.filter(f => f.accountStatus !== 'inactive'), [farmers]);
  const experts = useMemo(() => allUsers.filter(u => u.role === 'expert'), [allUsers]);
  const verifiedExperts = useMemo(() => experts.filter(e => e.status === 'verified'), [experts]);

  // Audit Logs
  const auditLogs = useMemo(() => {
    return getAuditLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger]);

  // Filtered Audit Logs
  const filteredLogs = useMemo(() => {
    return auditLogs.filter(log => {
      // 1. Category Filter
      if (categoryFilter !== 'all') {
        if (categoryFilter === 'system' && (log.category === 'system' || log.category === 'auth')) {
          // match system or auth
        } else if (log.category !== categoryFilter) {
          return false;
        }
      }

      // 2. Search Term Filter
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();

      const titleMatch = log.title?.toLowerCase().includes(term);
      const descMatch = log.description?.toLowerCase().includes(term);
      const actorMatch = log.actorName?.toLowerCase().includes(term);
      const targetMatch = log.targetName?.toLowerCase().includes(term);

      return titleMatch || descMatch || actorMatch || targetMatch;
    });
  }, [auditLogs, categoryFilter, searchTerm]);

  // Health Check simulation
  const handleHealthCheck = () => {
    setIsHealthChecking(true);
    setTimeout(() => {
      setIsHealthChecking(false);
      setLastCheckedTime('এইমাত্র যাচাইকৃত');
      setRefreshTrigger(prev => prev + 1);
      showToast(
        t('সিস্টেম স্বাস্থ্য পরীক্ষা সফলভাবে সম্পন্ন হয়েছে।', 'System health check completed successfully.'),
        'success'
      );
    }, 700);
  };

  // Helper for Category badge
  const renderCategoryBadge = (category: AuditCategory) => {
    switch (category) {
      case 'expert':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-100 text-purple-800 border border-purple-200">
            {t('বিশেষজ্ঞ', 'Expert')}
          </span>
        );
      case 'farmer':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            {t('কৃষক', 'Farmer')}
          </span>
        );
      case 'auth':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            {t('নিরাপত্তা', 'Security')}
          </span>
        );
      case 'crop':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            {t('ফসল', 'Crop')}
          </span>
        );
      case 'content':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            {t('কনটেন্ট', 'Content')}
          </span>
        );
      case 'notification':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">
            {t('নোটিফিকেশন', 'Notification')}
          </span>
        );
      case 'faq':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-100 text-cyan-800 border border-cyan-200">
            {t('সাধারণ জিজ্ঞাসা', 'FAQ')}
          </span>
        );
      case 'report':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            {t('রিপোর্ট', 'Report')}
          </span>
        );
      case 'settings':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-100 text-teal-800 border border-teal-200">
            {t('সেটিংস', 'Settings')}
          </span>
        );
      case 'support':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-orange-100 text-orange-800 border border-orange-200">
            {t('সহায়তা', 'Support')}
          </span>
        );
      case 'system':
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
            {t('সিস্টেম', 'System')}
          </span>
        );
    }
  };

  // Helper for Log Level Icon
  const renderLevelIcon = (level: string) => {
    switch (level) {
      case 'success':
        return (
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        );
      case 'warning':
        return (
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
        );
      case 'info':
      default:
        return (
          <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" />
          </div>
        );
    }
  };

  // System Services definitions
  const systemServices = [
    {
      id: 'auth',
      nameBn: 'Authentication System',
      descBn: 'ইউজার লগইন, পাসওয়ার্ড সিকিউরিটি ও সেশন গার্ড',
      statusBn: 'সচল',
      latency: '< ১২ মি.সে.',
      icon: Lock,
      accent: 'emerald'
    },
    {
      id: 'storage',
      nameBn: 'User Data Storage',
      descBn: 'ব্রাউজার লোকাল স্টোরেজ ও প্রোফাইল ডাটাবেস',
      statusBn: 'সচল',
      latency: 'সিঙ্কড',
      icon: Database,
      accent: 'emerald'
    },
    {
      id: 'farmer',
      nameBn: 'Farmer Management',
      descBn: 'কৃষক ডাটাবেস, অবস্থান ট্র্যাকিং ও স্ট্যাটাস কন্ট্রোল',
      statusBn: 'সচল',
      latency: 'সক্রিয়',
      icon: Users,
      accent: 'emerald'
    },
    {
      id: 'expert',
      nameBn: 'Expert Verification',
      descBn: 'কৃষিবিদ লাইসেন্স যাচাই ও অনুমোদন সাবসিস্টেম',
      statusBn: 'সচল',
      latency: 'স্বাভাবিক',
      icon: BadgeCheck,
      accent: 'emerald'
    },
    {
      id: 'rbac',
      nameBn: 'Admin Access Control',
      descBn: 'অ্যাডমিন রুট প্রটেকশন ও রোল-ভিত্তিক অনুমোদন গার্ড',
      statusBn: 'সুরক্ষিত',
      latency: 'কঠোর নীতি',
      icon: ShieldCheck,
      accent: 'purple'
    }
  ];

  return (
    <DashboardLayout role="admin">
      <div className="space-y-7 pb-10">

        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/admin/dashboard" className="hover:text-purple-700 transition-colors">
            {t('অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-800 font-semibold">{t('সিস্টেম অডিট ও স্বাস্থ্য', 'System & Model Health')}</span>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{t('সিস্টেম স্ট্যাটাস: সকল সার্ভিস স্বাভাবিক', 'All Core Systems Operational')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('সিস্টেম অডিট ও স্বাস্থ্য', 'System Audit & Health')}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(
                'AgroHelper প্ল্যাটফর্মের সিস্টেম অবস্থা, ব্যবহারকারী কার্যক্রম এবং সাম্প্রতিক প্রশাসনিক পরিবর্তন পর্যবেক্ষণ করুন।',
                'Monitor AgroHelper platform health, core services status and audit administrative actions.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isHealthChecking}
              onClick={handleHealthCheck}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isHealthChecking ? 'animate-spin' : ''}`} />
              <span>{isHealthChecking ? t('পরীক্ষা চলছে...', 'Checking...') : t('স্বাস্থ্য পরীক্ষা করুন', 'Run Health Check')}</span>
            </button>
            <Link to="/admin/dashboard">
              <Button variant="outline" size="sm">
                {t('ওভারভিউ ড্যাশবোর্ড', 'Overview')}
              </Button>
            </Link>
          </div>
        </div>

        {/* 4 System Health Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: System Status */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-emerald-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('সিস্টেম অবস্থা', 'System Status')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
                <Activity className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block shadow-xs animate-pulse"></span>
              <span className="text-3xl font-extrabold text-emerald-600 font-mono">
                {t('সুস্থ', 'Healthy')}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {t('সব গুরুত্বপূর্ণ সিস্টেম স্বাভাবিকভাবে চলছে', 'All systems operating smoothly')}
            </p>
          </div>

          {/* Card 2: Total Users */}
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
              {t('নিবন্ধিত সর্বমোট কৃষক, বিশেষজ্ঞ ও অ্যাডমিন', 'Farmers, experts and administrators')}
            </p>
          </div>

          {/* Card 3: Active Farmers */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-teal-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('সক্রিয় কৃষক', 'Active Farmers')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-teal-600 font-mono">
              {toBnDigits(activeFarmers.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('বর্তমানে সক্রিয় কৃষক অ্যাকাউন্ট', 'Farmers with active service status')}
            </p>
          </div>

          {/* Card 4: Verified Experts */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-blue-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('যাচাইকৃত বিশেষজ্ঞ', 'Verified Experts')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
                <BadgeCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-blue-600 font-mono">
              {toBnDigits(verifiedExperts.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('অনুমোদিত কৃষি বিশেষজ্ঞ প্যানেল', 'Authorized agricultural specialists')}
            </p>
          </div>
        </div>

        {/* System Services Status Section */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Server className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-base">
                  {t('সিস্টেম সার্ভিসের অবস্থা', 'System Services Status')}
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                {t('প্ল্যাটফর্মের কোর সাবসিস্টেম ও সার্ভিসের রিয়েল-টাইম স্বাস্থ্য পর্যবেক্ষণ', 'Real-time monitoring of AgroHelper core subsystems')}
              </p>
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-1.5 self-start sm:self-auto">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{t('সর্বশেষ পরীক্ষা:', 'Last checked:')} {lastCheckedTime}</span>
            </div>
          </div>

          {/* Service Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {systemServices.map((service, idx) => {
              const IconComponent = service.icon;
              return (
                <div
                  key={service.id}
                  className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:bg-slate-50 transition-colors space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-emerald-700 flex items-center justify-center shadow-2xs">
                        <IconComponent className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                          {service.nameBn}
                        </h4>
                        <span className="text-[11px] text-slate-500 block">
                          {service.descBn}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                    <div className="flex items-center gap-1.5 text-emerald-800 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{service.statusBn}</span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200/60">
                      {service.latency}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Administrative Activity Log Section */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          
          {/* Activity Log Header & Filters */}
          <div className="p-5 sm:p-6 border-b border-slate-100 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-700" />
                  <h3 className="font-bold text-slate-900 text-base">
                    {t('সাম্প্রতিক প্রশাসনিক কার্যক্রম', 'Recent Administrative Activity')}
                  </h3>
                </div>
                <p className="text-xs text-slate-500">
                  {t('অ্যাডমিন ও সিস্টেম কর্তৃক গৃহীত সাম্প্রতিক অ্যাকশনসমূহের অডিট লগ', 'Audit trail of administrative actions and verifications')}
                </p>
              </div>

              {/* Search Box */}
              <div className="relative flex-1 max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t('কার্যক্রম বা নাম খুঁজুন...', 'Search logs or name...')}
                  className="w-full pl-10 pr-9 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 bg-slate-50/60"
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

            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-semibold self-start">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                  categoryFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{t('সকল কার্যক্রম', 'All Activities')}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700">
                  {toBnDigits(auditLogs.length)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCategoryFilter('expert')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                  categoryFilter === 'expert'
                    ? 'bg-white text-purple-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{t('বিশেষজ্ঞ', 'Expert')}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-800 font-bold">
                  {toBnDigits(auditLogs.filter(l => l.category === 'expert').length)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCategoryFilter('farmer')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                  categoryFilter === 'farmer'
                    ? 'bg-white text-emerald-800 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{t('কৃষক', 'Farmer')}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  {toBnDigits(auditLogs.filter(l => l.category === 'farmer').length)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCategoryFilter('system')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                  categoryFilter === 'system'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{t('সিস্টেম ও নিরাপত্তা', 'System & Security')}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 font-bold">
                  {toBnDigits(auditLogs.filter(l => l.category === 'system' || l.category === 'auth').length)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCategoryFilter('settings')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                  categoryFilter === 'settings'
                    ? 'bg-white text-teal-800 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{t('সেটিংস', 'Settings')}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-teal-100 text-teal-800 font-bold">
                  {toBnDigits(auditLogs.filter(l => l.category === 'settings').length)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCategoryFilter('support')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                  categoryFilter === 'support'
                    ? 'bg-white text-orange-800 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{t('সহায়তা', 'Support')}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-orange-100 text-orange-800 font-bold">
                  {toBnDigits(auditLogs.filter(l => l.category === 'support').length)}
                </span>
              </button>
            </div>

          </div>

          {/* Activity Logs List */}
          {filteredLogs.length === 0 ? (
            <div className="text-center py-14 px-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <FileText className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-800">
                {t('কোনো কার্যক্রম পাওয়া যায়নি', 'No activity logs found')}
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchTerm || categoryFilter !== 'all'
                  ? t('আপনার বর্তমান অনুসন্ধান বা ফিল্টারের সঙ্গে কোনো অডিট লগ মেলেনি।', 'No logs match current search/filter.')
                  : t('বর্তমানে কোনো অডিট লগ সংরক্ষিত নেই।', 'No activity records present.')}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredLogs.map((log) => {
                return (
                  <div
                    key={log.id}
                    className="p-4 sm:p-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      {renderLevelIcon(log.level)}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                            {log.title}
                          </h4>
                          {renderCategoryBadge(log.category)}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                          {log.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                          <span>{t('সম্পাদনকারী:', 'Actor:')} <strong className="text-slate-700">{log.actorName}</strong></span>
                          {log.targetName && (
                            <span>• {t('লক্ষ্য:', 'Target:')} <strong className="text-slate-700">{log.targetName}</strong></span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                      <div className="flex items-center gap-1 font-mono text-[11px]">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{formatBanglaDateTime(log.timestamp)}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono mt-0.5">
                        ID: {log.id}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* System Information Panel (সিস্টেম তথ্য) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Cpu className="w-5 h-5 text-purple-700" />
            <h3 className="font-bold text-slate-900 text-base">
              {t('সিস্টেম তথ্য', 'System Information')}
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 space-y-1">
              <span className="text-slate-500 text-[11px] block">{t('অ্যাপ্লিকেশন নাম', 'Application')}</span>
              <span className="font-bold text-slate-900 block">AgroHelper</span>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 space-y-1">
              <span className="text-slate-500 text-[11px] block">{t('বর্তমান ধাপ', 'Phase')}</span>
              <span className="font-bold text-purple-700 block">Phase 3</span>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 space-y-1">
              <span className="text-slate-500 text-[11px] block">{t('সিস্টেম সংস্করণ', 'Version')}</span>
              <span className="font-mono font-bold text-slate-900 block">1.0.0</span>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 space-y-1">
              <span className="text-slate-500 text-[11px] block">{t('অথেন্টিকেশন', 'Auth')}</span>
              <span className="font-bold text-emerald-700 block">{t('সক্রিয়', 'Active')}</span>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 space-y-1">
              <span className="text-slate-500 text-[11px] block">{t('ডাটা স্টোরেজ', 'Storage')}</span>
              <span className="font-bold text-slate-900 block">Local Storage</span>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 space-y-1">
              <span className="text-slate-500 text-[11px] block">{t('অ্যাডমিন এক্সেস', 'Access')}</span>
              <span className="font-bold text-blue-700 block">{t('সুরক্ষিত', 'Secured')}</span>
            </div>
          </div>
        </div>

        {/* Security & Monitoring Notice Panel (সতর্কতা ও পর্যবেক্ষণ) */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-3.5 shadow-xs">
          <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-purple-700" />
          </div>
          <div className="space-y-1">
            <h4 className="font-bold text-slate-900 text-sm">
              {t('নিরাপত্তা ও পর্যবেক্ষণ', 'Security & Monitoring')}
            </h4>
            <p className="text-slate-600 leading-relaxed text-xs">
              {t(
                'গুরুত্বপূর্ণ প্রশাসনিক কার্যক্রম এই অডিট সিস্টেমে সংরক্ষণ করা হয়। সন্দেহজনক কার্যক্রম দেখা গেলে দ্রুত প্রয়োজনীয় ব্যবস্থা গ্রহণ করুন।',
                'Critical administrative actions are recorded in this audit system. Take prompt action if unexpected events are observed.'
              )}
            </p>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

