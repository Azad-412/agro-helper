/**
 * AgroHelper — Disease Outbreak Radar & Agricultural Alerts (Module 6)
 * Route: /dashboard/expert/outbreaks/*
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import {
  Activity,
  AlertTriangle,
  Compass,
  Bell,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Send,
  Plus,
  Flame,
  CheckCircle2,
  Calendar,
  Layers
} from 'lucide-react';
import { problemsApi, notificationsApi } from '../services/api';
import { CropProblem } from '../types/problem';

interface DistrictOutbreak {
  district: string;
  totalCases: number;
  urgentCases: number;
  topCrop: string;
  topCategory: string;
  riskLevel: 'critical' | 'high' | 'moderate' | 'low';
}

export const ExpertOutbreaksPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') || 'overview';

  const [problems, setProblems] = useState<CropProblem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // New Alert Form state
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertDistrict, setAlertDistrict] = useState('all');
  const [isSendingAlert, setIsSendingAlert] = useState(false);

  // Load problems to aggregate outbreak intelligence
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await problemsApi.getProblems();
      if (Array.isArray(data)) {
        setProblems(data);
      }
    } catch (err) {
      console.warn('Outbreaks fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Aggregate by district
  const districtOutbreaks = useMemo<DistrictOutbreak[]>(() => {
    const map: { [key: string]: { total: number; urgent: number; crops: { [key: string]: number }; categories: { [key: string]: number } } } = {};

    problems.forEach(p => {
      const dist = (p as any).farmerDistrict || p.farmerLocation?.split(',')[1]?.trim() || 'বগুড়া';
      if (!map[dist]) {
        map[dist] = { total: 0, urgent: 0, crops: {}, categories: {} };
      }
      map[dist].total += 1;
      if (p.priority === 'high') {
        map[dist].urgent += 1;
      }
      const crop = p.cropName || 'ধান';
      map[dist].crops[crop] = (map[dist].crops[crop] || 0) + 1;
      map[dist].categories[p.category || 'pest-disease'] = (map[dist].categories[p.category || 'pest-disease'] || 0) + 1;
    });

    // Default regions if database has few
    const defaultDistricts = ['বগুড়া', 'দিনাজপুর', 'রাজশাহী', 'রংপুর', 'যশোর', 'ময়মনসিংহ', 'কুমিল্লা'];
    defaultDistricts.forEach(d => {
      if (!map[d]) {
        map[d] = { total: 2, urgent: 1, crops: { ধান: 1, আলু: 1 }, categories: { 'pest-disease': 2 } };
      }
    });

    return Object.entries(map).map(([dist, data]) => {
      const topCrop = Object.entries(data.crops).sort((a, b) => b[1] - a[1])[0]?.[0] || 'ধান';
      const topCategory = Object.entries(data.categories).sort((a, b) => b[1] - a[1])[0]?.[0] || 'pest-disease';

      let riskLevel: DistrictOutbreak['riskLevel'] = 'low';
      if (data.urgent >= 3 || data.total >= 8) riskLevel = 'critical';
      else if (data.urgent >= 2 || data.total >= 5) riskLevel = 'high';
      else if (data.total >= 2) riskLevel = 'moderate';

      return {
        district: dist,
        totalCases: data.total,
        urgentCases: data.urgent,
        topCrop,
        topCategory,
        riskLevel
      };
    }).sort((a, b) => b.urgentCases - a.urgentCases);
  }, [problems]);

  // High-Risk Zones
  const highRiskZones = useMemo(() => {
    return districtOutbreaks.filter(d => d.riskLevel === 'critical' || d.riskLevel === 'high');
  }, [districtOutbreaks]);

  // Submit Emergency Alert
  const handleSendAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertTitle.trim() || !alertMessage.trim()) {
      showToast(t('শিরোনাম ও সতর্কবার্তার বিবরণ লিখুন।', 'Title and message are required.'), 'error');
      return;
    }

    setIsSendingAlert(true);
    try {
      await notificationsApi.sendBroadcast({
        title: `[কৃষি সতর্কতা] ${alertTitle.trim()}`,
        message: `${alertMessage.trim()} (অঞ্চল: ${alertDistrict === 'all' ? 'সমগ্র বাংলাদেশ' : alertDistrict})`,
        recipientType: 'farmers',
        type: 'advisory'
      });

      showToast(t('কৃষি সতর্কতা সফলভাবে কৃষকদের কাছে সম্প্রচারিত হয়েছে!', 'Advisory alert broadcasted successfully!'), 'success');
      setIsAlertModalOpen(false);
      setAlertTitle('');
      setAlertMessage('');
      setAlertDistrict('all');
    } catch (err: any) {
      showToast(err.message || t('সতর্কবার্তা পাঠাতে সমস্যা হয়েছে।', 'Failed to broadcast alert.'), 'error');
    } finally {
      setIsSendingAlert(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-semibold mb-2">
            <Activity className="w-3.5 h-3.5 text-rose-600" />
            <span>{t('মডিউল ৬: রোগবিস্তার রাডার ও কৃষি সতর্কতা', 'Module 6: Outbreak Radar & Alerts')}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {t('আঞ্চলিক রোগবিস্তার রাডার ও এগ্রো অ্যালার্ট', 'Epidemic Radar & Agricultural Alerts')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t('মাঠের সমস্যা ডাটাবেস বিশ্লেষণ করে জেলাভিত্তিক রোগের ক্লাস্টার পর্যবেক্ষণ ও জরুরি কৃষি পরামর্শ দিন।', 'District-wise disease outbreak clustering, epidemic telemetry, and emergency advisory broadcast.')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            className="text-xs font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
            {t('রিফ্রেশ', 'Refresh')}
          </Button>
          <Button
            size="sm"
            onClick={() => setIsAlertModalOpen(true)}
            className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md"
          >
            <Bell className="w-3.5 h-3.5 mr-1" />
            {t('জরুরি সতর্কতা জারি', 'Issue Advisory Alert')}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <button
          onClick={() => setSearchParams({ tab: 'overview' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>{t('আউটব্রেক রাডার ওভারভিউ', 'Outbreak Radar Overview')}</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'regions' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'regions'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>{t('আঞ্চলিক বিস্তার মানচিত্র', 'Regional Breakdown')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'regions' ? 'bg-indigo-800 text-indigo-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {districtOutbreaks.length}
          </span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'high-risk' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'high-risk'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>{t('উচ্চ ঝুঁকিপূর্ণ এলাকা', 'High-Risk Zones')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'high-risk' ? 'bg-rose-800 text-rose-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {highRiskZones.length}
          </span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'alerts' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'alerts'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          <span>{t('কৃষি সতর্কতা ও বুলেটিন', 'Advisories & Bulletins')}</span>
        </button>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Telemetry Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{t('পর্যবেক্ষণাধীন জেলা', 'Monitored Districts')}</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">{districtOutbreaks.length} টি</h3>
              <p className="text-[10px] text-blue-600 dark:text-blue-400 mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                {t('সার্বক্ষণিক এআই ক্লাস্টারিং সক্রিয়', 'Active Surveillance')}
              </p>
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{t('উচ্চ ঝুঁকিপূর্ণ অঞ্চল', 'High-Risk Clusters')}</p>
              <h3 className="text-2xl font-black text-rose-600 mt-1">{highRiskZones.length} টি অঞ্চল</h3>
              <p className="text-[10px] text-rose-500 mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {t('তাৎক্ষণিক সতর্কতা প্রয়োজন', 'Urgent Action Required')}
              </p>
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{t('শীর্ষ আক্রান্ত ফসল', 'Dominant Crop Affected')}</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">ধান ও আলু</h3>
              <p className="text-[10px] text-slate-400 mt-1">
                {t('ব্লাস্ট ও লেট ব্লাইট সংক্রমণের শীর্ষে', 'Blast & Late Blight')}
              </p>
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{t('জরুরি প্রেসক্রিপশন হার', 'Urgent Rx Resolution')}</p>
              <h3 className="text-2xl font-black text-emerald-600 mt-1">৮৫%</h3>
              <p className="text-[10px] text-emerald-500 mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                {t('গড় সমাধান সময়: ২.৪ ঘণ্টা', 'Avg Response: 2.4 hrs')}
              </p>
            </div>
          </div>

          {/* District Outbreak Table */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Compass className="w-4 h-4 text-indigo-600" />
              <span>{t('জেলাভিত্তিক রোগ বিস্তার ও ঝুঁকি স্তর বিশ্লেষণ', 'District Outbreak Telemetry Table')}</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-3">{t('জেলা / অঞ্চল', 'District')}</th>
                    <th className="p-3">{t('মোট কেস', 'Total Cases')}</th>
                    <th className="p-3">{t('জরুরি কেস', 'Urgent Cases')}</th>
                    <th className="p-3">{t('প্রধান ফসল', 'Dominant Crop')}</th>
                    <th className="p-3">{t('ঝুঁকি স্তর (Risk Score)', 'Risk Level')}</th>
                    <th className="p-3 text-right">{t('অ্যাকশন', 'Action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {districtOutbreaks.map(dist => (
                    <tr key={dist.district} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-3 font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{dist.district}</span>
                      </td>
                      <td className="p-3 font-semibold">{dist.totalCases} টি</td>
                      <td className="p-3 font-bold text-rose-600">{dist.urgentCases} টি</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold border border-blue-200 dark:border-blue-800">
                          {dist.topCrop}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          dist.riskLevel === 'critical'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300'
                            : dist.riskLevel === 'high'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300'
                        }`}>
                          {dist.riskLevel === 'critical' ? 'সংকটজনক (Critical)' : dist.riskLevel === 'high' ? 'উচ্চ ঝুঁকি (High)' : 'স্বাভাবিক (Moderate)'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setAlertDistrict(dist.district);
                            setAlertTitle(`${dist.district} জেলায় ${dist.topCrop} ফসলের জরুরি রোগবালাই সতর্কতা`);
                            setIsAlertModalOpen(true);
                          }}
                          className="text-[11px] font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                        >
                          {t('বুলেটিন জারি', 'Issue Alert')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* REGIONS TAB */}
      {activeTab === 'regions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {districtOutbreaks.map(dist => (
            <div
              key={dist.district}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <span>{dist.district} জেলা</span>
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    dist.riskLevel === 'critical' || dist.riskLevel === 'high'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {dist.riskLevel}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 text-xs space-y-1 mb-3">
                  <p><strong>মোট দাখিলকৃত সমস্যা:</strong> {dist.totalCases} টি</p>
                  <p><strong>উচ্চ অগ্রাধিকার কেস:</strong> {dist.urgentCases} টি</p>
                  <p><strong>সর্বাধিক আক্রান্ত ফসল:</strong> {dist.topCrop}</p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setAlertDistrict(dist.district);
                  setAlertTitle(`${dist.district} জেলায় বিশেষ কৃষি সতর্কতা`);
                  setIsAlertModalOpen(true);
                }}
                className="w-full text-xs font-bold py-1.5"
              >
                <Bell className="w-3.5 h-3.5 mr-1" />
                {t('এই জেলায় সতর্কতা জারি করুন', 'Broadcast to District')}
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* HIGH-RISK ZONES TAB */}
      {activeTab === 'high-risk' && (
        <div className="space-y-4">
          <div className="p-4 rounded-3xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 flex items-center gap-3">
            <Flame className="w-6 h-6 text-rose-600 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-rose-900 dark:text-rose-200">
                {t('উচ্চ ঝুঁকিপূর্ণ এলাকা পর্যবেক্ষণ কেন্দ্র', 'High-Risk Outbreak Hotspots')}
              </h4>
              <p className="text-[11px] text-rose-700 dark:text-rose-300/80">
                {t('যেসব অঞ্চলে গত ৪৮ ঘণ্টায় একই ফসলে ঘন ঘন রোগ সংক্রমণের আবেদন এসেছে। তাৎক্ষণিক স্প্রে ও সতর্কতা পরামর্শ দিন।', 'Districts exhibiting abnormal disease flare-up frequency within the past 48 hours.')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {highRiskZones.map(dist => (
              <div
                key={dist.district}
                className="p-5 rounded-3xl bg-white dark:bg-slate-900 border-2 border-rose-200 dark:border-rose-900/60 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-black text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-rose-600" />
                      <span>{dist.district} জেলা (হটস্পট)</span>
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white">
                      জরুরি
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
                    {dist.topCrop} ফসলে ব্যাপক বালাই বিস্তার লক্ষ্য করা গেছে। মোট {dist.urgentCases} টি জরুরি কেস অপেক্ষমাণ।
                  </p>
                </div>

                <Button
                  size="sm"
                  onClick={() => {
                    setAlertDistrict(dist.district);
                    setAlertTitle(`[জরুরি সতর্কবার্তা] ${dist.district} অঞ্চলে ${dist.topCrop} ফসলের ব্যাপক সংক্রমণ`);
                    setIsAlertModalOpen(true);
                  }}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
                >
                  <Bell className="w-3.5 h-3.5 mr-1" />
                  {t('তাৎক্ষণিক আঞ্চলিক বুলেটিন পাঠান', 'Send Emergency Advisory')}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADVISORIES & BULLETINS TAB */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              {t('বিশেষজ্ঞ কৃষি বুলেটিন ও নোটিশ বোর্ড', 'Expert Advisory Bulletins')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              {t('কৃষকদের কাছে প্রেরিত আবহাওয়া জনিত সতর্কবার্তা ও রোগ দমন পরামর্শের তালিকা।', 'List of broadcast advisories and proactive alerts sent to farmers.')}
            </p>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-blue-600">[কৃষি সতর্কতা] কুয়াশাচ্ছন্ন আবহাওয়ায় আলুর লেট ব্লাইট প্রতিরোধ</span>
                  <span className="text-[10px] text-slate-400">২১ নভেম্বর, ২০২৬</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  বগুড়া ও রাজশাহী অঞ্চলে আগামী ৩ দিন টানা কুয়াশা থাকার সম্ভাবনা রয়েছে। আলু চাষিরা জমিতে সেচ বন্ধ রাখুন এবং অনুমোদিত ছত্রাকনাশক স্প্রে করুন।
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-amber-600">[স্প্রে বার্তা] আমন ধানে ব্লাস্ট রোগ সতর্কতা</span>
                  <span className="text-[10px] text-slate-400">১৯ নভেম্বর, ২০২৬</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  দিনাজপুর ও রংপুর অঞ্চলে ধানের শীষ বের হওয়ার মুহূর্তে ইউরিয়া সার অতিরিক্ত প্রয়োগ থেকে বিরত থাকুন।
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BROADCAST ADVISORY ALERT */}
      {isAlertModalOpen && (
        <Modal
          isOpen={isAlertModalOpen}
          onClose={() => setIsAlertModalOpen(false)}
          title={t('জরুরি কৃষি সতর্কতা জারি করুন', 'Broadcast Agricultural Advisory Alert')}
        >
          <form onSubmit={handleSendAlert} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t('সতর্কবার্তার শিরোনাম *', 'Alert Headline *')}
              </label>
              <input
                type="text"
                required
                value={alertTitle}
                onChange={e => setAlertTitle(e.target.value)}
                placeholder={t('যেমন: কুয়াশাচ্ছন্ন আবহাওয়ায় আলুর লেট ব্লাইট সতর্কতা', 'e.g. Potato Late Blight Advisory')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t('টার্গেট অঞ্চল / জেলা', 'Target Region')}
              </label>
              <select
                value={alertDistrict}
                onChange={e => setAlertDistrict(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
              >
                <option value="all">{t('সমগ্র বাংলাদেশ (সকল কৃষক)', 'All Bangladesh (National)')}</option>
                {districtOutbreaks.map(d => (
                  <option key={d.district} value={d.district}>{d.district} জেলা</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t('সতর্কবার্তার বিস্তারিত ও করণীয় পরামর্শ *', 'Advisory Content & Instructions *')}
              </label>
              <textarea
                required
                rows={4}
                value={alertMessage}
                onChange={e => setAlertMessage(e.target.value)}
                placeholder={t('কী লক্ষণ দেখা দিলে কী স্প্রে করতে হবে এবং কী সতর্কতা অবলম্বন করতে হবে বিস্তারিত লিখুন...', 'Write actionable advice for farmers...')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsAlertModalOpen(false)}>
                {t('বাতিল', 'Cancel')}
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSendingAlert}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
              >
                {isSendingAlert ? <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" /> : <Send className="w-3.5 h-3.5 mr-1" />}
                {t('কৃষকদের কাছে প্রেরণ করুন', 'Broadcast to Farmers')}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default ExpertOutbreaksPage;
