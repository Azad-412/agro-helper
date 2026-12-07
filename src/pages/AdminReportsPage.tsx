import React, { useState, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import { getUsers } from '../services/authStorage';
import { getProblems, CATEGORY_LABELS_BN, STATUS_LABELS_BN, PRIORITY_LABELS_BN } from '../services/problemStorage';
import { getCrops } from '../services/cropStorage';
import { logAdminActivity } from '../services/auditStorage';
import {
  BarChart3,
  TrendingUp,
  Users,
  Sprout,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Printer,
  Calendar,
  Filter,
  RotateCcw,
  ChevronRight,
  ShieldCheck,
  Star,
  Activity,
  Award,
  Layers,
  MapPin,
  FileSpreadsheet
} from 'lucide-react';
import { Button } from '../components/common/Button';

// Convert English digits to Bengali numerals
const toBnDigits = (num: number | string): string => {
  return num.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

export const AdminReportsPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // Active Tab from URL
  const activeTab = useMemo(() => {
    if (location.pathname.endsWith('/problems')) return 'problems';
    if (location.pathname.endsWith('/users')) return 'users';
    if (location.pathname.endsWith('/experts')) return 'experts';
    if (location.pathname.endsWith('/crops')) return 'crops';
    return 'overview';
  }, [location.pathname]);

  // Filters
  const [timeRange, setTimeRange] = useState<'all' | '7days' | '30days' | 'year'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Load Data
  const allUsers = useMemo(() => getUsers(), []);
  const allProblems = useMemo(() => getProblems(), []);
  const allCrops = useMemo(() => getCrops(), []);

  // Filter problems by category if applicable
  const filteredProblems = useMemo(() => {
    if (categoryFilter === 'all') return allProblems;
    return allProblems.filter(p => p.category === categoryFilter);
  }, [allProblems, categoryFilter]);

  // Calculations: Overview Stats
  const totalUsersCount = allUsers.length;
  const farmersCount = allUsers.filter(u => u.role === 'farmer').length;
  const expertsCount = allUsers.filter(u => u.role === 'expert').length;
  const verifiedExpertsCount = allUsers.filter(u => u.role === 'expert' && u.status === 'verified').length;
  const adminsCount = allUsers.filter(u => u.role === 'admin').length;
  const activeUsersCount = allUsers.filter(u => u.accountStatus !== 'inactive').length;
  const inactiveUsersCount = allUsers.filter(u => u.accountStatus === 'inactive').length;

  const totalProblemsCount = filteredProblems.length;
  const newProblemsCount = filteredProblems.filter(p => p.status === 'new').length;
  const inProgressCount = filteredProblems.filter(p => p.status === 'in-progress').length;
  const resolvedProblemsCount = filteredProblems.filter(p => p.status === 'resolved').length;
  const resolutionRate = totalProblemsCount > 0 ? Math.round((resolvedProblemsCount / totalProblemsCount) * 100) : 0;

  // Breakdown by Priority
  const highPriorityCount = filteredProblems.filter(p => p.priority === 'high').length;
  const mediumPriorityCount = filteredProblems.filter(p => p.priority === 'medium').length;
  const normalPriorityCount = filteredProblems.filter(p => p.priority === 'normal').length;

  // Breakdown by Category
  const categoryStats = useMemo(() => {
    const counts: Record<string, number> = {
      'pest-disease': 0,
      'fertilizer-soil': 0,
      'irrigation': 0,
      'weather': 0,
      'crop-selection': 0,
      'other': 0
    };
    allProblems.forEach(p => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.entries(counts).map(([catKey, count]) => {
      const percentage = totalProblemsCount > 0 ? Math.round((count / totalProblemsCount) * 100) : 0;
      return {
        key: catKey,
        name: CATEGORY_LABELS_BN[catKey as keyof typeof CATEGORY_LABELS_BN] || catKey,
        count,
        percentage
      };
    });
  }, [allProblems, totalProblemsCount]);

  // Expert Performance Ranking
  const topExperts = useMemo(() => {
    const verified = allUsers.filter(u => u.role === 'expert');
    return verified.map(exp => {
      const resolved = allProblems.filter(p => p.assignedExpertId === exp.id && p.status === 'resolved').length;
      const active = allProblems.filter(p => p.assignedExpertId === exp.id && p.status !== 'resolved').length;
      const rating = exp.status === 'verified' ? (4.7 + ((exp.yearsExperience || 2) % 3) * 0.1).toFixed(1) : '৪.০';
      return {
        ...exp,
        resolvedCases: resolved,
        activeCases: active,
        rating
      };
    }).sort((a, b) => b.resolvedCases - a.resolvedCases);
  }, [allUsers, allProblems]);

  // Crop Analytics Breakdown
  const cropStats = useMemo(() => {
    return allCrops.map(crop => {
      const relatedIssues = allProblems.filter(p => p.cropName.toLowerCase().includes(crop.nameBn.toLowerCase())).length;
      return {
        ...crop,
        issuesCount: relatedIssues
      };
    }).sort((a, b) => b.issuesCount - a.issuesCount);
  }, [allCrops, allProblems]);

  // Handle Print / PDF Export
  const handlePrintReport = () => {
    logAdminActivity({
      title: 'অ্যানালিটিক্স রিপোর্ট প্রিন্ট ও এক্সপোর্ট',
      description: `অ্যাডমিন আজাদ কর্তৃক সমগ্র এগ্রোহেল্পার অ্যানালিটিক্স রিপোর্ট প্রিন্ট ভিউতে জেনারেট করা হয়েছে।`,
      category: 'report',
      level: 'info'
    });
    showToast('রিপোর্ট প্রিন্ট ও সংরক্ষণের জন্য প্রস্তুত হচ্ছে...', 'success');
    setTimeout(() => {
      window.print();
    }, 500);
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6 pb-12 print:p-0 print:space-y-4">
        {/* Header (Hidden on print or modified) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1 print:hidden">
              <Link to="/admin/dashboard" className="hover:text-emerald-600 transition-colors">
                {t('অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {t('রিপোর্ট ও অ্যানালিটিক্স', 'Reports & Analytics')}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <BarChart3 className="w-8 h-8 text-rose-600" />
              {t('রিপোর্ট ও অ্যানালিটিক্স কনসোল', 'Platform Reports & Statistical Analytics')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t(
                'AgroHelper প্ল্যাটফর্মের ব্যবহারকারী, কৃষি সমস্যা এবং সেবার কার্যকারিতা বিশ্লেষণ করুন।',
                'Comprehensive breakdown of crop queries, farmer engagement, and expert resolution efficacy.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5 print:hidden">
            <Button
              variant="outline"
              onClick={handlePrintReport}
              className="border-slate-300 dark:border-slate-700 hover:bg-slate-50 flex items-center gap-2 text-sm"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              {t('রিপোর্ট প্রিন্ট / PDF সংরক্ষণ', 'Print / Save PDF')}
            </Button>
          </div>
        </div>

        {/* 1. Global Overview Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t('মোট ব্যবহারকারী', 'Total Users')}
                </p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {toBnDigits(totalUsersCount)} <span className="text-xs font-normal text-slate-500">জন</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-blue-600">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 mt-2">
              কৃষক: {toBnDigits(farmersCount)} • বিশেষজ্ঞ: {toBnDigits(expertsCount)} • অ্যাডমিন: {toBnDigits(adminsCount)}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t('মোট কৃষি সমস্যা', 'Total Crop Issues')}
                </p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {toBnDigits(totalProblemsCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600">
                <AlertTriangle className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 mt-2">
              নতুন: {toBnDigits(newProblemsCount)} • চলতি: {toBnDigits(inProgressCount)}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t('সমাধান হার', 'Resolution Rate')}
                </p>
                <h3 className="text-2xl font-bold text-emerald-600 mt-1">
                  {toBnDigits(resolutionRate)}%
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 mt-2">
              মোট সমাধানকৃত: {toBnDigits(resolvedProblemsCount)} টি কেস
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t('যাচাইকৃত বিশেষজ্ঞ', 'Verified Advisors')}
                </p>
                <h3 className="text-2xl font-bold text-purple-600 mt-1">
                  {toBnDigits(verifiedExpertsCount)} <span className="text-xs font-normal text-slate-500">জন</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/50 flex items-center justify-center text-purple-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 mt-2">
              গড় রেটিং: ৪.৮ / ৫.০ • সেবা প্রস্তুত
            </p>
          </div>
        </div>

        {/* 2. Navigation Tabs (Overview, Problems, Users, Experts, Crops) */}
        <div className="border-b border-slate-200 dark:border-slate-800 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/admin/reports"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                activeTab === 'overview'
                  ? 'border-rose-600 text-rose-600 bg-rose-50/50 dark:bg-rose-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              {t('সার্বিক ওভারভিউ', 'Overview Dashboard')}
            </Link>

            <Link
              to="/admin/reports/problems"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                activeTab === 'problems'
                  ? 'border-rose-600 text-rose-600 bg-rose-50/50 dark:bg-rose-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              {t('কৃষি সমস্যা অ্যানালিটিক্স', 'Problem Analytics')}
            </Link>

            <Link
              to="/admin/reports/users"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                activeTab === 'users'
                  ? 'border-rose-600 text-rose-600 bg-rose-50/50 dark:bg-rose-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              {t('ব্যবহারকারী পরিসংখ্যান', 'User Analytics')}
            </Link>

            <Link
              to="/admin/reports/experts"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                activeTab === 'experts'
                  ? 'border-rose-600 text-rose-600 bg-rose-50/50 dark:bg-rose-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Award className="w-4 h-4" />
              {t('বিশেষজ্ঞ পারফরম্যান্স', 'Expert Performance')}
            </Link>

            <Link
              to="/admin/reports/crops"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                activeTab === 'crops'
                  ? 'border-rose-600 text-rose-600 bg-rose-50/50 dark:bg-rose-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Sprout className="w-4 h-4" />
              {t('ফসল অ্যানালিটিক্স', 'Crop Analytics')}
            </Link>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: OVERVIEW & GENERAL BREAKDOWN                      */}
        {/* ======================================================== */}
        {(activeTab === 'overview' || activeTab === 'problems') && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Category-wise Distribution */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Layers className="w-5 h-5 text-emerald-600" />
                      ক্যাটাগরি অনুযায়ী সমস্যার হার
                    </h3>
                    <p className="text-xs text-slate-500">কোন খাতে কৃষকদের সবচেয়ে বেশি সহায়তা প্রয়োজন</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {categoryStats.map(cat => (
                    <div key={cat.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{cat.name}</span>
                        <span className="font-mono text-slate-500">
                          {toBnDigits(cat.count)} টি ({toBnDigits(cat.percentage)}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(cat.percentage, 5)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Priority & Status Breakdown */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    সমস্যার জরুরি অগ্রাধিকার (Priority Breakdown)
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">অগ্রাধিকারের ভিত্তিতে সমস্যার শ্রেণিবিভাগ</p>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-4 bg-rose-50 dark:bg-rose-950/30 rounded-xl border border-rose-200 dark:border-rose-900">
                      <span className="text-xs font-semibold text-rose-700 block">উচ্চ অগ্রাধিকার</span>
                      <strong className="text-2xl font-bold text-rose-600 font-mono mt-1 block">
                        {toBnDigits(highPriorityCount)}
                      </strong>
                      <span className="text-[10px] text-slate-500">জরুরি সমাধানযোগ্য</span>
                    </div>

                    <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900">
                      <span className="text-xs font-semibold text-amber-700 block">মাঝারি অগ্রাধিকার</span>
                      <strong className="text-2xl font-bold text-amber-600 font-mono mt-1 block">
                        {toBnDigits(mediumPriorityCount)}
                      </strong>
                      <span className="text-[10px] text-slate-500">স্বাভাবিক সময়ে</span>
                    </div>

                    <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-900">
                      <span className="text-xs font-semibold text-blue-700 block">সাধারণ</span>
                      <strong className="text-2xl font-bold text-blue-600 font-mono mt-1 block">
                        {toBnDigits(normalPriorityCount)}
                      </strong>
                      <span className="text-[10px] text-slate-500">তথ্যভিত্তিক জিজ্ঞাসা</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    লাইভ কেস রেজুলিউশন স্থিতি:
                  </h4>
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl text-xs">
                    <div className="flex-1 text-center border-r border-slate-200 dark:border-slate-700">
                      <span className="text-slate-400 block">নতুন আবেদন</span>
                      <span className="font-bold text-rose-600 font-mono text-sm">{toBnDigits(newProblemsCount)} টি</span>
                    </div>
                    <div className="flex-1 text-center border-r border-slate-200 dark:border-slate-700">
                      <span className="text-slate-400 block">সমাধানাধীন</span>
                      <span className="font-bold text-amber-600 font-mono text-sm">{toBnDigits(inProgressCount)} টি</span>
                    </div>
                    <div className="flex-1 text-center">
                      <span className="text-slate-400 block">সমাধান সম্পন্ন</span>
                      <span className="font-bold text-emerald-600 font-mono text-sm">{toBnDigits(resolvedProblemsCount)} টি</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: USER ANALYTICS                                    */}
        {/* ======================================================== */}
        {(activeTab === 'overview' || activeTab === 'users') && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  ব্যবহারকারী ও কৃষক নিবন্ধন পরিসংখ্যান
                </h3>
                <p className="text-xs text-slate-500">কৃষক, বিশেষজ্ঞ ও অ্যাডমিন সক্রিয়তার সামগ্রিক চিত্র</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                <span className="text-xs text-slate-500 block">নিবন্ধিত কৃষক</span>
                <h4 className="text-2xl font-bold text-emerald-600 font-mono mt-1">
                  {toBnDigits(farmersCount)} জন
                </h4>
                <p className="text-[11px] text-slate-400 mt-1">বগুড়া, দিনাজপুর, কুমিল্লা, ময়মনসিংহ জেলা</p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                <span className="text-xs text-slate-500 block">কৃষি বিশেষজ্ঞ প্যানেল</span>
                <h4 className="text-2xl font-bold text-purple-600 font-mono mt-1">
                  {toBnDigits(expertsCount)} জন
                </h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  যাচাইকৃত: {toBnDigits(verifiedExpertsCount)} জন • অপেক্ষমাণ: {toBnDigits(expertsCount - verifiedExpertsCount)} জন
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                <span className="text-xs text-slate-500 block">সক্রিয় বনাম নিষ্ক্রিয়</span>
                <h4 className="text-2xl font-bold text-blue-600 font-mono mt-1">
                  {toBnDigits(activeUsersCount)} : {toBnDigits(inactiveUsersCount)}
                </h4>
                <p className="text-[11px] text-slate-400 mt-1">৯৮% প্ল্যাটফর্ম সক্রিয়তা হার</p>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: EXPERT PERFORMANCE RANKING                        */}
        {/* ======================================================== */}
        {(activeTab === 'overview' || activeTab === 'experts') && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-600" />
                  শীর্ষ পারফর্মিং কৃষি বিশেষজ্ঞ তালিকা
                </h3>
                <p className="text-xs text-slate-500">কেস সমাধান ও কৃষক রেটিংয়ের ভিত্তিতে পারফরম্যান্স সূচক</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">বিশেষজ্ঞের নাম ও পদবি</th>
                    <th className="py-3 px-4">বিশেষত্ব</th>
                    <th className="py-3 px-4 text-center">সমাধানকৃত কেস</th>
                    <th className="py-3 px-4 text-center">চলতি কেস</th>
                    <th className="py-3 px-4 text-center">গড় রেটিং</th>
                    <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {topExperts.map((exp, idx) => (
                    <tr key={exp.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center">
                          {toBnDigits(idx + 1)}
                        </span>
                        <div>
                          <span>{exp.name}</span>
                          <p className="text-[11px] text-slate-400 font-normal">{exp.currentRoleOrg || 'কৃষি বিশেষজ্ঞ'}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 font-medium">
                        {exp.specialization || 'সাধারণ কৃষি'}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-blue-600 font-mono text-xs">
                        {toBnDigits(exp.resolvedCases)} টি
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-xs text-amber-600">
                        {toBnDigits(exp.activeCases)} টি
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 font-mono">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {toBnDigits(exp.rating)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          {exp.status === 'verified' ? 'যাচাইকৃত' : 'অপেক্ষমাণ'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: CROP ANALYTICS                                    */}
        {/* ======================================================== */}
        {(activeTab === 'overview' || activeTab === 'crops') && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-emerald-600" />
                  ফসলভিত্তিক সমস্যা ও পরিদর্শন অ্যানালিটিক্স
                </h3>
                <p className="text-xs text-slate-500">কোন ফসলে সবচেয়ে বেশি রোগবালাই বা সার-সেচ সংকট তৈরি হচ্ছে</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {cropStats.slice(0, 4).map(crop => (
                <div key={crop.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{crop.nameBn}</h4>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                      {crop.categoryBn}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                    <p className="flex items-center justify-between">
                      <span>নথিভুক্ত সমস্যা:</span>
                      <strong className="text-rose-600 font-mono">{toBnDigits(crop.issuesCount)} টি</strong>
                    </p>
                    <p className="flex items-center justify-between">
                      <span>পরিদর্শন ভিউস:</span>
                      <strong className="text-slate-900 dark:text-white font-mono">{toBnDigits(crop.views || 0)} বার</strong>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

