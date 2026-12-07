/**
 * AgroHelper — Expert Farmer & Case Management (Module 3)
 * Route: /dashboard/expert/farmers/*
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import {
  Users,
  Search,
  Filter,
  RefreshCw,
  Phone,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  AlertTriangle,
  Layers,
  ArrowRight,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { problemsApi, usersApi } from '../services/api';
import { CropProblem } from '../types/problem';

interface FarmerSummary {
  id: string;
  name: string;
  phone: string;
  location: string;
  district: string;
  upazila: string;
  totalProblems: number;
  solvedProblems: number;
  pendingProblems: number;
  latestActivity: string;
  problems: CropProblem[];
}

export const ExpertFarmersPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') || 'directory';

  const [problems, setProblems] = useState<CropProblem[]>([]);
  const [registeredFarmers, setRegisteredFarmers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('all');

  // Modals
  const [inspectedFarmer, setInspectedFarmer] = useState<FarmerSummary | null>(null);
  const [inspectedProblem, setInspectedProblem] = useState<CropProblem | null>(null);

  // Fetch problems and aggregate farmer summaries
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [problemsRes, farmersRes] = await Promise.all([
        problemsApi.getProblems().catch(() => []),
        usersApi.getFarmers().catch(() => [])
      ]);
      if (Array.isArray(problemsRes)) setProblems(problemsRes);
      if (Array.isArray(farmersRes)) setRegisteredFarmers(farmersRes);
    } catch (err) {
      console.warn('Farmers fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Aggregate Farmers from Problems and Users Directory
  const farmersList = useMemo(() => {
    const farmerMap: { [key: string]: FarmerSummary } = {};

    registeredFarmers.forEach(rf => {
      const fId = rf.id || rf.phone || 'unknown';
      farmerMap[fId] = {
        id: fId,
        name: rf.name || t('সম্মানিত কৃষক', 'Respected Farmer'),
        phone: rf.phone || '০১৭xxxxxxxx',
        location: [rf.upazila, rf.district].filter(Boolean).join(', ') || 'বাংলাদেশ',
        district: rf.district || 'বগুড়া',
        upazila: rf.upazila || '',
        totalProblems: 0,
        solvedProblems: 0,
        pendingProblems: 0,
        latestActivity: rf.createdAt || new Date().toISOString(),
        problems: []
      };
    });

    problems.forEach(p => {
      const fId = p.farmerId || p.farmerPhone || p.farmerName || 'unknown';
      if (!farmerMap[fId]) {
        farmerMap[fId] = {
          id: fId,
          name: p.farmerName || t('সম্মানিত কৃষক', 'Respected Farmer'),
          phone: p.farmerPhone || '০১৭xxxxxxxx',
          location: p.farmerLocation || 'বাংলাদেশ',
          district: (p as any).farmerDistrict || p.farmerLocation?.split(',')[1]?.trim() || 'বগুড়া',
          upazila: (p as any).farmerUpazila || p.farmerLocation?.split(',')[0]?.trim() || '',
          totalProblems: 0,
          solvedProblems: 0,
          pendingProblems: 0,
          latestActivity: p.submittedAt,
          problems: []
        };
      }

      farmerMap[fId].totalProblems += 1;
      if (p.status === 'resolved') {
        farmerMap[fId].solvedProblems += 1;
      } else {
        farmerMap[fId].pendingProblems += 1;
      }
      farmerMap[fId].problems.push(p);

      if (new Date(p.submittedAt) > new Date(farmerMap[fId].latestActivity)) {
        farmerMap[fId].latestActivity = p.submittedAt;
      }
    });

    return Object.values(farmerMap);
  }, [problems, registeredFarmers, t]);

  // Unique Districts
  const uniqueDistricts = useMemo(() => {
    const set = new Set(farmersList.map(f => f.district).filter(Boolean));
    return Array.from(set);
  }, [farmersList]);

  // Filtered Farmers
  const filteredFarmers = useMemo(() => {
    return farmersList.filter(f => {
      if (selectedDistrict !== 'all' && f.district !== selectedDistrict) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const nameMatch = f.name.toLowerCase().includes(q);
        const phoneMatch = f.phone.includes(q);
        const locMatch = f.location.toLowerCase().includes(q);
        if (!nameMatch && !phoneMatch && !locMatch) return false;
      }

      return true;
    });
  }, [farmersList, selectedDistrict, searchQuery]);

  // Follow-ups list (problems with upcoming review or follow-up dates)
  const followUpProblems = useMemo(() => {
    return problems.filter(p => p.status === 'resolved' || p.status === 'in-progress');
  }, [problems]);

  // Active cases
  const activeCases = useMemo(() => {
    return problems.filter(p => p.status !== 'resolved');
  }, [problems]);

  // Case history
  const historyCases = useMemo(() => {
    return problems.filter(p => p.status === 'resolved');
  }, [problems]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>{t('মডিউল ৩: কৃষক ও কেস হিস্ট্রি', 'Module 3: Farmers & Case Management')}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {t('কৃষক ডিরেক্টরি ও কেস ট্র্যাকিং', 'Farmer Directory & Case Tracking')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t('পরামর্শপ্রাপ্ত কৃষকদের প্রোফাইল, যোগাযোগ তথ্য এবং সামগ্রিক কেস হিস্ট্রি পর্যবেক্ষণ করুন।', 'Manage farmer relationships, review historical advisory records, and schedule crop follow-ups.')}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={loadData}
          className="text-xs font-semibold self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
          {t('রিফ্রেশ', 'Refresh')}
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <button
          onClick={() => setSearchParams({ tab: 'directory' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'directory'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{t('কৃষক ডিরেক্টরি', 'Farmers Directory')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'directory' ? 'bg-blue-800 text-blue-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {farmersList.length}
          </span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'active' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'active'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{t('চলমান কেস সমূহ', 'Active Cases')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'active' ? 'bg-blue-800 text-blue-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {activeCases.length}
          </span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'history' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'history'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{t('সমাধানকৃত কেস হিস্ট্রি', 'Resolved History')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'history' ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {historyCases.length}
          </span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'follow-ups' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'follow-ups'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>{t('ফলো-আপ ও পর্যবেক্ষণ', 'Scheduled Follow-ups')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'follow-ups' ? 'bg-purple-800 text-purple-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {followUpProblems.length}
          </span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={t('কৃষকের নাম, ফোন নম্বর বা এলাকা দিয়ে খুঁজুন...', 'Search farmers by name, phone or location...')}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <select
          value={selectedDistrict}
          onChange={e => setSelectedDistrict(e.target.value)}
          className="px-3 py-2 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 outline-none cursor-pointer w-full md:w-auto"
        >
          <option value="all">{t('সকল জেলা', 'All Districts')}</option>
          {uniqueDistricts.map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* Main Tab Views */}
      {activeTab === 'directory' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFarmers.map(farmer => (
            <div
              key={farmer.id}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 transition-all shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-black text-sm flex items-center justify-center shrink-0">
                    {farmer.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {farmer.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{farmer.phone}</span>
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 mb-3 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{farmer.location || 'বাংলাদেশ'}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/40 dark:border-slate-700/40 text-[10px]">
                    <span className="text-slate-500">{t('মোট সমস্যা দাখিল:', 'Total Problems:')}</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{farmer.totalProblems} টি</span>
                  </div>

                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-500">{t('সমাধানকৃত কেস:', 'Resolved:')}</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{farmer.solvedProblems} টি</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInspectedFarmer(farmer)}
                  className="w-full text-xs font-semibold py-1.5"
                >
                  <Eye className="w-3.5 h-3.5 mr-1" />
                  {t('কেস রেকর্ড ও বিবরণ', 'View Case History')}
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : activeTab === 'active' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeCases.map(prob => (
            <div
              key={prob.id}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                    {prob.cropName}
                  </span>
                  <span className="text-[10px] text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full font-bold">
                    {prob.status}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{prob.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-1">{prob.description}</p>
                <div className="mt-2 text-[11px] text-slate-500">
                  <p><strong>{t('কৃষক:', 'Farmer:')}</strong> {prob.farmerName || 'খামারি'} ({prob.farmerLocation || 'বাংলাদেশ'})</p>
                </div>
              </div>
              <div className="flex justify-end pt-3 mt-3 border-t border-slate-100 dark:border-slate-800">
                <Link to={`/dashboard/expert/requests?status=in-progress`}>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">
                    {t('পর্যালোচনা করুন', 'Review in Queue')}
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : activeTab === 'history' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {historyCases.map(prob => (
            <div
              key={prob.id}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    {prob.cropName}
                  </span>
                  <span className="text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {t('সমাধানকৃত', 'Resolved')}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{prob.title}</h4>
                {prob.solutionNote && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-1 italic">
                    "{prob.solutionNote}"
                  </p>
                )}
                <div className="mt-2 text-[11px] text-slate-500">
                  <p><strong>{t('কৃষক:', 'Farmer:')}</strong> {prob.farmerName || 'খামারি'} ({prob.farmerLocation || 'বাংলাদেশ'})</p>
                </div>
              </div>
              <div className="flex justify-end pt-3 mt-3 border-t border-slate-100 dark:border-slate-800">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInspectedProblem(prob)}
                  className="text-xs font-semibold"
                >
                  <Eye className="w-3 h-3 mr-1" />
                  {t('প্রেসক্রিপশন দেখুন', 'View Prescription')}
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-purple-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t('কৃষক ফলো-আপ পর্যবেক্ষণ শিডিউল', 'Farmer Follow-up Observation Schedule')}
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            {t('প্রেসক্রিপশন অনুযায়ী যেসব ফসলের দ্বিতীয় ধাপের পর্যবেক্ষণ ও স্প্রে পরবর্তী অগ্রগতি মূল্যায়ন প্রয়োজন।', 'Scheduled review checkpoints to evaluate pesticide spray efficacy and crop recovery.')}
          </p>

          <div className="space-y-3">
            {followUpProblems.slice(0, 8).map((prob, idx) => (
              <div
                key={prob.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
                      {prob.cropName}
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{prob.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {t('খামারি:', 'Farmer:')} {prob.farmerName || 'কৃষক'} • {prob.farmerLocation || 'বাংলাদেশ'} • {prob.farmerPhone || '০১৭xxxxxxxx'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/50 px-3 py-1.5 rounded-xl border border-purple-200 dark:border-purple-800">
                    {t('পর্যবেক্ষণ সময়সূচি সচল', 'Review Active')}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setInspectedProblem(prob)}
                    className="text-xs font-semibold"
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    {t('কেস দেখুন', 'View')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL 1: INSPECTED FARMER DETAILS */}
      {inspectedFarmer && (
        <Modal
          isOpen={!!inspectedFarmer}
          onClose={() => setInspectedFarmer(null)}
          title={t('কৃষকের প্রোফাইল ও কেস হিস্ট্রি', 'Farmer Profile & Consultation History')}
        >
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{inspectedFarmer.name}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2 mt-1">
                  <span>📞 {inspectedFarmer.phone}</span>
                  <span>📍 {inspectedFarmer.location}</span>
                </p>
                <div className="flex items-center gap-2 mt-2 text-[11px]">
                  <span className="text-slate-500">মোট কেস: <strong className="text-slate-900 dark:text-white">{inspectedFarmer.totalProblems} টি</strong></span>
                  <span className="text-slate-500">সমাধানকৃত: <strong className="text-emerald-600">{inspectedFarmer.solvedProblems} টি</strong></span>
                  <span className="text-slate-500">চলমান: <strong className="text-amber-600">{inspectedFarmer.pendingProblems} টি</strong></span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-600 text-white">
                  {inspectedFarmer.totalProblems} টি কেস
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                {t('দাখিলকৃত সকল সমস্যা ও পরামর্শের তালিকা:', 'Submitted Problems & Advisory Records:')}
              </h4>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {inspectedFarmer.problems.length === 0 ? (
                  <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-slate-500 text-xs">
                    <p className="font-semibold">{t('এই কৃষকের দাখিলকৃত কোনো সমস্যা বা কেস রেকর্ড পাওয়া যায়নি।', 'No submitted problem records found for this farmer.')}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{t('কৃষক নতুন সমস্যা জমা দিলে এখানে তালিকাভুক্ত হবে।', 'Submitted cases will appear here.')}</p>
                  </div>
                ) : (
                  inspectedFarmer.problems.map(p => (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{p.cropName} • {p.title}</p>
                        <p className="text-[10px] text-slate-500">{new Date(p.submittedAt).toLocaleDateString('bn-BD')}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {p.status === 'resolved' ? 'সমাধানকৃত' : p.status === 'in-progress' ? 'চলমান' : 'নতুন'}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setInspectedProblem(p)}
                          className="text-[10px] py-1 px-2 font-semibold"
                        >
                          <Eye className="w-3 h-3 mr-0.5" />
                          {t('বিবরণ', 'Details')}
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button size="sm" onClick={() => setInspectedFarmer(null)}>
                {t('বন্ধ করুন', 'Close')}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 2: INSPECTED PROBLEM */}
      {inspectedProblem && (
        <Modal
          isOpen={!!inspectedProblem}
          onClose={() => setInspectedProblem(null)}
          title={t('কেস ও প্রেসক্রিপশন বিবরণ', 'Case & Prescription Record')}
        >
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-blue-600">{inspectedProblem.cropName}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${inspectedProblem.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {inspectedProblem.status}
                </span>
              </div>
              <p className="font-bold text-slate-800 dark:text-slate-100">{inspectedProblem.title}</p>
              <p className="text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-wrap leading-relaxed">{inspectedProblem.description}</p>
            </div>

            {inspectedProblem.imageUrl && (
              <div className="rounded-xl overflow-hidden max-h-52 border border-slate-200 dark:border-slate-700">
                <img src={inspectedProblem.imageUrl} alt={inspectedProblem.title} className="w-full h-full object-cover" />
              </div>
            )}

            {inspectedProblem.solutionNote && (
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                <p className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>বিশেষজ্ঞ সমাধান ও প্রেসক্রিপশন:</span>
                </p>
                <p className="text-emerald-700 dark:text-emerald-300/90 mt-1 whitespace-pre-wrap leading-relaxed">{inspectedProblem.solutionNote}</p>
              </div>
            )}

            <div className="flex justify-end">
              <Button size="sm" onClick={() => setInspectedProblem(null)}>
                {t('বন্ধ করুন', 'Close')}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ExpertFarmersPage;
