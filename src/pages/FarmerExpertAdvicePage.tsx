import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { problemsApi, usersApi } from '../services/api';
import {
  Award,
  FileText,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Printer,
  Calendar,
  User,
  Sparkles,
  ChevronRight,
  RefreshCw,
  X,
  Pill,
  ShieldCheck,
  Phone,
  Layers,
  ArrowUpRight,
  Download,
  Share2,
  History,
  Star,
  Check,
  AlertTriangle
} from 'lucide-react';

export const FarmerExpertAdvicePage: React.FC = () => {
  const { language } = useLanguage();
  const { isDark } = useTheme();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isBn = language === 'bn';

  // Active Tab state
  const [activeTab, setActiveTab] = useState<'overview' | 'consultations' | 'prescriptions' | 'archive'>('overview');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'prescriptions') setActiveTab('prescriptions');
    else if (tabParam === 'consultations') setActiveTab('consultations');
    else if (tabParam === 'archive') setActiveTab('archive');
    else if (location.hash === '#prescriptions') setActiveTab('prescriptions');
    else if (location.hash === '#consultations') setActiveTab('consultations');
  }, [location]);

  // Data states
  const [problems, setProblems] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState<{
    total: number;
    pending: number;
    inProgress: number;
    answered: number;
    resolved: number;
    prescriptionsCount: number;
  }>({
    total: 0,
    pending: 0,
    inProgress: 0,
    answered: 0,
    resolved: 0,
    prescriptionsCount: 0
  });

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cropFilter, setCropFilter] = useState('all');

  // Selected item for modal
  const [selectedPrescription, setSelectedPrescription] = useState<any | null>(null);
  const [selectedProblem, setSelectedProblem] = useState<any | null>(null);

  // Fetch Consultations and Prescriptions
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [problemsRes, rxRes] = await Promise.all([
        problemsApi.getProblems(),
        problemsApi.getMyPrescriptions()
      ]);

      const probList = Array.isArray(problemsRes) ? problemsRes : [];
      const rxList = Array.isArray(rxRes) ? rxRes : [];

      setProblems(probList);
      setPrescriptions(rxList);

      // Derive stats
      const pendingCount = probList.filter(p => p.status === 'new' || !p.assignedExpertId).length;
      const inProgCount = probList.filter(p => p.status === 'in-progress' || p.status === 'in_progress').length;
      const resolvedCount = probList.filter(p => p.status === 'resolved').length;
      const answeredCount = probList.filter(p => (p.prescriptionCount && p.prescriptionCount > 0) || p.solutionNote || p.status === 'resolved').length;

      setStats({
        total: probList.length,
        pending: pendingCount,
        inProgress: inProgCount,
        answered: answeredCount,
        resolved: resolvedCount,
        prescriptionsCount: rxList.length
      });
    } catch (err) {
      console.error('Failed to load farmer expert consultations & prescriptions:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Unique crops list for filter dropdown
  const uniqueCrops = useMemo(() => {
    const crops = new Set<string>();
    problems.forEach(p => {
      if (p.cropName) crops.add(p.cropName);
    });
    return Array.from(crops);
  }, [problems]);

  // Filtered problems
  const filteredProblems = useMemo(() => {
    return problems.filter(p => {
      if (statusFilter !== 'all') {
        if (statusFilter === 'pending' && (p.status !== 'new' && p.assignedExpertId)) return false;
        if (statusFilter === 'in-progress' && (p.status !== 'in-progress' && p.status !== 'in_progress')) return false;
        if (statusFilter === 'answered' && !(p.prescriptionCount > 0 || p.solutionNote || p.status === 'resolved')) return false;
        if (statusFilter === 'resolved' && p.status !== 'resolved') return false;
      }
      if (cropFilter !== 'all' && p.cropName !== cropFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = p.title?.toLowerCase().includes(q);
        const cropMatch = p.cropName?.toLowerCase().includes(q);
        const expertMatch = p.assignedExpertName?.toLowerCase().includes(q);
        if (!titleMatch && !cropMatch && !expertMatch) return false;
      }
      return true;
    });
  }, [problems, statusFilter, cropFilter, searchQuery]);

  // Filtered prescriptions
  const filteredPrescriptions = useMemo(() => {
    return prescriptions.filter(rx => {
      if (cropFilter !== 'all' && rx.cropName !== cropFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const diagMatch = rx.diagnosis?.toLowerCase().includes(q);
        const adviceMatch = rx.advice?.toLowerCase().includes(q);
        const cropMatch = rx.cropName?.toLowerCase().includes(q);
        const expertMatch = rx.expertName?.toLowerCase().includes(q);
        const probMatch = rx.problemTitle?.toLowerCase().includes(q);
        if (!diagMatch && !adviceMatch && !cropMatch && !expertMatch && !probMatch) return false;
      }
      return true;
    });
  }, [prescriptions, cropFilter, searchQuery]);

  // Open Prescription details
  const handleOpenPrescription = (rx: any) => {
    setSelectedPrescription(rx);
  };

  // Open Problem details
  const handleOpenProblem = async (problem: any) => {
    try {
      const fullProblem = await problemsApi.getProblemById(problem.id);
      setSelectedProblem(fullProblem);
    } catch {
      setSelectedProblem(problem);
    }
  };

  // Print helper
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ==================================================================== */}
      {/* HEADER SECTION */}
      {/* ==================================================================== */}
      <div className={`p-6 rounded-2xl border transition-all ${
        isDark 
          ? 'bg-slate-900/90 border-slate-800 shadow-xl shadow-emerald-950/20' 
          : 'bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-emerald-100 shadow-sm'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <Award className="w-3.5 h-3.5" />
                {isBn ? 'বিশেষজ্ঞ সেবা ও প্রেসক্রিপশন' : 'Expert Consultations & Rx'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <FileText className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              {isBn ? 'কৃষি পরামর্শ ও ডিজিটাল প্রেসক্রিপশন' : 'Expert Advice & Digital Prescriptions'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {isBn 
                ? 'অনুমোদিত কৃষি বিজ্ঞানী ও বিশেষজ্ঞদের প্রদত্ত বিজ্ঞানসম্মত রোগ নির্ণয়, প্রেসক্রিপশন ও সমাধান গাইড।'
                : 'Verified agricultural scientist diagnoses, prescription treatments, and preventive care.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => navigate('/dashboard/farmer/diagnosis/new')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 shadow-sm shadow-emerald-600/30 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isBn ? 'নতুন সমস্যা জমা দিন' : 'Submit New Problem'}</span>
            </button>
            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all"
              title={isBn ? 'রিফ্রেশ' : 'Refresh'}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 scrollbar-none border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isBn ? 'সারসংক্ষেপ (Overview)' : 'Overview'}
          </button>
          <button
            onClick={() => setActiveTab('consultations')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap relative ${
              activeTab === 'consultations'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              {isBn ? 'আমার পরামর্শ কেস' : 'My Consultations'}
              <span className="px-1.5 py-0.2 text-xs rounded-full bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold">
                {stats.total}
              </span>
            </span>
          </button>
          <button
            onClick={() => setActiveTab('prescriptions')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap relative ${
              activeTab === 'prescriptions'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Pill className="w-4 h-4 text-emerald-500" />
              {isBn ? 'ডিজিটাল প্রেসক্রিপশন' : 'Digital Prescriptions'}
              {stats.prescriptionsCount > 0 && (
                <span className="px-1.5 py-0.2 text-xs rounded-full bg-emerald-500 text-white font-bold">
                  {stats.prescriptionsCount}
                </span>
              )}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('archive')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'archive'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <History className="w-4 h-4 text-slate-400" />
              {isBn ? 'প্রেসক্রিপশন আর্কাইভ' : 'Prescription Archive'}
            </span>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 1. STATS OVERVIEW CARDS */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>{isBn ? 'মোট কেস' : 'Total Cases'}</span>
            <FileText className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {stats.total}
          </div>
          <span className="text-[11px] text-slate-400">{isBn ? 'দাখিলকৃত কৃষি সমস্যা' : 'Submitted problems'}</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-amber-500 text-xs font-semibold">
            <span>{isBn ? 'অপেক্ষমাণ' : 'Pending'}</span>
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
            {stats.pending}
          </div>
          <span className="text-[11px] text-slate-400">{isBn ? 'বিশেষজ্ঞ বরাদ্দের অপেক্ষায়' : 'Awaiting assignment'}</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-sky-500 text-xs font-semibold">
            <span>{isBn ? 'চলমান পর্যালোচনা' : 'In Review'}</span>
            <RefreshCw className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-sky-600 dark:text-sky-400 mt-1">
            {stats.inProgress}
          </div>
          <span className="text-[11px] text-slate-400">{isBn ? 'বিশেষজ্ঞ পর্যালোচনায়' : 'Under expert review'}</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-emerald-500 text-xs font-semibold">
            <span>{isBn ? 'সমাধানকৃত' : 'Resolved'}</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {stats.resolved}
          </div>
          <span className="text-[11px] text-slate-400">{isBn ? 'সফল সমাধান সম্পন্ন' : 'Successfully resolved'}</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-teal-600 text-xs font-semibold">
            <span>{isBn ? 'প্রেসক্রিপশন প্রাপ্ত' : 'Prescriptions'}</span>
            <Pill className="w-4 h-4 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-1">
            {stats.prescriptionsCount}
          </div>
          <span className="text-[11px] text-slate-400">{isBn ? 'ডিজিটাল প্রেসক্রিপশন' : 'Digital Rx issued'}</span>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* SEARCH & FILTERS BAR */}
      {/* ==================================================================== */}
      {(activeTab === 'consultations' || activeTab === 'prescriptions' || activeTab === 'archive') && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isBn ? 'সমস্যা, ফসল বা বিশেষজ্ঞের নাম দিয়ে খুঁজুন...' : 'Search by problem, crop, or expert name...'}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'consultations' && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none text-slate-700 dark:text-slate-300"
              >
                <option value="all">{isBn ? 'সকল স্ট্যাটাস' : 'All Status'}</option>
                <option value="pending">{isBn ? 'অপেক্ষমাণ' : 'Pending'}</option>
                <option value="in-progress">{isBn ? 'চলমান' : 'In Progress'}</option>
                <option value="answered">{isBn ? 'পরামর্শ প্রাপ্ত' : 'Answered'}</option>
                <option value="resolved">{isBn ? 'সমাধানকৃত' : 'Resolved'}</option>
              </select>
            )}

            <select
              value={cropFilter}
              onChange={(e) => setCropFilter(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none text-slate-700 dark:text-slate-300"
            >
              <option value="all">{isBn ? 'সকল ফসল' : 'All Crops'}</option>
              {uniqueCrops.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 2. OVERVIEW VIEW */}
      {/* ==================================================================== */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Recent Prescriptions Column */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Pill className="w-4 h-4 text-emerald-600" />
                {isBn ? 'সাম্প্রতিক প্রেসক্রিপশন সমূহ' : 'Recent Digital Prescriptions'}
              </h2>
              <button
                onClick={() => setActiveTab('prescriptions')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
              >
                <span>{isBn ? 'সবগুলো দেখুন' : 'View All'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {prescriptions.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                <Pill className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isBn ? 'এখনও কোনো ডিজিটাল প্রেসক্রিপশন পাওয়া যায়নি।' : 'No digital prescriptions received yet.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {prescriptions.slice(0, 4).map(rx => (
                  <div
                    key={rx.id}
                    onClick={() => handleOpenPrescription(rx)}
                    className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-emerald-500 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20 cursor-pointer transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            {rx.cropName}
                          </span>
                          <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                            {rx.diagnosis}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-1">
                          {rx.advice}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <User className="w-3.5 h-3.5 text-emerald-500" />
                        {rx.expertName} {rx.expertSpecialization ? `(${rx.expertSpecialization})` : ''}
                      </span>
                      <span>
                        {new Date(rx.createdAt).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Consultations Column */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-emerald-600" />
                {isBn ? 'পরামর্শ ও সমস্যা ট্র্যাকিং' : 'Consultations Tracking'}
              </h2>
              <button
                onClick={() => setActiveTab('consultations')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
              >
                <span>{isBn ? 'সবগুলো দেখুন' : 'View All'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {problems.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                <FileText className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isBn ? 'এখনও কোনো পরামর্শ আবেদন করা হয়নি।' : 'No consultation cases submitted.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {problems.slice(0, 4).map(p => {
                  const isResolved = p.status === 'resolved';
                  const isInProgress = p.status === 'in-progress' || p.status === 'in_progress';

                  return (
                    <div
                      key={p.id}
                      onClick={() => handleOpenProblem(p)}
                      className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-emerald-500 cursor-pointer transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                              {p.cropName}
                            </span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                              {p.title}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-1">
                            {p.description}
                          </p>
                        </div>

                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                          isResolved 
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                            : isInProgress
                            ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          {isResolved ? (isBn ? 'সমাধানকৃত' : 'Resolved') : isInProgress ? (isBn ? 'চলমান' : 'In Review') : (isBn ? 'অপেক্ষমাণ' : 'Pending')}
                        </span>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          {p.assignedExpertName 
                            ? (isBn ? `বিশেষজ্ঞ: ${p.assignedExpertName}` : `Expert: ${p.assignedExpertName}`) 
                            : (isBn ? 'বিশেষজ্ঞ নির্ধারিত হয়নি' : 'Not assigned yet')}
                        </span>
                        <span>
                          {new Date(p.submittedAt).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 3. MY CONSULTATIONS TAB */}
      {/* ==================================================================== */}
      {activeTab === 'consultations' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {isBn ? `পরামর্শ কেস তালিকা (${filteredProblems.length})` : `Consultation Cases (${filteredProblems.length})`}
            </h2>
          </div>

          {filteredProblems.length === 0 ? (
            <div className="p-12 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl">
              <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                {isBn ? 'কোনো কেস পাওয়া যায়নি' : 'No consultations found'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {isBn ? 'ফিল্টার পরিবর্তন করে পুনরায় চেষ্টা করুন।' : 'Try adjusting your filters.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="p-3.5">{isBn ? 'ফসল ও সমস্যা' : 'Crop & Problem'}</th>
                    <th className="p-3.5">{isBn ? 'ক্যাটাগরি' : 'Category'}</th>
                    <th className="p-3.5">{isBn ? 'নিযুক্ত বিশেষজ্ঞ' : 'Assigned Expert'}</th>
                    <th className="p-3.5">{isBn ? 'তারিখ' : 'Date'}</th>
                    <th className="p-3.5">{isBn ? 'অবস্থা' : 'Status'}</th>
                    <th className="p-3.5 text-right">{isBn ? 'অ্যাকশন' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredProblems.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt="" className="w-9 h-9 rounded-lg object-cover border" />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600">
                              <Layers className="w-4 h-4" />
                            </div>
                          )}
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white line-clamp-1">
                              {p.title}
                            </span>
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                              {p.cropName}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 text-slate-600 dark:text-slate-400">
                        {p.category}
                      </td>
                      <td className="p-3.5 text-slate-700 dark:text-slate-300">
                        {p.assignedExpertName ? (
                          <div className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="font-medium">{p.assignedExpertName}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">{isBn ? 'বরাদ্দের অপেক্ষায়' : 'Unassigned'}</span>
                        )}
                      </td>
                      <td className="p-3.5 text-slate-500">
                        {new Date(p.submittedAt).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          p.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : p.status === 'in-progress' || p.status === 'in_progress'
                            ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          {p.status === 'resolved' ? (isBn ? 'সমাধানকৃত' : 'Resolved') : (p.status === 'in-progress' || p.status === 'in_progress') ? (isBn ? 'চলমান' : 'In Review') : (isBn ? 'নতুন / অপেক্ষমাণ' : 'Pending')}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleOpenProblem(p)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 transition-all"
                        >
                          {isBn ? 'বিস্তারিত' : 'View Case'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* 4. DIGITAL PRESCRIPTIONS & ARCHIVE TAB */}
      {/* ==================================================================== */}
      {(activeTab === 'prescriptions' || activeTab === 'archive') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Pill className="w-4 h-4 text-emerald-600" />
              {activeTab === 'archive' 
                ? (isBn ? `প্রেসক্রিপশন আর্কাইভ (${filteredPrescriptions.length})` : `Prescription Archive (${filteredPrescriptions.length})`)
                : (isBn ? `ডিজিটাল প্রেসক্রিপশন সমূহ (${filteredPrescriptions.length})` : `Digital Prescriptions (${filteredPrescriptions.length})`)}
            </h2>
          </div>

          {filteredPrescriptions.length === 0 ? (
            <div className="p-12 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl">
              <Pill className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                {isBn ? 'কোনো প্রেসক্রিপশন পাওয়া যায়নি' : 'No prescriptions found'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {isBn ? 'বিশেষজ্ঞ কর্তৃক প্রেসক্রিপশন প্রদান করা হলে এখানে সংরক্ষিত থাকবে।' : 'Issued prescriptions by agricultural experts will appear here.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPrescriptions.map(rx => (
                <div
                  key={rx.id}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between hover:border-emerald-500 hover:shadow-sm transition-all"
                >
                  <div>
                    {/* Header: Crop & Date */}
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {rx.cropName}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(rx.createdAt).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>

                    {/* Problem reference */}
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 mb-1">
                      {rx.problemTitle}
                    </h3>

                    {/* Diagnosis box */}
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 my-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 block mb-0.5">
                        {isBn ? 'ডায়াগনোসিস (রোগ নির্ণয়)' : 'Diagnosis'}
                      </span>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-2">
                        {rx.diagnosis}
                      </p>
                    </div>

                    {/* Medicines preview */}
                    {rx.medicines && rx.medicines.length > 0 && (
                      <div className="text-xs text-slate-600 dark:text-slate-400 mb-2">
                        <span className="font-semibold">{isBn ? 'ঔষধ/ট্রিটমেন্ট: ' : 'Medicines: '}</span>
                        <span>{rx.medicines.map((m: any) => m.name || m.medicineName).join(', ')}</span>
                      </div>
                    )}

                    {/* Expert Details */}
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                      <User className="w-3.5 h-3.5 text-emerald-500" />
                      <div className="truncate">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block truncate">{rx.expertName}</span>
                        <span className="text-[10px] text-slate-400 truncate block">{rx.expertSpecialization || rx.expertQualifications}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <button
                      onClick={() => handleOpenPrescription(rx)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 transition-all shadow-sm shadow-emerald-600/20"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isBn ? 'প্রেসক্রিপশন দেখুন' : 'View Rx'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setSelectedPrescription(rx);
                        setTimeout(() => window.print(), 300);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title={isBn ? 'প্রিন্ট করুন' : 'Print Rx'}
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* 5. FULL DIGITAL PRESCRIPTION MODAL / PRINT-FRIENDLY VIEW */}
      {/* ==================================================================== */}
      {selectedPrescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 print:p-0 print:border-none print:shadow-none print:w-full">
            {/* Modal Actions (Hidden in Print) */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 print:hidden">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <Pill className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {isBn ? 'অফিসিয়াল ডিজিটাল কৃষি প্রেসক্রিপশন' : 'Official Digital Agricultural Prescription'}
                  </h3>
                  <span className="text-xs text-slate-400">
                    ID: {selectedPrescription.id}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 hover:bg-slate-200 transition-all"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{isBn ? 'প্রিন্ট' : 'Print'}</span>
                </button>
                <button
                  onClick={() => setSelectedPrescription(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Prescription Body */}
            <div className="py-6 space-y-6 print:py-0">
              {/* Doctor / Expert Letterhead */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-white dark:from-slate-800/80 dark:to-slate-800/40 border border-emerald-100 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block mb-1">
                    {isBn ? 'পরামর্শদাতা কৃষি বিশেষজ্ঞ' : 'Consulting Agricultural Specialist'}
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {selectedPrescription.expertName}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {selectedPrescription.expertQualifications || 'কৃষিবিদ (বিএসসি এজি / এমএস)'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedPrescription.expertSpecialization ? `বিশেষজ্ঞতা: ${selectedPrescription.expertSpecialization}` : ''}
                    {selectedPrescription.expertOrg ? ` | ${selectedPrescription.expertOrg}` : ''}
                  </p>
                </div>

                <div className="text-left sm:text-right text-xs text-slate-500">
                  <div className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                    AgroHelper Smart Rx
                  </div>
                  <div>{isBn ? 'তারিখ:' : 'Date:'} {new Date(selectedPrescription.createdAt).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                  <div>{isBn ? 'রেফারেন্স:' : 'Ref:'} #{selectedPrescription.problemId}</div>
                </div>
              </div>

              {/* Farmer & Crop Details Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block">{isBn ? 'কৃষকের নাম' : 'Farmer Name'}</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{user?.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{isBn ? 'আক্রান্ত ফসল' : 'Affected Crop'}</span>
                  <span className="font-bold text-emerald-600">{selectedPrescription.cropName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{isBn ? 'সমস্যার শিরোনাম' : 'Problem Title'}</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{selectedPrescription.problemTitle}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{isBn ? 'অনুসরণীয় তারিখ' : 'Follow-up Date'}</span>
                  <span className="font-bold text-amber-600">
                    {selectedPrescription.followUpDate ? new Date(selectedPrescription.followUpDate).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short' }) : (isBn ? 'প্রয়োজন অনুযায়ী' : 'As needed')}
                  </span>
                </div>
              </div>

              {/* Diagnosis */}
              <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900">
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 block mb-1">
                  🩺 {isBn ? 'নির্ণীত রোগ বা সমস্যার বিবরণ (Diagnosis):' : 'Disease / Condition Diagnosis:'}
                </span>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {selectedPrescription.diagnosis}
                </p>
              </div>

              {/* Prescribed Medicines Table (Only if provided by expert) */}
              {selectedPrescription.medicines && selectedPrescription.medicines.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-emerald-600" />
                    ℞ {isBn ? 'প্রস্তাবিত ঔষধ ও প্রয়োগমাত্রা (Prescribed Treatment & Dosage):' : 'Prescribed Treatment & Dosage:'}
                  </span>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-[10px] uppercase">
                        <tr>
                          <th className="p-3">{isBn ? 'ঔষধ/বালাইনাশক' : 'Medicine / Solution'}</th>
                          <th className="p-3">{isBn ? 'ডোজ / মাত্রা' : 'Dosage'}</th>
                          <th className="p-3">{isBn ? 'প্রয়োগ পদ্ধতি' : 'Application Method'}</th>
                          <th className="p-3">{isBn ? 'সময়কাল' : 'Duration'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {selectedPrescription.medicines.map((med: any, mIdx: number) => (
                          <tr key={mIdx}>
                            <td className="p-3 font-bold text-slate-900 dark:text-white">
                              {med.name || med.medicineName || '--'}
                            </td>
                            <td className="p-3 text-emerald-700 dark:text-emerald-400 font-semibold">
                              {med.dose || med.dosage || '--'}
                            </td>
                            <td className="p-3 text-slate-600 dark:text-slate-300">
                              {med.instruction || med.frequency || '--'}
                            </td>
                            <td className="p-3 text-slate-500">
                              {med.duration || '--'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Expert Advice & Observations */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  📝 {isBn ? 'বিশেষজ্ঞের পরামর্শ ও পরিচর্যা নির্দেশিকা:' : 'Expert Instructions & Field Management:'}
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 leading-relaxed whitespace-pre-line">
                  {selectedPrescription.advice}
                </p>
              </div>

              {/* Safety Precautions & Pre-harvest interval */}
              {(selectedPrescription.safetyPrecautions || selectedPrescription.preHarvestInterval) && (
                <div className="p-4 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 text-xs">
                  <span className="font-bold text-rose-800 dark:text-rose-300 block mb-1">
                    ⚠️ {isBn ? 'বালাইনাশক ব্যবহারের সতর্কতা ও বিষক্রিয়া বিরতিকাল:' : 'Safety Precautions & Pre-Harvest Interval (PHI):'}
                  </span>
                  {selectedPrescription.safetyPrecautions && (
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {selectedPrescription.safetyPrecautions}
                    </p>
                  )}
                  {selectedPrescription.preHarvestInterval && (
                    <p className="text-rose-700 dark:text-rose-400 font-semibold mt-1">
                      {isBn ? 'ফসল তোলার পূর্ব বিরতিকাল (PHI): ' : 'Pre-Harvest Interval (PHI): '}{selectedPrescription.preHarvestInterval}
                    </p>
                  )}
                </div>
              )}

              {/* Prevention Advice */}
              {selectedPrescription.preventionTips && (
                <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 text-xs">
                  <span className="font-bold text-amber-800 dark:text-amber-300 block mb-1">
                    🛡️ {isBn ? 'ভবিষ্যৎ প্রতিরোধমূলক ব্যবস্থা ও সতর্কতা:' : 'Safety & Preventive Precautions:'}
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {selectedPrescription.preventionTips}
                  </p>
                </div>
              )}

              {/* Footer Stamp */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-400 gap-3">
                <div>
                  <span className="block font-semibold text-emerald-700 dark:text-emerald-400">
                    {isBn ? 'যাচাইকৃত ডিজিটাল সিগনেচার দ্বারা নিশ্চিত' : 'Verified Digital Signature Approved'}
                  </span>
                  <span>AgroHelper Agricultural Tele-consultation Network</span>
                </div>
                <div className="text-left sm:text-right italic">
                  {isBn ? 'এই প্রেসক্রিপশনটি কৃষকের মাঠ পরিদর্শনের অনলাইন ডেটা সাপেক্ষে প্রদত্ত।' : 'Issued based on reported crop symptoms and imagery.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 6. PROBLEM DETAILS MODAL */}
      {/* ==================================================================== */}
      {selectedProblem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
                  {selectedProblem.cropName}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {selectedProblem.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedProblem(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 py-4 text-xs">
              {selectedProblem.imageUrl && (
                <img
                  src={selectedProblem.imageUrl}
                  alt={selectedProblem.title}
                  className="w-full h-56 rounded-2xl object-cover border border-slate-200 dark:border-slate-800"
                />
              )}

              <div>
                <span className="text-slate-400 block mb-1 font-semibold">{isBn ? 'সমস্যার বিবরণ' : 'Description'}</span>
                <p className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selectedProblem.description}
                </p>
              </div>

              {selectedProblem.solutionNote && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-1">
                    {isBn ? 'বিশেষজ্ঞের পরামর্শ / সমাধান নোট:' : 'Expert Solution Note:'}
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {selectedProblem.solutionNote}
                  </p>
                </div>
              )}

              {/* Prescriptions under this problem */}
              {selectedProblem.prescriptions && selectedProblem.prescriptions.length > 0 && (
                <div className="pt-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200 block mb-2">
                    {isBn ? 'প্রদত্ত প্রেসক্রিপশন:' : 'Attached Prescription:'}
                  </span>
                  <button
                    onClick={() => {
                      const rx = selectedProblem.prescriptions[0];
                      setSelectedProblem(null);
                      handleOpenPrescription({
                        ...rx,
                        cropName: selectedProblem.cropName,
                        problemTitle: selectedProblem.title
                      });
                    }}
                    className="w-full p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 font-semibold flex items-center justify-between hover:bg-emerald-100 transition-all"
                  >
                    <span className="flex items-center gap-2">
                      <Pill className="w-4 h-4 text-emerald-600" />
                      {selectedProblem.prescriptions[0].diagnosis}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setSelectedProblem(null)}
                className="px-4 py-2 text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 rounded-xl transition-all"
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerExpertAdvicePage;
