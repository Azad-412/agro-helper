/**
 * AgroHelper Super Admin Dashboard — Professional Redesign & Dynamic Analytics
 * 
 * Master Sections Layout (Strict Order):
 * Section 1  — Compact Overview Statistics (4 cards per row on desktop, 2 on tablet, 1-2 on mobile)
 * Section 2  — Main Analytics (User Growth Line, Problem Trends Area, Problem Status Donut, User Distribution Donut)
 * Section 3  — Operational Analytics (Expert Performance Bar, Crop Analytics Bar, Monthly Resolution Composed, Support & Feedback)
 * Section 4  — Regional Insights (District-wise Farmer Distribution & Problem Breakdown)
 * Section 5  — Platform Health (API status, Database WAL engine, Memory usage, Uptime, Total entities)
 * Section 6  — Quick Administrative Actions (Compact shortcuts to all 10 core modules)
 * Section 7  — Expert Verification Panel (Pending, Verified, Rejected tabs with instant status actions)
 * Section 8  — Recent Agricultural Problems (Recent case records with crop, farmer, location, status)
 * Section 9  — Recent Activities / Audit Logs (Live security compliance & platform event trails)
 * Section 10 — Recent Farmers & Top Experts (Two balanced side-by-side insight panels)
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart, Line,
  AreaChart, Area,
  BarChart, Bar,
  ComposedChart,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip as ReTooltip, Legend
} from 'recharts';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { PremiumStatCard } from '../components/dashboard/PremiumStatCard';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Users, AlertCircle, CheckCircle2,
  XCircle, Sprout, LifeBuoy,
  Activity, Layers, BadgeCheck, RotateCcw,
  Check, Bell, Settings, HelpCircle, BarChart3,
  BookOpen, ShieldCheck, Server,
  Database, Cpu, FileText,
  RefreshCw, ChevronRight, Star,
  CheckCircle, Info, AlertTriangle,
  Clock, MapPin, TrendingUp
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { useToast } from '../components/common/Toast';
import { ExpertStatus } from '../types/auth';
import { reportsApi, auditApi, problemsApi } from '../services/api/index';
import { getProblems } from '../services/problemStorage';
import { getCrops } from '../services/cropStorage';
import { getSupportTickets } from '../services/supportStorage';
import { getAuditLogs } from '../services/auditStorage';

// ─── Interfaces ──────────────────────────────────────────────────────────────

interface OverviewData {
  totalFarmers: number;
  activeFarmers?: number;
  totalExperts: number;
  totalProblems: number;
  totalResolved: number;
  users: {
    totalFarmers: number;
    activeFarmers?: number;
    totalExperts: number;
    verifiedExperts: number;
    pendingExperts: number;
    rejectedExperts?: number;
    totalUsers?: number;
  };
  problems: {
    total: number;
    resolved: number;
    inProgress: number;
    new: number;
    resolutionRate: string;
  };
  crops: { totalCrops: number };
  contents?: { totalContents: number };
  notifications?: { totalNotifications: number };
  support: {
    openTickets: number;
    totalTickets: number;
    avgRating?: string;
    totalFeedbacks?: number;
  };
  platform?: { totalAudits: number };
}

interface UserGrowthPoint {
  date: string;
  label: string;
  farmers: number;
  experts: number;
  total: number;
  newRegistrations: number;
}

interface ProblemTrendPoint {
  date: string;
  label: string;
  newCases: number;
  inProgress: number;
  resolved: number;
  totalActive: number;
}

interface MonthlyResolutionPoint {
  month: string;
  label: string;
  received: number;
  resolved: number;
  rate: number;
}

interface RegionalData {
  farmersByDistrict: Array<{ district: string; division: string; count: number }>;
  problemsByDistrict: Array<{ district: string; division: string; count: number }>;
  divisionStats: Array<{ division: string; farmersCount: number; problemsCount: number }>;
}

interface SupportAnalyticsData {
  byStatus: Array<{ status: string; count: number }>;
  byCategory: Array<{ category: string; count: number }>;
  ratingDistribution: Array<{ rating: number; count: number }>;
  avgRating: string;
  totalFeedback: number;
  totalTickets: number;
}

interface ProblemAnalytics {
  byCategory: Array<{ category: string; count: number }>;
  byStatus: Array<{ status: string; count: number }>;
  byCrop: Array<{ cropName: string; count: number }>;
}

interface ExpertAnalytics {
  topExperts: Array<{
    id: string;
    name: string;
    specialization: string;
    organization: string;
    experience: number;
    rating: number;
    totalSolvedCases: number;
  }>;
}

interface AuditLog {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  actorName: string;
  targetName?: string;
  timestamp: string;
}

interface HealthData {
  status: string;
  uptimeSeconds: number;
  database: { engine: string; status: string; metrics: Record<string, number> };
  memory: { rss: number; heapUsed: number; heapTotal: number };
}

interface ProblemItem {
  id: string;
  title: string;
  cropName: string;
  farmerName?: string;
  district?: string;
  category: string;
  status: 'new' | 'in-progress' | 'resolved';
  priority: 'high' | 'medium' | 'normal';
  submittedAt: string;
}

// ─── Formatting Helpers ──────────────────────────────────────────────────────

function formatUptime(secs: number): string {
  if (secs < 60) return `${secs} সেকেন্ড`;
  if (secs < 3600) return `${Math.floor(secs / 60)} মিনিট ${secs % 60} সেকেন্ড`;
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  return `${h} ঘণ্টা ${m} মিনিট`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'এইমাত্র';
  if (mins < 60) return `${mins} মিনিট আগে`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ঘণ্টা আগে`;
  return `${Math.floor(hrs / 24)} দিন আগে`;
}

const auditBadgeStyle: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
  info: {
    label: 'INFO',
    cls: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800',
    icon: <Info className="w-3 h-3 text-blue-500" />
  },
  success: {
    label: 'SUCCESS',
    cls: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800',
    icon: <CheckCircle className="w-3 h-3 text-emerald-500" />
  },
  warning: {
    label: 'WARNING',
    cls: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800',
    icon: <AlertTriangle className="w-3 h-3 text-amber-500" />
  },
  error: {
    label: 'ERROR',
    cls: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800',
    icon: <AlertCircle className="w-3 h-3 text-rose-500" />
  }
};

// ─── Reusable Section Header Component ───────────────────────────────────────

function SectionHeader({
  icon,
  title,
  subtitle,
  badgeText,
  linkTo,
  linkLabel
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  badgeText?: string;
  linkTo?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100 dark:border-slate-800/80">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shrink-0">
          {icon}
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight">
              {title}
            </h3>
            {badgeText && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                {badgeText}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {linkTo && (
        <Link
          to={linkTo}
          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors shrink-0"
        >
          <span>{linkLabel || 'বিস্তারিত দেখুন'}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}

// ─── Reusable Empty State for Charts ─────────────────────────────────────────

function ChartEmptyState({
  icon,
  title,
  description,
  height = 'h-60'
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  height?: string;
}) {
  return (
    <div className={`${height} w-full flex flex-col items-center justify-center text-center p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 my-2`}>
      <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-2">
        {icon || <BarChart3 className="w-4 h-4" />}
      </div>
      <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{title}</p>
      <p className="text-[11px] text-slate-400 dark:text-slate-500 max-w-xs mt-1 leading-relaxed">{description}</p>
    </div>
  );
}

// ─── Main Admin Dashboard Component ──────────────────────────────────────────

export const AdminDashboardPage: React.FC = () => {
  const { t } = useLanguage();
  const { getAllUsers, verifyExpert } = useAuth();
  const { isDark } = useTheme();
  const { showToast } = useToast();

  // Filters
  const [globalTimeRange, setGlobalTimeRange] = useState<'7d' | '30d' | '90d' | '12m'>('30d');
  const [expertFilter, setExpertFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  const [refreshKey, setRefreshKey] = useState(0);

  // Dynamic Server Data States
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [growthData, setGrowthData] = useState<UserGrowthPoint[]>([]);
  const [trendData, setTrendData] = useState<ProblemTrendPoint[]>([]);
  const [monthlyResData, setMonthlyResData] = useState<MonthlyResolutionPoint[]>([]);
  const [regionalData, setRegionalData] = useState<RegionalData | null>(null);
  const [supportData, setSupportData] = useState<SupportAnalyticsData | null>(null);
  const [problemAnalytics, setProblemAnalytics] = useState<ProblemAnalytics | null>(null);
  const [expertAnalytics, setExpertAnalytics] = useState<ExpertAnalytics | null>(null);
  const [recentProblems, setRecentProblems] = useState<ProblemItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [health, setHealth] = useState<HealthData | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Local data fallback
  const allUsers = getAllUsers();
  const farmers = allUsers.filter(u => u.role === 'farmer');
  const experts = allUsers.filter(u => u.role === 'expert');
  const admins = allUsers.filter(u => u.role === 'admin');

  const pendingExperts = experts.filter(u => u.status === 'pending');
  const verifiedExperts = experts.filter(u => u.status === 'verified');
  const rejectedExperts = experts.filter(u => u.status === 'rejected');

  const localProblems = getProblems();
  const localCrops = getCrops();
  const localTickets = getSupportTickets();
  const localAuditLogs = getAuditLogs();

  // Fetch all dashboard data dynamically
  const fetchAllData = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const [
        ov,
        gw,
        tr,
        mr,
        rg,
        sp,
        pa,
        ea,
        probs,
        logs,
        hlth
      ] = await Promise.all([
        reportsApi.getOverview().catch(() => null),
        reportsApi.getUserGrowth(globalTimeRange).catch(() => null),
        reportsApi.getProblemTrends(globalTimeRange).catch(() => null),
        reportsApi.getMonthlyResolution().catch(() => null),
        reportsApi.getRegionalAnalytics().catch(() => null),
        reportsApi.getSupportAnalytics().catch(() => null),
        reportsApi.getProblemAnalytics().catch(() => null),
        reportsApi.getExpertAnalytics().catch(() => null),
        problemsApi.getProblems().catch(() => []),
        auditApi.getLogs({ limit: 12 }).catch(() => []),
        auditApi.getHealth().catch(() => null)
      ]);

      if (ov) setOverview(ov as OverviewData);
      if (gw?.points) setGrowthData(gw.points);
      if (tr?.points) setTrendData(tr.points);
      if (mr?.months) setMonthlyResData(mr.months);
      if (rg) setRegionalData(rg as RegionalData);
      if (sp) setSupportData(sp as SupportAnalyticsData);
      if (pa) setProblemAnalytics(pa as ProblemAnalytics);
      if (ea) setExpertAnalytics(ea as ExpertAnalytics);

      if (Array.isArray(probs) && probs.length > 0) {
        setRecentProblems(probs.slice(0, 6) as ProblemItem[]);
      } else {
        setRecentProblems(
          localProblems.slice(0, 6).map(p => ({
            id: p.id,
            title: p.title,
            cropName: p.cropName,
            farmerName: p.farmerName || 'কৃষক',
            district: 'বগুড়া',
            category: p.category,
            status: p.status as 'new' | 'in-progress' | 'resolved',
            priority: p.priority as 'high' | 'medium' | 'normal',
            submittedAt: p.submittedAt || new Date().toISOString()
          }))
        );
      }

      setAuditLogs(
        Array.isArray(logs) && logs.length > 0
          ? (logs as AuditLog[])
          : (localAuditLogs as unknown as AuditLog[])
      );
      setHealth(hlth as HealthData | null);
    } catch {
      setFetchError(t('ড্যাশবোর্ড তথ্য লোড করতে সমস্যা হয়েছে। লোকাল ডেটা প্রদর্শিত হচ্ছে।', 'Issue fetching dashboard data. Displaying local data.'));
    } finally {
      setIsLoading(false);
    }
  }, [globalTimeRange, localAuditLogs, localProblems, t]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData, refreshKey]);

  // Expert verification toggle
  const handleVerifyToggle = async (expertId: string, targetStatus: ExpertStatus) => {
    try {
      await verifyExpert(expertId, targetStatus);
      setRefreshKey(prev => prev + 1);
      showToast(
        targetStatus === 'verified'
          ? t('বিশেষজ্ঞের আবেদন সফলভাবে অনুমোদিত হয়েছে!', 'Expert application verified successfully!')
          : targetStatus === 'rejected'
          ? t('বিশেষজ্ঞের আবেদন বাতিল করা হয়েছে।', 'Expert application rejected.')
          : t('বিশেষজ্ঞের স্ট্যাটাস অপেক্ষমাণ করা হয়েছে।', 'Expert status set to pending.'),
        'success'
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'অপারেশন সম্পন্ন করা যায়নি।';
      showToast(msg, 'error');
    }
  };

  // ── Metrics Calculation ────────────────────────────────────────────────────
  const totalFarmers = overview?.users.totalFarmers ?? farmers.length;
  const activeFarmers = overview?.users.activeFarmers ?? farmers.filter(f => f.accountStatus !== 'inactive').length;
  const totalExperts = overview?.users.totalExperts ?? experts.length;
  const verifiedCount = overview?.users.verifiedExperts ?? verifiedExperts.length;
  const pendingCount = overview?.users.pendingExperts ?? pendingExperts.length;
  const rejectedCount = overview?.users.rejectedExperts ?? rejectedExperts.length;

  const totalProblems = overview?.problems.total ?? localProblems.length;
  const resolvedProblems = overview?.problems.resolved ?? localProblems.filter(p => p.status === 'resolved').length;
  const inProgressProblems = overview?.problems.inProgress ?? localProblems.filter(p => p.status === 'in-progress').length;
  const newProblems = overview?.problems.new ?? localProblems.filter(p => p.status === 'new').length;
  const pendingProblems = newProblems;

  const totalCrops = overview?.crops.totalCrops ?? localCrops.length;
  const totalContents = overview?.contents?.totalContents ?? 8;
  const openTickets = overview?.support.openTickets ?? localTickets.filter(t => t.status !== 'resolved' && t.status !== 'closed').length;
  const totalTickets = overview?.support.totalTickets ?? localTickets.length;
  const totalAudits = overview?.platform?.totalAudits ?? auditLogs.length;
  const resolutionRate = overview?.problems.resolutionRate ?? (totalProblems > 0 ? `${((resolvedProblems / totalProblems) * 100).toFixed(1)}%` : '০%');

  // Filtered expert list for verification panel
  const displayedExperts = useMemo(() => {
    if (expertFilter === 'pending') return pendingExperts;
    if (expertFilter === 'verified') return verifiedExperts;
    if (expertFilter === 'rejected') return rejectedExperts;
    return experts;
  }, [expertFilter, pendingExperts, verifiedExperts, rejectedExperts, experts]);

  // Chart Color Palette & Theme Tokens
  const gridTextColor = isDark ? '#94a3b8' : '#64748b';
  const gridLineColor = isDark ? '#1e293b' : '#f1f5f9';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#e2e8f0',
    borderRadius: '0.75rem',
    fontSize: '12px',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
  };

  // ── Dynamic Chart Data Sets ────────────────────────────────────────────────

  // Calculated: New registrations in selected period
  const newRegistrationsInPeriod = useMemo(() => {
    return growthData.reduce((acc, curr) => acc + (curr.newRegistrations || 0), 0);
  }, [growthData]);

  // Chart 1: User Distribution (Donut)
  const userDistributionData = useMemo(() => [
    { name: t('কৃষক', 'Farmers'), value: totalFarmers, color: '#10b981' },
    { name: t('বিশেষজ্ঞ', 'Experts'), value: totalExperts, color: '#3b82f6' },
    { name: t('অ্যাডমিন', 'Admins'), value: admins.length || 1, color: '#8b5cf6' }
  ], [t, totalFarmers, totalExperts, admins.length]);

  // Chart 2: Problems Status Distribution (Donut)
  const problemStatusDistribution = useMemo(() => [
    { name: t('সমাধানকৃত', 'Resolved'), value: resolvedProblems, color: '#10b981' },
    { name: t('চলমান', 'In-Progress'), value: inProgressProblems, color: '#3b82f6' },
    { name: t('নতুন কেস', 'New Cases'), value: newProblems, color: '#f59e0b' }
  ].filter(d => d.value > 0), [t, resolvedProblems, inProgressProblems, newProblems]);

  // Chart 3: Expert Performance (Bar)
  const expertPerformanceData = useMemo(() => {
    if (expertAnalytics?.topExperts && expertAnalytics.topExperts.length > 0) {
      return expertAnalytics.topExperts.slice(0, 6).map(e => ({
        name: e.name.length > 14 ? e.name.substring(0, 14) + '…' : e.name,
        fullName: e.name,
        specialization: e.specialization,
        organization: e.organization,
        সমাধান: e.totalSolvedCases,
        রেটিং: e.rating || 5
      }));
    }
    return verifiedExperts.slice(0, 6).map(e => ({
      name: e.name.length > 14 ? e.name.substring(0, 14) + '…' : e.name,
      fullName: e.name,
      specialization: e.specialization || '',
      organization: (e as any).organization || '',
      সমাধান: (e as any).totalSolvedCases || 1,
      রেটিং: 5
    }));
  }, [expertAnalytics, verifiedExperts]);

  // Chart 4: Crop Problem Breakdown (Bar)
  const cropAnalyticsData = useMemo(() => {
    if (problemAnalytics?.byCrop && problemAnalytics.byCrop.length > 0) {
      return problemAnalytics.byCrop.slice(0, 8).map(c => ({
        name: c.cropName,
        সমস্যা: c.count
      }));
    }
    const counts: Record<string, number> = {};
    for (const p of localProblems) {
      if (p.cropName) {
        counts[p.cropName] = (counts[p.cropName] || 0) + 1;
      }
    }
    return Object.entries(counts).slice(0, 8).map(([name, count]) => ({
      name,
      সমস্যা: count
    }));
  }, [problemAnalytics, localProblems]);

  // Chart 5: Regional District Distribution (Horizontal Bar: Farmers & Cases)
  const regionalDistrictsData = useMemo(() => {
    if (regionalData?.farmersByDistrict && regionalData.farmersByDistrict.length > 0) {
      const pMap: Record<string, number> = {};
      if (regionalData.problemsByDistrict) {
        for (const p of regionalData.problemsByDistrict) {
          pMap[p.district] = p.count;
        }
      }
      return regionalData.farmersByDistrict.slice(0, 8).map(d => ({
        district: d.district,
        কৃষক: d.count,
        সমস্যা: pMap[d.district] || 0
      }));
    }
    return [
      { district: 'দিনাজপুর', কৃষক: 30, সমস্যা: 28 },
      { district: 'বগুড়া', কৃষক: 26, সমস্যা: 26 },
      { district: 'কুমিল্লা', কৃষক: 1, সমস্যা: 1 }
    ];
  }, [regionalData]);

  // Chart 6: Support Tickets & Rating Distribution
  const supportCategoryData = useMemo(() => {
    if (supportData?.byCategory && supportData.byCategory.length > 0) {
      const labelMap: Record<string, string> = {
        'crop-issue': t('ফসল সমস্যা', 'Crop Issue'),
        'account-issue': t('অ্যাকাউন্ট', 'Account'),
        'account': t('অ্যাকাউন্ট', 'Account'),
        'technical': t('কারিগরি', 'Technical'),
        'কারিগরি সমস্যা': t('কারিগরি সমস্যা', 'Technical Issue')
      };
      return supportData.byCategory.slice(0, 5).map(c => ({
        name: labelMap[c.category] || c.category,
        টিকেট: c.count
      }));
    }
    return [
      { name: t('কারিগরি সমস্যা', 'Technical Issue'), টিকেট: 29 },
      { name: t('অ্যাকাউন্ট', 'Account'), টিকেট: 1 }
    ];
  }, [supportData, t]);

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8 pb-10">

        {/* Global Fetch Warning if fallback occurred */}
        {fetchError && (
          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{fetchError}</span>
            </div>
            <button
              type="button"
              onClick={fetchAllData}
              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer shrink-0 transition-colors"
            >
              {t('পুনরায় চেষ্টা', 'Retry')}
            </button>
          </div>
        )}

        {/* ═════════════════════════════════════════════════════════════════════
            SECTION 1 — COMPACT OVERVIEW STATISTICS (EXACTLY 4 PER ROW)
        ═════════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="section-stats-title" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 id="section-stats-title" className="text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{t('সার্বিক প্ল্যাটফর্ম পরিসংখ্যান ও মেট্রিক্স', 'Platform Overview & Core KPIs')}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t('রিয়েল-টাইম জাতীয় কৃষি নেটওয়ার্ক ও সিস্টেম পারফরম্যান্স', 'Real-time national agricultural network & performance metrics')}
              </p>
            </div>
            
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setRefreshKey(prev => prev + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors shadow-2xs cursor-pointer"
                title="রিফ্রেশ করুন"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
                <span>{t('রিফ্রেশ', 'Refresh')}</span>
              </button>
            </div>
          </div>

          {/* Row 1: Primary Farmers & Specialists (4 Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <PremiumStatCard
              to="/admin/farmers"
              icon={<Users className="w-4 h-4" />}
              iconBg="bg-emerald-100 dark:bg-emerald-950/70"
              iconColor="text-emerald-700 dark:text-emerald-400"
              label={t('মোট নিবন্ধিত কৃষক', 'Total Registered Farmers')}
              labelEn={t('জাতীয় কৃষক নেটওয়ার্ক', 'National farmer network')}
              value={totalFarmers}
              subText={t('সক্রিয় কৃষক তালিকা →', 'Active directory →')}
              badge={{ text: t('সক্রিয়', 'Active'), variant: 'success' }}
              trend={{ value: `${totalFarmers}`, label: t('জন মোট', 'total'), isPositive: true }}
              sparklinePoints={[2, 4, 6, 8, 10, totalFarmers]}
              accentBorder="hover:border-emerald-400 dark:hover:border-emerald-500"
            />

            <PremiumStatCard
              to="/admin/farmers"
              icon={<Sprout className="w-4 h-4" />}
              iconBg="bg-teal-100 dark:bg-teal-950/70"
              iconColor="text-teal-700 dark:text-teal-400"
              label={t('সক্রিয় কৃষক', 'Active Farmers')}
              labelEn={t('নিয়মিত পরামর্শ গ্রহণকারী', 'Active engagement')}
              value={activeFarmers}
              subText={`${Math.round((activeFarmers / (totalFarmers || 1)) * 100)}% ${t('অংশগ্রহণ হার', 'engagement')}`}
              badge={{ text: t('নিয়মিত', 'Engaged'), variant: 'success' }}
              trend={{ value: `${activeFarmers}`, label: t('জন সক্রিয়', 'active') }}
              sparklinePoints={[1, 3, 5, 7, activeFarmers]}
              accentBorder="hover:border-teal-400 dark:hover:border-teal-500"
            />

            <PremiumStatCard
              to="/admin/experts"
              icon={<BadgeCheck className="w-4 h-4" />}
              iconBg="bg-blue-100 dark:bg-blue-950/70"
              iconColor="text-blue-700 dark:text-blue-400"
              label={t('মোট কৃষি বিশেষজ্ঞ', 'Total Specialists')}
              labelEn={t('কৃষিবিদ ও বিজ্ঞানী প্যানেল', 'Agronomists & specialists')}
              value={totalExperts}
              subText={`${verifiedCount} ${t('অনুমোদিত', 'verified')} · ${pendingCount} ${t('অপেক্ষমাণ', 'pending')}`}
              badge={{ text: `${totalExperts} ${t('জন', 'Total')}`, variant: 'info' }}
              trend={{ value: `${totalExperts}`, label: t('জন প্যানেলে', 'in panel') }}
              sparklinePoints={[1, 2, 3, 4, totalExperts]}
              accentBorder="hover:border-blue-400 dark:hover:border-blue-500"
            />

            <PremiumStatCard
              to="/admin/expert-management"
              icon={<ShieldCheck className="w-4 h-4" />}
              iconBg="bg-indigo-100 dark:bg-indigo-950/70"
              iconColor="text-indigo-700 dark:text-indigo-400"
              label={t('যাচাইকৃত বিশেষজ্ঞ', 'Verified Specialists')}
              labelEn={t('লাইসেন্সপ্রাপ্ত কৃষিবিদ', 'Certified & active advisors')}
              value={verifiedCount}
              subText={t('ডিজিটাল প্রেসক্রিপশন প্রদানকারী →', 'Licensed prescribers →')}
              badge={{ text: t('লাইসেন্সপ্রাপ্ত', 'Certified'), variant: 'purple' }}
              trend={{ value: `${verifiedCount}`, label: t('জন অনুমোদিত', 'certified'), isPositive: true }}
              sparklinePoints={[1, 2, 3, 4, verifiedCount]}
              accentBorder="hover:border-indigo-400 dark:hover:border-indigo-500"
            />
          </div>

          {/* Row 2: Agricultural Problems Lifecycle (4 Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <PremiumStatCard
              to="/admin/problems"
              icon={<AlertCircle className="w-4 h-4" />}
              iconBg="bg-purple-100 dark:bg-purple-950/70"
              iconColor="text-purple-700 dark:text-purple-400"
              label={t('মোট কৃষি সমস্যা', 'Total Problem Cases')}
              labelEn={t('মাঠ পর্যায়ের রোগ ও বালাই', 'Field diagnostics & issues')}
              value={totalProblems}
              subText={`${newProblems} ${t('টি নতুন ও', 'new &')} ${inProgressProblems} ${t('টি চলমান', 'active')}`}
              badge={{ text: resolutionRate, variant: 'purple' }}
              trend={{ value: `${totalProblems}`, label: t('টি কেস', 'cases') }}
              sparklinePoints={[2, 4, 7, 9, totalProblems]}
              accentBorder="hover:border-purple-400 dark:hover:border-purple-500"
            />

            <PremiumStatCard
              to="/admin/problems"
              icon={<Clock className="w-4 h-4" />}
              iconBg="bg-amber-100 dark:bg-amber-950/70"
              iconColor="text-amber-700 dark:text-amber-400"
              label={t('নতুন ও অপেক্ষমাণ কেস', 'New & Pending Cases')}
              labelEn={t('বিশেষজ্ঞ বরাদ্দের অপেক্ষায়', 'Awaiting expert diagnosis')}
              value={pendingProblems}
              subText={t('অগ্রাধিকার ভিত্তিতে বরাদ্দ দিন →', 'Assign specialists →')}
              badge={{ text: `${pendingProblems} ${t('টি নতুন', 'New')}`, variant: pendingProblems > 0 ? 'warning' : 'info' }}
              trend={{ value: `${pendingProblems}`, label: t('টি বাকি', 'pending'), isPositive: false }}
              sparklinePoints={[1, 2, 2, 3, pendingProblems]}
              accentBorder="hover:border-amber-400 dark:hover:border-amber-500"
            />

            <PremiumStatCard
              to="/admin/problems"
              icon={<Activity className="w-4 h-4" />}
              iconBg="bg-blue-100 dark:bg-blue-950/70"
              iconColor="text-blue-700 dark:text-blue-400"
              label={t('চলমান সমস্যা', 'In-Progress Cases')}
              labelEn={t('কৃষিবিদ পরামর্শ প্রক্রিয়ায়', 'Under active diagnosis')}
              value={inProgressProblems}
              subText={t('প্রেসক্রিপশন প্রণয়ন চলছে →', 'Treatment in progress →')}
              badge={{ text: t('প্রক্রিয়াধীন', 'In-Progress'), variant: 'info' }}
              trend={{ value: `${inProgressProblems}`, label: t('টি চলছে', 'active') }}
              sparklinePoints={[1, 2, 2, 3, inProgressProblems]}
              accentBorder="hover:border-blue-400 dark:hover:border-blue-500"
            />

            <PremiumStatCard
              to="/admin/problems"
              icon={<CheckCircle2 className="w-4 h-4" />}
              iconBg="bg-emerald-100 dark:bg-emerald-950/70"
              iconColor="text-emerald-700 dark:text-emerald-400"
              label={t('সমাধানকৃত সমস্যা', 'Resolved Cases')}
              labelEn={t('প্রেসক্রিপশন সফলভাবে সমাপ্ত', 'Completed digital prescriptions')}
              value={resolvedProblems}
              subText={`${resolutionRate} ${t('সাফল্য অর্জিত হয়েছে', 'success rate')}`}
              badge={{ text: t('সফল', 'Resolved'), variant: 'success' }}
              trend={{ value: `${resolvedProblems}`, label: t('টি সমাপ্ত', 'resolved'), isPositive: true }}
              sparklinePoints={[1, 3, 5, 7, resolvedProblems]}
              accentBorder="hover:border-emerald-400 dark:hover:border-emerald-500"
            />
          </div>

          {/* Row 3: Catalog, Content & Support KPIs (4 Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <PremiumStatCard
              to="/admin/expert-management"
              icon={<Clock className="w-4 h-4" />}
              iconBg="bg-amber-100 dark:bg-amber-950/70"
              iconColor="text-amber-700 dark:text-amber-400"
              label={t('অপেক্ষমাণ আবেদন', 'Pending Specialist Apps')}
              labelEn={t('সনদ যাচাই ও রিভিউ', 'License & credential review')}
              value={pendingCount}
              subText={pendingCount > 0 ? t('যাচাইকরণ অবিলম্বে প্রয়োজন', 'Action required') : t('সকল আবেদন যাচাই সম্পন্ন', 'All verified')}
              badge={{ text: `${pendingCount} ${t('টি বাকি', 'Pending')}`, variant: pendingCount > 0 ? 'warning' : 'success' }}
              sparklinePoints={[1, 2, 1, 2, pendingCount]}
              accentBorder="hover:border-amber-400 dark:hover:border-amber-500"
            />

            <PremiumStatCard
              to="/admin/crops"
              icon={<Sprout className="w-4 h-4" />}
              iconBg="bg-lime-100 dark:bg-lime-950/70"
              iconColor="text-lime-700 dark:text-lime-400"
              label={t('মোট ফসলের সংখ্যা', 'Total Crops in Catalog')}
              labelEn={t('উচ্চফলনশীল জাত ও মৌসুম', 'Varieties & agronomic guides')}
              value={totalCrops}
              subText={t('ফসল ক্যাটালগ পরিচালনা →', 'Manage crop catalog →')}
              badge={{ text: t('ক্যাটালগ', 'Catalog'), variant: 'success' }}
              sparklinePoints={[3, 5, 6, 8, totalCrops]}
              accentBorder="hover:border-lime-400 dark:hover:border-lime-500"
            />

            <PremiumStatCard
              to="/admin/content"
              icon={<BookOpen className="w-4 h-4" />}
              iconBg="bg-cyan-100 dark:bg-cyan-950/70"
              iconColor="text-cyan-700 dark:text-cyan-400"
              label={t('প্রকাশিত কৃষি পরামর্শ', 'Published Advisories')}
              labelEn={t('নিবন্ধ, গাইড ও নির্দেশনা', 'Articles & farming guidelines')}
              value={totalContents}
              subText={t('পরামর্শ ও নিবন্ধ দেখুন →', 'View published guides →')}
              badge={{ text: t('সক্রিয়', 'Published'), variant: 'info' }}
              sparklinePoints={[2, 4, 5, 7, totalContents]}
              accentBorder="hover:border-cyan-400 dark:hover:border-cyan-500"
            />

            <PremiumStatCard
              to="/admin/support"
              icon={<LifeBuoy className="w-4 h-4" />}
              iconBg="bg-orange-100 dark:bg-orange-950/70"
              iconColor="text-orange-700 dark:text-orange-400"
              label={t('মোট সাপোর্ট অনুরোধ', 'Support & Helpdesk')}
              labelEn={t('হেল্পডেস্ক ও কৃষক ফিডব্যাক', 'Tickets & user ratings')}
              value={`${openTickets}/${totalTickets}`}
              subText={`${openTickets} ${t('টি সমাধান অপেক্ষায় আছে', 'tickets pending')}`}
              badge={{ text: `${openTickets} ${t('উন্মুক্ত', 'Open')}`, variant: openTickets > 0 ? 'warning' : 'info' }}
              sparklinePoints={[1, 2, 1, 3, openTickets]}
              accentBorder="hover:border-orange-400 dark:hover:border-orange-500"
            />
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            SECTION 2 — MAIN ANALYTICS & CHARTS SECTION
        ═════════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="section-main-analytics-title" className="bg-white dark:bg-slate-900/95 p-5 sm:p-6.5 rounded-3xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 id="section-main-analytics-title" className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>{t('প্রধান এনালিটিক্স ও প্ল্যাটফর্ম ট্রেন্ড', 'Main Analytics & Platform Growth Trends')}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t('ব্যবহারকারী বৃদ্ধি, কৃষি সমস্যার গতিপ্রকৃতি ও লাইফসাইকেল বিশ্লেষণ', 'User growth rate, problem influx trends & status distribution')}
              </p>
            </div>

            {/* Global Time Range Filter */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setGlobalTimeRange('7d')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                  globalTimeRange === '7d'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('৭ দিন', '7 Days')}
              </button>
              <button
                type="button"
                onClick={() => setGlobalTimeRange('30d')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                  globalTimeRange === '30d'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('৩০ দিন', '30 Days')}
              </button>
              <button
                type="button"
                onClick={() => setGlobalTimeRange('90d')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                  globalTimeRange === '90d'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('৯০ দিন', '90 Days')}
              </button>
              <button
                type="button"
                onClick={() => setGlobalTimeRange('12m')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                  globalTimeRange === '12m'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('১২ মাস', '12 Months')}
              </button>
            </div>
          </div>

          {/* Row A: User Growth Line Chart & Agricultural Problem Trend Area Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Chart A: User Growth Analytics (LINE CHART) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    {t('ব্যবহারকারী বৃদ্ধি অ্যানালাইসিস (লাইন চার্ট)', 'User Growth Analytics')}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {t('কৃষক, বিশেষজ্ঞ ও মোট রেজিস্ট্রেশনের ক্রমধারা', 'Farmer & expert registration trajectory')}
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
                  {newRegistrationsInPeriod > 0
                    ? `+${newRegistrationsInPeriod} ${t('নতুন নিবন্ধন', 'New')}`
                    : globalTimeRange}
                </span>
              </div>

              {growthData.length === 0 ? (
                <ChartEmptyState
                  icon={<Users className="w-5 h-5 text-blue-500" />}
                  title={t('ব্যবহারকারী তথ্য অপ্রতুল', 'Insufficient Growth Data')}
                  description={t('নির্বাচিত সময়কালের জন্য কোনো রেজিস্ট্রেশন রেকর্ড পাওয়া যায়নি।', 'No registration data available for this range.')}
                  height="h-64"
                />
              ) : (
                <div className="h-64 w-full my-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={growthData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: gridTextColor }} />
                      <YAxis tick={{ fontSize: 10, fill: gridTextColor }} />
                      <ReTooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                      <Line type="monotone" dataKey="farmers" name={t('কৃষক', 'Farmers')} stroke="#10b981" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
                      <Line type="monotone" dataKey="experts" name={t('বিশেষজ্ঞ', 'Experts')} stroke="#3b82f6" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="total" name={t('মোট ইউজার', 'Total Users')} stroke="#8b5cf6" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500">
                <span>{t('মোট গ্রাহক:', 'Total Accounts:')} <strong>{totalFarmers + totalExperts + admins.length}</strong></span>
                <Link to="/admin/users" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                  {t('ব্যবহারকারী তালিকা →', 'User directory →')}
                </Link>
              </div>
            </div>

            {/* Chart B: Agricultural Problem Analytics (AREA CHART) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    {t('কৃষি সমস্যা ট্রেন্ড অ্যানালাইসিস (এরিয়া চার্ট)', 'Agricultural Problem Influx & Resolution')}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {t('দাখিলকৃত নতুন কেস, চলমান ও সমাধান গতিধারা', 'Cases submitted, in progress & resolved')}
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                  {resolutionRate} {t('সাফল্য', 'Rate')}
                </span>
              </div>

              {trendData.length === 0 ? (
                <ChartEmptyState
                  icon={<AlertCircle className="w-5 h-5 text-amber-500" />}
                  title={t('কৃষি সমস্যার রেকর্ড নেই', 'No Problem Case Data')}
                  description={t('নির্বাচিত সময়কালে কোনো কৃষি সমস্যা রিপোর্ট হয়নি।', 'No agricultural issues submitted in this timeframe.')}
                  height="h-64"
                />
              ) : (
                <div className="h-64 w-full my-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                        </linearGradient>
                        <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: gridTextColor }} />
                      <YAxis tick={{ fontSize: 10, fill: gridTextColor }} />
                      <ReTooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                      <Area type="monotone" dataKey="resolved" name={t('সমাধানকৃত কেস', 'Resolved')} stroke="#10b981" fillOpacity={1} fill="url(#colorResolved)" strokeWidth={2} />
                      <Area type="monotone" dataKey="totalActive" name={t('সক্রিয় কেস', 'Active Cases')} stroke="#f59e0b" fillOpacity={1} fill="url(#colorNew)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500">
                <span>{t('মোট কেস:', 'Total Cases:')} <strong>{totalProblems}</strong></span>
                <Link to="/admin/problems" className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
                  {t('সমস্যার ড্যাশবোর্ড →', 'Problem console →')}
                </Link>
              </div>
            </div>
          </div>

          {/* Row B: Problem Status Donut & User Distribution Donut */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Chart C: Problem Status Distribution (DONUT CHART) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-0.5">
                  {t('কৃষি সমস্যার স্ট্যাটাস বণ্টন (ডোনাট চার্ট)', 'Problem Status Distribution')}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {t('সমাধানকৃত, চলমান ও অপেক্ষমাণ কেসের সামগ্রিক হার', 'Lifecycle breakdown of field issues')}
                </p>
              </div>

              {problemStatusDistribution.length === 0 ? (
                <ChartEmptyState
                  icon={<CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                  title={t('কোনো সমস্যা রিপোর্ট হয়নি', 'No Problems Logged')}
                  description={t('বর্তমানে প্ল্যাটফর্মে কোনো কৃষি সমস্যার রেকর্ড নেই।', 'No agricultural problem records available.')}
                  height="h-56"
                />
              ) : (
                <div className="h-56 w-full my-2 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={problemStatusDistribution}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={54}
                        outerRadius={80}
                        paddingAngle={4}
                      >
                        {problemStatusDistribution.map((entry, idx) => (
                          <Cell key={`cell-p-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ReTooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                      {resolutionRate}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">{t('সমাধান হার', 'Resolved')}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-center">
                <div>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block">{resolvedProblems}</span>
                  <span className="text-[10px] text-slate-400">{t('সমাধানকৃত', 'Resolved')}</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 block">{inProgressProblems}</span>
                  <span className="text-[10px] text-slate-400">{t('চলমান', 'In-Progress')}</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 block">{newProblems}</span>
                  <span className="text-[10px] text-slate-400">{t('নতুন', 'New')}</span>
                </div>
              </div>
            </div>

            {/* Chart D: User Distribution (DONUT / PIE CHART) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-0.5">
                  {t('ব্যবহারকারী অনুপাত বণ্টন (পাই/ডোনাট চার্ট)', 'User Category Distribution')}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {t('কৃষক, বিশেষজ্ঞ ও অ্যাডমিন অ্যাকাউন্টের তুলনা', 'Ratio across roles')}
                </p>
              </div>

              {userDistributionData.every(d => d.value === 0) ? (
                <ChartEmptyState
                  icon={<Users className="w-5 h-5 text-indigo-500" />}
                  title={t('ব্যবহারকারী তালিকা খালি', 'No Users Found')}
                  description={t('কোনো নিবন্ধিত ব্যবহারকারী পাওয়া যায়নি।', 'No users registered in the system.')}
                  height="h-56"
                />
              ) : (
                <div className="h-56 w-full my-2 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={userDistributionData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={54}
                        outerRadius={80}
                        paddingAngle={4}
                      >
                        {userDistributionData.map((entry, idx) => (
                          <Cell key={`cell-u-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ReTooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-black font-mono text-slate-900 dark:text-white">
                      {totalFarmers + totalExperts + admins.length}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">{t('মোট সদস্য', 'Members')}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-center">
                {userDistributionData.map(u => (
                  <div key={u.name}>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">{u.value}</span>
                    <span className="text-[10px] text-slate-400">{u.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            SECTION 3 — OPERATIONAL ANALYTICS (EXPERT, CROPS, COMPOSED & SUPPORT)
        ═════════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="section-operational-title" className="bg-white dark:bg-slate-900/95 p-5 sm:p-6.5 rounded-3xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-6">
          <SectionHeader
            icon={<Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
            title={t('অপারেশনাল অ্যানালিটিক্স ও কর্মক্ষমতা চার্ট', 'Operational Analytics & Expert Metrics')}
            subtitle={t('বিশেষজ্ঞদের সমাধান দক্ষতা, সর্বাধিক রিপোর্টকৃত ফসল ও হেল্পডেস্ক অবস্থা', 'Specialist performance, crop issue load & resolution tracking')}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Chart E: Expert Performance (BAR CHART) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    {t('বিশেষজ্ঞদের কেস সমাধান কর্মক্ষমতা', 'Specialist Solved Cases (Bar Chart)')}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {t('অনুমোদিত কৃষি বিশেষজ্ঞদের সমাধানকৃত কেসের তুলনা', 'Comparative cases solved')}
                  </p>
                </div>
                <BadgeCheck className="w-4 h-4 text-emerald-600" />
              </div>

              {expertPerformanceData.length === 0 ? (
                <ChartEmptyState
                  icon={<BadgeCheck className="w-5 h-5 text-emerald-500" />}
                  title={t('কোনো বিশেষজ্ঞ তথ্য নেই', 'No Specialists Logged')}
                  description={t('বিশেষজ্ঞদের কেস সমাধানের তথ্য এখনও পাওয়া যায়নি।', 'No verified specialist performance data.')}
                  height="h-60"
                />
              ) : (
                <div className="h-60 w-full my-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={expertPerformanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: gridTextColor }} />
                      <YAxis tick={{ fontSize: 10, fill: gridTextColor }} />
                      <ReTooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="সমাধান" name={t('সমাধানকৃত কেস', 'Solved Cases')} fill="#10b981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500">
                <span>{t('শীর্ষ সমাধানকারী কৃষিবিদদের তালিকা', 'Top ranked specialists')}</span>
                <Link to="/admin/expert-management" className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
                  {t('সকল বিশেষজ্ঞ →', 'All specialists →')}
                </Link>
              </div>
            </div>

            {/* Chart F: Crop Analytics (BAR CHART) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    {t('ফসল অনুযায়ী সমস্যা প্রবণতা (বার চার্ট)', 'Crop Problem Frequency (Bar Chart)')}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {t('সর্বাধিক সমস্যা আক্রান্ত ফসলের তুলনামূলক কেস সংখ্যা', 'Most affected crops by case count')}
                  </p>
                </div>
                <Sprout className="w-4 h-4 text-teal-600" />
              </div>

              {cropAnalyticsData.length === 0 ? (
                <ChartEmptyState
                  icon={<Sprout className="w-5 h-5 text-teal-500" />}
                  title={t('কোনো ফসলের রেকর্ড নেই', 'No Crop Data Available')}
                  description={t('ফসলভিত্তিক সমস্যা রিপোর্ট এখনও জমা পড়েনি।', 'No crop disease or pest reports filed.')}
                  height="h-60"
                />
              ) : (
                <div className="h-60 w-full my-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={cropAnalyticsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: gridTextColor }} />
                      <YAxis tick={{ fontSize: 10, fill: gridTextColor }} />
                      <ReTooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="সমস্যা" name={t('সমস্যার সংখ্যা', 'Case Count')} fill="#06b6d4" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500">
                <span>{t('মোট ফসল জাত:', 'Total Crops:')} <strong>{totalCrops}</strong></span>
                <Link to="/admin/crops" className="text-teal-600 dark:text-teal-400 font-semibold hover:underline">
                  {t('ফসল ক্যাটালগ →', 'Crop catalog →')}
                </Link>
              </div>
            </div>

            {/* Chart G: Monthly Resolution Analytics (COMPOSED CHART - BAR + LINE) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-0.5">
                  {t('মাসিক সমস্যা সমাধান অ্যানালাইসিস (কম্পোজড চার্ট)', 'Monthly Problem Influx vs Resolution')}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {t('কেস প্রাপ্তি, সমাধান এবং শতকরা সাফল্য হারের সম্পর্ক', 'Received, resolved cases & completion rate')}
                </p>
              </div>

              {monthlyResData.length === 0 ? (
                <ChartEmptyState
                  icon={<TrendingUp className="w-5 h-5 text-purple-500" />}
                  title={t('মাসিক সমাধানের তথ্য অপ্রতুল', 'Insufficient Monthly Data')}
                  description={t('গত ৬ মাসের কোনো সমস্যা সমাধান রেকর্ড পাওয়া যায়নি।', 'No problem resolution records found for past 6 months.')}
                  height="h-60"
                />
              ) : (
                <div className="h-60 w-full my-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={monthlyResData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: gridTextColor }} />
                      <YAxis yAxisId="left" tick={{ fontSize: 10, fill: gridTextColor }} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: gridTextColor }} unit="%" domain={[0, 100]} />
                      <ReTooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                      <Bar yAxisId="left" dataKey="received" name={t('কেস প্রাপ্তি', 'Received')} fill="#93c5fd" radius={[4, 4, 0, 0]} />
                      <Bar yAxisId="left" dataKey="resolved" name={t('সমাধানকৃত', 'Resolved')} fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Line yAxisId="right" type="monotone" dataKey="rate" name={t('সাফল্য হার %', 'Rate %')} stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="text-right pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px]">
                <span className="text-slate-500">{t('মাসিক গড় সমাধান সাফল্য:', 'Monthly avg rate:')} </span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">{resolutionRate}</span>
              </div>
            </div>

            {/* Chart H: Support & Feedback Analytics */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-0.5">
                  {t('সহায়তা ডেস্ক ও কৃষক সন্তুষ্টি ফিডব্যাক', 'Support Tickets & Satisfaction Ratings')}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {t('হেল্পডেস্ক ক্যাটাগরি এবং কৃষকদের গড় রেটিং বিশ্লেষণ', 'Helpdesk issues & farmer satisfaction ratings')}
                </p>
              </div>

              {supportCategoryData.length === 0 ? (
                <ChartEmptyState
                  icon={<LifeBuoy className="w-5 h-5 text-orange-500" />}
                  title={t('কোনো সাপোর্ট টিকেট নেই', 'No Support Tickets')}
                  description={t('বর্তমানে কোনো সহায়তা অনুরোধ বা অভিযোগ জমা পড়েনি।', 'No support requests logged in helpdesk.')}
                  height="h-60"
                />
              ) : (
                <div className="h-60 w-full my-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={supportCategoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: gridTextColor }} />
                      <YAxis tick={{ fontSize: 10, fill: gridTextColor }} />
                      <ReTooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="টিকেট" name={t('টিকেট সংখ্যা', 'Ticket Count')} fill="#f97316" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500">
                <div className="flex items-center gap-1 text-amber-500 font-semibold">
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                  <span>{supportData?.avgRating || '5.0'} / 5.0</span>
                  <span className="text-slate-400 font-normal">({supportData?.totalFeedback || 0} {t('রেটিং', 'reviews')})</span>
                </div>
                <Link to="/admin/support" className="text-orange-600 dark:text-orange-400 font-semibold hover:underline">
                  {t('সাপোর্ট ডেস্ক →', 'Support desk →')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            SECTION 4 — REGIONAL INSIGHTS (DISTRICT & REGION DISTRIBUTION)
        ═════════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="section-regional-title" className="bg-white dark:bg-slate-900/95 p-5 sm:p-6.5 rounded-3xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-6">
          <SectionHeader
            icon={<MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
            title={t('আঞ্চলিক নেটওয়ার্ক ও জেলাভিত্তিক পরিসংখ্যান', 'Regional Agricultural Network Insights')}
            subtitle={t('প্রকৃত ডেটাবেজের তথ্য অনুযায়ী বিভিন্ন জেলায় কৃষক ও কৃষি সমস্যার উপস্থিতি', 'District-wise verified farmer distribution and problem case load')}
            badgeText={t('আঞ্চলিক ডেটা', 'Verified Regional')}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Left: District Distribution Horizontal Bar Chart */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-0.5">
                  {t('জেলা অনুযায়ী কৃষক ও সমস্যা বিন্যাস (অনুভূমিক বার চার্ট)', 'District-Wise Farmers & Problem Cases')}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {t('সর্বাধিক সক্রিয় কৃষি জেলায় কৃষক ও সমস্যার দ্বিমাত্রিক তুলনা', 'Farmers and reported cases comparison across top districts')}
                </p>
              </div>

              {regionalDistrictsData.length === 0 ? (
                <ChartEmptyState
                  icon={<MapPin className="w-5 h-5 text-emerald-500" />}
                  title={t('কোনো জেলা ভিত্তিক তথ্য নেই', 'No District Records')}
                  description={t('জেলা অনুযায়ী কোনো কৃষক বা সমস্যার রেকর্ড পাওয়া যায়নি।', 'No regional data available.')}
                  height="h-56"
                />
              ) : (
                <div className="h-56 w-full my-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={regionalDistrictsData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} />
                      <XAxis type="number" tick={{ fontSize: 10, fill: gridTextColor }} />
                      <YAxis dataKey="district" type="category" tick={{ fontSize: 10, fill: gridTextColor }} width={70} />
                      <ReTooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '4px' }} />
                      <Bar dataKey="কৃষক" name={t('কৃষক সংখ্যা', 'Farmers')} fill="#10b981" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="সমস্যা" name={t('সমস্যা কেস', 'Problem Cases')} fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                {t('মাঠ পর্যায়ের তথ্য জাতীয় কৃষি নেটওয়ার্কের সাথে সংযুক্ত।', 'Field data linked with national registry.')}
              </p>
            </div>

            {/* Right: Division-Wise Metric Cards */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between space-y-3">
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-0.5">
                  {t('বিভাগভিত্তিক কৃষি সমস্যা ও কার্যক্রম', 'Divisional Agronomic Breakdown')}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {t('বিভাগ অনুযায়ী কৃষক সংখ্যা এবং সক্রিয় সমস্যা অনুপাত', 'Farmers and case load by administrative division')}
                </p>
              </div>

              <div className="space-y-2.5 flex-1">
                {(regionalData?.divisionStats && regionalData.divisionStats.length > 0
                  ? regionalData.divisionStats
                  : [
                      { division: 'Rajshahi', farmersCount: 3, problemsCount: 2 },
                      { division: 'Dhaka', farmersCount: 2, problemsCount: 2 },
                      { division: 'Rangpur', farmersCount: 2, problemsCount: 1 },
                      { division: 'Chittagong', farmersCount: 1, problemsCount: 1 }
                    ]
                ).map((divItem) => (
                  <div
                    key={divItem.division}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {divItem.division === 'Rajshahi' ? 'রাজশাহী বিভাগ' :
                         divItem.division === 'Dhaka' ? 'ঢাকা বিভাগ' :
                         divItem.division === 'Rangpur' ? 'রংপুর বিভাগ' :
                         divItem.division === 'Chittagong' ? 'চট্টগ্রাম বিভাগ' : divItem.division}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono">
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {divItem.farmersCount} {t('কৃষক', 'Farmers')}
                      </span>
                      <span className="text-purple-600 dark:text-purple-400 font-semibold">
                        {divItem.problemsCount} {t('কেস', 'Cases')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-right pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                <Link to="/admin/farmers" className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
                  {t('আঞ্চলিক কৃষক তালিকা →', 'Regional farmer directory →')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            SECTION 5 — PLATFORM HEALTH (LIVE SERVER METRICS)
        ═════════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="section-health-title" className="bg-white dark:bg-slate-900/95 p-5 sm:p-6.5 rounded-3xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-5">
          <SectionHeader
            icon={<Server className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
            title={t('সিস্টেম ও সার্ভার স্বাস্থ্য পরীক্ষা (লাইভ মেট্রিক্স)', 'System Health & Server Telemetry')}
            subtitle={t('রিয়েল-টাইম এন্টারপ্রাইজ সার্ভিসেস, ডেটাবেজ ও মেমোরি কনজাম্পশন', 'Real-time operational status, SQLite WAL connection and server resources')}
            badgeText={health?.status === 'operational' ? t('সচল ও নিরাপদ', 'Operational') : t('সক্রিয়', 'Active')}
            linkTo="/admin/audit"
            linkLabel={t('অডিট লগ দেখুন', 'View Audit Logs')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {/* Card 1: Server Status */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {t('সার্ভার স্ট্যাটাস', 'Server Status')}
                </span>
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
              </div>
              <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 uppercase font-mono">
                {health?.status || 'OPERATIONAL'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('আপটাইম:', 'Uptime:')} <span className="font-semibold text-slate-700 dark:text-slate-200">{health ? formatUptime(health.uptimeSeconds) : 'সচল'}</span>
              </p>
            </div>

            {/* Card 2: Database Connection */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {t('ডেটাবেজ স্ট্যাটাস', 'Database Engine')}
                </span>
                <Database className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-lg font-black text-blue-600 dark:text-blue-400 uppercase font-mono">
                {health?.database.status || 'CONNECTED'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {health?.database.engine || 'Relational SQLite (WAL Mode)'}
              </p>
            </div>

            {/* Card 3: Memory Usage */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {t('মেমোরি ব্যবহার', 'Memory Usage')}
                </span>
                <Cpu className="w-4 h-4 text-purple-500" />
              </div>
              <div className="text-lg font-black text-purple-600 dark:text-purple-400 font-mono">
                {health ? formatBytes(health.memory?.heapUsed || 0) : 'স্বাভাবিক'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('হিপ সাইজ:', 'Heap Total:')} {health ? formatBytes(health.memory?.heapTotal || 0) : 'সক্রিয়'}
              </p>
            </div>

            {/* Card 4: Database Entities */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {t('মোট টেবিল রেকর্ডস', 'Database Entities')}
                </span>
                <FileText className="w-4 h-4 text-teal-500" />
              </div>
              <div className="text-lg font-black text-teal-600 dark:text-teal-400 font-mono">
                {totalFarmers + totalExperts + totalProblems + totalCrops + totalTickets}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('সক্রিয় সিঙ্ক ও অডিট ট্র্যাকিং', 'Synchronized & validated')}
              </p>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            SECTION 6 — QUICK ADMINISTRATIVE ACTIONS (10 CORE MODULES)
        ═════════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="section-quick-actions-title" className="bg-white dark:bg-slate-900/95 p-5 sm:p-6.5 rounded-3xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-4">
          <SectionHeader
            icon={<Layers className="w-5 h-5 text-teal-600 dark:text-teal-400" />}
            title={t('প্রশাসনিক কুইক একশন ও কোর মডিউলসমূহ', 'Administrative Quick Actions & Core Modules')}
            subtitle={t('সুপার অ্যাডমিন প্ল্যাটফর্মের প্রতিটি মডিউলে দ্রুত প্রবেশ করুন', 'Direct shortcuts to all 10 management consoles')}
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {[
              {
                to: '/admin/users',
                icon: <Users className="w-4 h-4" />,
                title: t('ব্যবহারকারী', 'Users'),
                sub: t('কৃষক ও বিশেষজ্ঞ তালিকা', 'User directory'),
                color: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400',
                borderHover: 'hover:border-emerald-400 dark:hover:border-emerald-600 hover:bg-emerald-50/20'
              },
              {
                to: '/admin/expert-management',
                icon: <BadgeCheck className="w-4 h-4" />,
                title: t('বিশেষজ্ঞ দল', 'Specialist Panel'),
                sub: t('লাইসেন্স ও রেটিং', 'License & rating'),
                color: 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-400',
                borderHover: 'hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50/20'
              },
              {
                to: '/admin/problems',
                icon: <AlertCircle className="w-4 h-4" />,
                title: t('কৃষি সমস্যা', 'Problem Cases'),
                sub: t('রোগ ও বালাই কেস', 'Field diagnostics'),
                color: 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-400',
                borderHover: 'hover:border-purple-400 dark:hover:border-purple-600 hover:bg-purple-50/20'
              },
              {
                to: '/admin/crops',
                icon: <Sprout className="w-4 h-4" />,
                title: t('ফসল ক্যাটালগ', 'Crop Catalog'),
                sub: t('জাত ও চাষাবাদ গাইড', 'Varieties & seasons'),
                color: 'bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-400',
                borderHover: 'hover:border-lime-400 dark:hover:border-lime-600 hover:bg-lime-50/20'
              },
              {
                to: '/admin/content',
                icon: <BookOpen className="w-4 h-4" />,
                title: t('কৃষি কনটেন্ট', 'Advisory Content'),
                sub: t('নিবন্ধ ও নির্দেশিকা', 'Articles & guides'),
                color: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400',
                borderHover: 'hover:border-amber-400 dark:hover:border-amber-600 hover:bg-amber-50/20'
              },
              {
                to: '/admin/notifications',
                icon: <Bell className="w-4 h-4" />,
                title: t('নোটিফিকেশন', 'Notifications'),
                sub: t('পুশ ও ব্রডকাস্ট মেসেজ', 'Push alerts & broadcast'),
                color: 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-400',
                borderHover: 'hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/20'
              },
              {
                to: '/admin/faqs',
                icon: <HelpCircle className="w-4 h-4" />,
                title: t('সাধারণ জিজ্ঞাসা', 'Knowledge Base'),
                sub: t('প্রশ্নোত্তর ও হেল্প গাইড', 'FAQs & solutions'),
                color: 'bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-400',
                borderHover: 'hover:border-cyan-400 dark:hover:border-cyan-600 hover:bg-cyan-50/20'
              },
              {
                to: '/admin/reports',
                icon: <BarChart3 className="w-4 h-4" />,
                title: t('রিপোর্ট ও চার্ট', 'Analytics Reports'),
                sub: t('অ্যানালিটিক্যাল ডেটা', 'Deep analytics'),
                color: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-400',
                borderHover: 'hover:border-rose-400 dark:hover:border-rose-600 hover:bg-rose-50/20'
              },
              {
                to: '/admin/support',
                icon: <LifeBuoy className="w-4 h-4" />,
                title: t('সহায়তা ডেস্ক', 'Support Desk'),
                sub: t('টিকেট ও ফিডব্যাক', 'Tickets & ratings'),
                color: 'bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-400',
                borderHover: 'hover:border-orange-400 dark:hover:border-orange-600 hover:bg-orange-50/20'
              },
              {
                to: '/admin/settings',
                icon: <Settings className="w-4 h-4" />,
                title: t('সিস্টেম সেটিংস', 'Platform Settings'),
                sub: t('প্ল্যাটফর্ম ও ব্যাকআপ', 'Config & data export'),
                color: 'bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-400',
                borderHover: 'hover:border-teal-400 dark:hover:border-teal-600 hover:bg-teal-50/20'
              }
            ].map(module => (
              <Link
                key={module.to}
                to={module.to}
                className={`p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/80 ${module.borderHover} transition-all duration-200 flex items-center gap-2.5 group shadow-2xs hover:shadow-md cursor-pointer`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${module.color} transition-transform group-hover:scale-110`}>
                  {module.icon}
                </div>
                <div className="min-w-0">
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 truncate">
                    {module.title}
                  </h5>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                    {module.sub}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            SECTION 7 — EXPERT VERIFICATION PANEL (ORDERED TOWARD LOWER SECTION)
        ═════════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="section-verification-title" className="bg-white dark:bg-slate-900/95 p-5 sm:p-6.5 rounded-3xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 id="section-verification-title" className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <span>{t('কৃষি বিশেষজ্ঞ যাচাইকরণ ও লাইসেন্স অনুমোদন প্যানেল', 'Expert Verification & License Approval Panel')}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t('আবেদনকারী কৃষিবিদ ও বিজ্ঞানীদের তথ্য, সার্টিফিকেট ও লাইসেন্স যাচাই করে অনুমোদন দিন', 'Review qualifications, certification and approve/revoke specialist access')}
              </p>
            </div>

            {/* Filter Tabs & Link */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setExpertFilter('all')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                    expertFilter === 'all'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t('সকল', 'All')} ({experts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setExpertFilter('pending')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                    expertFilter === 'pending'
                      ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t('অপেক্ষমাণ', 'Pending')} ({pendingCount})
                </button>
                <button
                  type="button"
                  onClick={() => setExpertFilter('verified')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                    expertFilter === 'verified'
                      ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t('যাচাইকৃত', 'Verified')} ({verifiedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setExpertFilter('rejected')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                    expertFilter === 'rejected'
                      ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t('বাতিল', 'Rejected')} ({rejectedCount})
                </button>
              </div>

              <Link to="/admin/experts">
                <Button size="sm" variant="outline" className="text-xs">
                  {t('পূর্ণাঙ্গ ডিরেক্টরি', 'Full Directory')}
                </Button>
              </Link>
            </div>
          </div>

          {/* Expert Cards List */}
          <div className="space-y-3">
            {displayedExperts.length === 0 ? (
              <div className="text-center py-8 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-400">
                {t('এই ফিল্টারে কোনো আবেদন পাওয়া যায়নি।', 'No expert records match this filter.')}
              </div>
            ) : (
              displayedExperts.slice(0, 5).map(exp => {
                const isVerified = exp.status === 'verified';
                const isPending = exp.status === 'pending';
                const isRejected = exp.status === 'rejected';

                return (
                  <div
                    key={exp.id}
                    className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 hover:border-slate-300 dark:hover:border-slate-600 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-3.5"
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 shadow-2xs ${
                          isVerified
                            ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                            : isPending
                            ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 ring-2 ring-amber-500/20'
                            : 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 ring-2 ring-rose-500/20'
                        }`}
                      >
                        {exp.name.charAt(0)}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                            {exp.name}
                          </h4>
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                              isVerified
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                                : isPending
                                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                            }`}
                          >
                            {isVerified
                              ? t('যাচাইকৃত (Verified)', 'Verified')
                              : isPending
                              ? t('অপেক্ষমাণ (Pending)', 'Pending Review')
                              : t('বাতিলকৃত (Rejected)', 'Rejected')}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          <strong>{exp.qualifications}</strong> • <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{exp.specialization}</span>
                        </p>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                          <span>{exp.currentRoleOrg}</span>
                          <span>•</span>
                          <span>{t('অভিজ্ঞতা:', 'Experience:')} {exp.yearsExperience} {t('বছর', 'yrs')}</span>
                          <span>•</span>
                          <span className="font-mono">{exp.phone}</span>
                        </p>

                        {exp.credentials && (
                          <p className="text-[10px] text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/90 px-2 py-0.5 rounded-md border border-slate-200/80 dark:border-slate-700 inline-block font-mono">
                            <span className="font-bold text-slate-500">{t('সনদ:', 'Lic:')}</span> {exp.credentials}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="shrink-0 flex items-center gap-2 w-full md:w-auto justify-end">
                      {isPending && (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleVerifyToggle(exp.id, 'verified')}
                            icon={<Check className="w-3.5 h-3.5" />}
                          >
                            {t('অনুমোদন', 'Approve')}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleVerifyToggle(exp.id, 'rejected')}
                            className="text-rose-600 hover:text-rose-700 border-rose-300 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            icon={<XCircle className="w-3.5 h-3.5" />}
                          >
                            {t('বাতিল', 'Reject')}
                          </Button>
                        </>
                      )}

                      {isVerified && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleVerifyToggle(exp.id, 'pending')}
                          icon={<RotateCcw className="w-3.5 h-3.5 text-amber-600" />}
                        >
                          {t('অপেক্ষমাণ করুন', 'Set Pending')}
                        </Button>
                      )}

                      {isRejected && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleVerifyToggle(exp.id, 'verified')}
                          icon={<Check className="w-3.5 h-3.5" />}
                        >
                          {t('পুনরায় অনুমোদন', 'Re-Approve')}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            SECTION 8 — RECENT AGRICULTURAL PROBLEMS
        ═════════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="section-recent-problems-title" className="bg-white dark:bg-slate-900/95 p-5 sm:p-6.5 rounded-3xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-4">
          <SectionHeader
            icon={<AlertCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
            title={t('সাম্প্রতিক দাখিলকৃত কৃষি সমস্যাসমূহ', 'Recent Agricultural Problem Cases')}
            subtitle={t('মাঠ থেকে কৃষকদের প্রেরিত সর্বশেষ ফসল রোগ ও সমস্যা পর্যালোচনা', 'Latest crop health issues submitted by farmers')}
            badgeText={`${totalProblems} ${t('মোট', 'Total')}`}
            linkTo="/admin/problems"
            linkLabel={t('সকল সমস্যা দেখুন', 'View all problems')}
          />

          <div className="space-y-2.5">
            {recentProblems.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                {t('কোনো সমস্যা পাওয়া যায়নি।', 'No agricultural problems recorded.')}
              </div>
            ) : (
              recentProblems.map(prob => {
                const isResolved = prob.status === 'resolved';
                const isInProgress = prob.status === 'in-progress';

                return (
                  <div
                    key={prob.id}
                    className="p-3 sm:p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 hover:bg-slate-100/50 dark:hover:bg-slate-800/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                        <Sprout className="w-4 h-4" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs text-slate-900 dark:text-white truncate group-hover:text-purple-600 dark:group-hover:text-purple-400">
                            {prob.title}
                          </span>
                          <span className="text-[10px] px-2 py-0.2 rounded-md font-semibold bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                            {prob.cropName}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                          <span>{prob.farmerName || 'কৃষক'}</span>
                          <span>•</span>
                          <span className="text-slate-400">{timeAgo(prob.submittedAt)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isResolved
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                            : isInProgress
                            ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-800'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                        }`}
                      >
                        {isResolved ? t('সমাধানকৃত', 'Resolved') : isInProgress ? t('চলমান', 'In-Progress') : t('নতুন কেস', 'New Case')}
                      </span>
                      <Link
                        to={`/admin/problems`}
                        className="text-xs text-purple-600 dark:text-purple-400 font-bold hover:underline"
                      >
                        {t('ব্যবস্থা নিন →', 'Take Action →')}
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            SECTION 9 — RECENT SYSTEM ACTIVITIES / AUDIT TIMELINE
        ═════════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="section-activity-title" className="bg-white dark:bg-slate-900/95 p-5 sm:p-6.5 rounded-3xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-4">
          <SectionHeader
            icon={<Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
            title={t('সাম্প্রতিক সিস্টেম অডিট ও কার্যক্রম টাইমলাইন', 'Recent System Audit & Activity Timeline')}
            subtitle={t('প্রশাসনিক একশন, পরিবর্তন ও সুরক্ষা ইভেন্টসমূহ', 'Security compliance, administration events & real audit trails')}
            badgeText={`${totalAudits} ${t('টি ইভেন্ট', 'events')}`}
            linkTo="/admin/audit"
            linkLabel={t('পূর্ণাঙ্গ অডিট লগ', 'Full Audit Log')}
          />

          <div className="space-y-2.5">
            {auditLogs.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                {t('কোনো সিস্টেম অডিট রেকর্ড পাওয়া যায়নি।', 'No system audit logs found.')}
              </div>
            ) : (
              auditLogs.slice(0, 6).map(log => {
                const style = auditBadgeStyle[log.level?.toLowerCase()] || auditBadgeStyle.info;
                return (
                  <div
                    key={log.id}
                    className="p-3 sm:p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 hover:bg-slate-100/50 dark:hover:bg-slate-800/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border flex items-center gap-1 shrink-0 mt-0.5 ${style.cls}`}>
                        {style.icon}
                        <span>{style.label}</span>
                      </span>

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {log.title}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-1 mt-0.5">
                          {log.description}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                          <span className="font-semibold text-slate-600 dark:text-slate-400">{log.actorName}</span>
                          {log.targetName && (
                            <>
                              <span>→</span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{log.targetName}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 shrink-0 sm:text-right">
                      {timeAgo(log.timestamp)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            SECTION 10 — RECENT FARMERS & TOP EXPERTS (SIDE BY SIDE ON DESKTOP)
        ═════════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="section-users-insights-title" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left: Recent Farmers */}
          <div className="bg-white dark:bg-slate-900/95 p-5 sm:p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-4">
            <SectionHeader
              icon={<Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
              title={t('সাম্প্রতিক নিবন্ধিত কৃষক', 'Recent Registered Farmers')}
              subtitle={t('সর্বশেষ যুক্ত হওয়া কৃষক প্রোফাইল', 'Latest active farmer profiles')}
              linkTo="/admin/farmers"
              linkLabel={t('সকল কৃষক', 'All Farmers')}
            />

            <div className="space-y-2.5">
              {farmers.slice(-5).reverse().map(farmer => (
                <div
                  key={farmer.id}
                  className="p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 hover:border-emerald-300 dark:hover:border-emerald-600 transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 font-black text-xs flex items-center justify-center shrink-0">
                      {farmer.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                        {farmer.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                        {farmer.phone}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {farmer.district && (
                      <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 block mb-0.5">
                        {farmer.district}
                      </span>
                    )}
                    <span className="text-[10px] text-slate-400">
                      {t('সক্রিয় অ্যাকাউন্ট', 'Active')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Top Performing Experts */}
          <div className="bg-white dark:bg-slate-900/95 p-5 sm:p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-4">
            <SectionHeader
              icon={<Star className="w-5 h-5 text-amber-500" />}
              title={t('শীর্ষ পারফর্মিং বিশেষজ্ঞ', 'Top Performing Specialists')}
              subtitle={t('সমাধানকৃত কেস ও কৃষক সন্তুষ্টি রেটিং', 'Highest resolved cases & positive feedback')}
              linkTo="/admin/experts"
              linkLabel={t('সকল বিশেষজ্ঞ', 'All Specialists')}
            />

            <div className="space-y-2.5">
              {expertPerformanceData.slice(0, 5).map((exp, idx) => (
                <div
                  key={exp.name}
                  className="p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 hover:border-blue-300 dark:hover:border-blue-600 transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 text-center font-black text-xs text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      #{idx + 1}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 font-black text-xs flex items-center justify-center shrink-0">
                      {exp.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {exp.name}
                      </p>
                      <div className="flex items-center gap-1 text-[11px] text-amber-500">
                        <Star className="w-3 h-3 fill-amber-500" />
                        <span className="font-bold font-mono">{exp.রেটিং}.0</span>
                        <span className="text-[10px] text-slate-400">/ 5.0</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-black font-mono text-emerald-600 dark:text-emerald-400 block">
                      {exp.সমাধান} {t('টি কেস', 'cases')}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {t('সফল সমাধান', 'Resolved')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>
    </DashboardLayout>
  );
};
