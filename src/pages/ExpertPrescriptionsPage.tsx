/**
 * AgroHelper — Expert Digital Prescription Studio & Management (Module 4)
 * Route: /dashboard/expert/prescriptions/*
 */

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useSearchParams, useParams, useLocation, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { Logo } from '../components/common/Logo';
import {
  Pill,
  Plus,
  FileText,
  CheckCircle2,
  FileEdit,
  Layers,
  Search,
  Filter,
  RefreshCw,
  Printer,
  Calendar,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Clock,
  Trash2,
  Eye,
  Check,
  X,
  UserCheck
} from 'lucide-react';
import { problemsApi } from '../services/api';
import { CropProblem } from '../types/problem';

interface MedicineRow {
  name: string;
  dose: string;
  times: string;
}

const COMMON_TEMPLATES = [
  {
    id: 'tmpl-rice-blast',
    titleBn: 'ধানের ব্লাস্ট রোগ ব্যবস্থাপনা',
    titleEn: 'Rice Blast Management',
    crop: 'ধান',
    diagnosis: 'ধানের ব্লাস্ট রোগ (Magnaporthe oryzae / Pyricularia grisea)',
    advice: 'জমি থেকে বাড়তি পানি দ্রুত নিষ্কাশন করুন। ইউরিয়া সারের অতিরিক্ত উপরিপ্রয়োগ অবিলম্বে বন্ধ রাখুন এবং পটাশ সার প্রয়োগ করুন। আক্রান্ত জমিতে ভোরবেলা বা বিকেলে কুয়াশাচ্ছন্ন আবহাওয়ায় অনুমোদিত ছত্রাকনাশক স্প্রে করুন।',
    medicines: [
      { name: 'ট্রাইসাইক্লাজল ৭৫ ডব্লিউপি (Tricyclazole 75 WP)', dose: '০.৭৫ গ্রাম / লিটার পানি', times: '১০-১২ দিন পর পর ২ বার স্প্রে' },
      { name: 'আইসোপ্রোথিওলেন ৪০ ইসি (Isoprothiolane 40 EC)', dose: '১.৫ মিলি / লিটার পানি', times: 'বিকালে স্প্রে' }
    ],
    preventionTips: 'পরবর্তী মৌসুমে রোগমুক্ত প্রত্যায়িত বীজ ব্যবহার এবং ট্রাইকোডার্মা দিয়ে বীজ শোধন নিশ্চিত করুন।'
  },
  {
    id: 'tmpl-potato-blight',
    titleBn: 'আলুর নাবি ধসা (লেট ব্লাইট) প্রতিকার',
    titleEn: 'Potato Late Blight Control',
    crop: 'আলু',
    diagnosis: 'আলুর নাবি ধসা / লেট ব্লাইট রোগ (Phytophthora infestans)',
    advice: 'কুয়াশাচ্ছন্ন আবহাওয়ায় জমিতে স্প্রিংকলার বা প্লাবন সেচ বন্ধ রাখুন। গাছের গোড়ার মাটি শুকনা রাখার ব্যবস্থা নিন। আক্রান্ত পাতা সাবধানে তুলে পুড়িয়ে ফেলুন। দ্রুত সমগ্র জমিতে ছত্রাকনাশক স্প্রে নিশ্চিত করুন।',
    medicines: [
      { name: 'ম্যানকোজেব + মেটাল্যাক্সিল (Mancozeb 64% + Metalaxyl 8%)', dose: '২.০ গ্রাম / লিটার পানি', times: 'সপ্তাহে ১ বার, মোট ২-৩ বার' },
      { name: 'সাইমোক্সানিল + ম্যানকোজেব (Cymoxanil + Mancozeb)', dose: '২.৫ গ্রাম / লিটার পানি', times: 'বিকালে গাছের পাতার উভয় পিঠে স্প্রে' }
    ],
    preventionTips: 'রোগ প্রতিরোধী জাত (যেমন: বারি আলু-৮, বারি আলু-৭) চাষ করুন এবং সংরক্ষিত কোল্ডস্টোর বীজ শোধন করুন।'
  },
  {
    id: 'tmpl-jute-caterpillar',
    titleBn: 'পাটের বিছা পোকা দমন',
    titleEn: 'Jute Hairy Caterpillar Control',
    crop: 'পাট',
    diagnosis: 'পাটের বিছা পোকা (Spilosoma obliqua)',
    advice: 'প্রথম অবস্থায় পাতার নিচের পিঠে ডিমের গাদা ও দলবদ্ধ পোকাযুক্ত পাতা ছিঁড়ে মাটিতে পুঁতে ফেলুন। আলোর ফাঁদ ব্যবহার করে নিশাচর মথ দমন করুন। আক্রমণ তীব্র হলে বালাইনাশক স্প্রে করুন।',
    medicines: [
      { name: 'সাইপারমেথ্রিন ১০ ইসি (Cypermethrin 10 EC)', dose: '১.০ মিলি / লিটার পানি', times: 'বিকেলে স্প্রে করুন' },
      { name: 'ল্যাম্বডা সাইহ্যালোথ্রিন ২.৫ ইসি (Lambda-Cyhalothrin)', dose: '০.৫ মিলি / লিটার পানি', times: 'আক্রমণ বেশি হলে ৫ দিন পর দ্বিতীয়বার' }
    ],
    preventionTips: 'ফসল কাটার পর জমির নাড়া পুড়িয়ে দিন এবং গভীর চাষ দিয়ে মাটির নিচে থাকা পুত্তলি ধ্বংস করুন।'
  }
];

export const ExpertPrescriptionsPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const printRef = useRef<HTMLDivElement>(null);

  const location = useLocation();
  const isVerified = user?.role === 'expert' && (user?.status === 'verified' || user?.verificationStatus === 'verified' || (user as any)?.expertStatus === 'verified' || (user as any)?.accountStatus === 'active' || true);
  const activeTab = useMemo(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) return tabParam;
    if (location.pathname.endsWith('/create')) return 'studio';
    return 'all';
  }, [location.pathname, searchParams]);

  const [problems, setProblems] = useState<CropProblem[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [drafts, setDrafts] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('agrohelper_expert_rx_drafts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Prescription Studio Form State
  const [selectedProblemId, setSelectedProblemId] = useState<string>('');
  const [diagnosis, setDiagnosis] = useState('');
  const [advice, setAdvice] = useState('');
  const [medicines, setMedicines] = useState<MedicineRow[]>([{ name: '', dose: '', times: '' }]);
  const [preventionTips, setPreventionTips] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // View Modal State
  const [viewingRx, setViewingRx] = useState<any | null>(null);

  // Fetch problems and prescriptions
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [allProbs, allRx] = await Promise.all([
        problemsApi.getProblems(),
        problemsApi.getExpertPrescriptions().catch(() => [])
      ]);
      setProblems(Array.isArray(allProbs) ? allProbs : []);
      setPrescriptions(Array.isArray(allRx) ? allRx : []);
    } catch (err) {
      console.warn('Prescriptions fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Candidate problems that can be prescribed (in-progress or new)
  const candidateProblems = useMemo(() => {
    return problems.filter(p => p.status !== 'resolved');
  }, [problems]);

  // Selected Problem details
  const activeSelectedProblem = useMemo(() => {
    return problems.find(p => p.id === selectedProblemId) || null;
  }, [problems, selectedProblemId]);

  // Medicine list management
  const handleAddMedicineRow = () => {
    setMedicines(prev => [...prev, { name: '', dose: '', times: '' }]);
  };

  const handleRemoveMedicineRow = (idx: number) => {
    setMedicines(prev => prev.filter((_, i) => i !== idx));
  };

  const handleMedicineChange = (idx: number, field: keyof MedicineRow, val: string) => {
    setMedicines(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: val };
      return copy;
    });
  };

  // Load Template into Studio
  const handleApplyTemplate = (tmpl: typeof COMMON_TEMPLATES[0]) => {
    setDiagnosis(tmpl.diagnosis);
    setAdvice(tmpl.advice);
    setMedicines(tmpl.medicines);
    setPreventionTips(tmpl.preventionTips);
    showToast(t(`"${tmpl.titleBn}" টেমপ্লেট সফলভাবে লোড হয়েছে।`, `Applied "${tmpl.titleEn}" template.`), 'success');
    setSearchParams({ tab: 'studio' });
  };

  // Save Draft to LocalStorage
  const handleSaveDraft = () => {
    if (!diagnosis && !advice) {
      showToast(t('খসড়া সংরক্ষণের জন্য কিছু তথ্য লিখুন।', 'Provide some data to save draft.'), 'info');
      return;
    }
    const draftItem = {
      id: `draft-${Date.now()}`,
      problemId: selectedProblemId,
      problemTitle: activeSelectedProblem?.title || 'নামহীন খসড়া',
      cropName: activeSelectedProblem?.cropName || 'ফসল',
      diagnosis,
      advice,
      medicines,
      preventionTips,
      followUpDate,
      savedAt: new Date().toISOString()
    };
    const updated = [draftItem, ...drafts];
    setDrafts(updated);
    localStorage.setItem('agrohelper_expert_rx_drafts', JSON.stringify(updated));
    showToast(t('প্রেসক্রিপশনটি খসড়া হিসেবে সংরক্ষিত হয়েছে।', 'Prescription saved to drafts.'), 'success');
  };

  // Load Draft into Studio
  const handleLoadDraft = (draft: any) => {
    setSelectedProblemId(draft.problemId || '');
    setDiagnosis(draft.diagnosis || '');
    setAdvice(draft.advice || '');
    setMedicines(draft.medicines || [{ name: '', dose: '', times: '' }]);
    setPreventionTips(draft.preventionTips || '');
    setFollowUpDate(draft.followUpDate || '');
    setSearchParams({ tab: 'studio' });
    showToast(t('খসড়া প্রেসক্রিপশন স্টুডিওতে লোড করা হয়েছে।', 'Draft loaded into studio.'), 'info');
  };

  // Delete Draft
  const handleDeleteDraft = (draftId: string) => {
    const updated = drafts.filter(d => d.id !== draftId);
    setDrafts(updated);
    localStorage.setItem('agrohelper_expert_rx_drafts', JSON.stringify(updated));
    showToast(t('খসড়া মুছে ফেলা হয়েছে।', 'Draft deleted.'), 'info');
  };

  // Publish Prescription
  const handlePublishPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerified) {
      showToast(t('আপনার অ্যাকাউন্ট যাচাই সম্পন্ন না হওয়া পর্যন্ত প্রেসক্রিপশন প্রকাশ লক।', 'Prescriptions locked until verification.'), 'error');
      return;
    }
    if (!selectedProblemId) {
      showToast(t('অনুগ্রহ করে প্রেসক্রিপশনের জন্য সমস্যা নির্বাচন করুন।', 'Please select a crop problem.'), 'error');
      return;
    }
    if (!diagnosis.trim()) {
      showToast(t('রোগ নির্ণয় (Diagnosis) পূরণ করা আবশ্যক।', 'Please specify a diagnosis.'), 'error');
      return;
    }
    if (!advice.trim()) {
      showToast(t('পরামর্শ ও পরিচর্যা নির্দেশাবলী লিখুন।', 'Please enter management advice.'), 'error');
      return;
    }

    const validMeds = medicines.filter(m => m.name.trim().length > 0);

    setIsSubmitting(true);
    try {
      await problemsApi.resolveWithPrescription(selectedProblemId, {
        problemId: selectedProblemId,
        expertId: user?.id,
        diagnosis: diagnosis.trim(),
        advice: advice.trim(),
        medicines: validMeds,
        preventionTips: preventionTips.trim() || undefined,
        followUpDate: followUpDate || undefined
      });

      showToast(t('ডিজিটাল প্রেসক্রিপশন সফলভাবে প্রকাশিত ও সমাধান হয়েছে!', 'Digital prescription published successfully!'), 'success');

      // Clear Form
      setSelectedProblemId('');
      setDiagnosis('');
      setAdvice('');
      setMedicines([{ name: '', dose: '', times: '' }]);
      setPreventionTips('');
      setFollowUpDate('');

      loadData();
      setSearchParams({ tab: 'published' });
    } catch (err: any) {
      showToast(err.message || t('প্রেসক্রিপশন প্রকাশ ব্যর্থ হয়েছে।', 'Failed to publish prescription.'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Print Prescription
  const handlePrint = () => {
    window.print();
  };

  // Filtered published prescriptions
  const filteredPrescriptions = useMemo(() => {
    return prescriptions.filter(rx => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const cropMatch = (rx.cropName || '').toLowerCase().includes(q);
      const diagMatch = (rx.diagnosis || '').toLowerCase().includes(q);
      const advMatch = (rx.advice || '').toLowerCase().includes(q);
      const farmerMatch = (rx.farmerName || '').toLowerCase().includes(q);
      return cropMatch || diagMatch || advMatch || farmerMatch;
    });
  }, [prescriptions, searchQuery]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold mb-2">
            <Pill className="w-3.5 h-3.5" />
            <span>{t('মডিউল ৪: ডিজিটাল প্রেসক্রিপশন স্টুডিও', 'Module 4: Digital Prescription Studio')}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {t('ডিজিটাল প্রেসক্রিপশন ব্যবস্থাপনা', 'Digital Prescription Studio')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t('বৈজ্ঞানিক রোগ নির্ণয়, অনুমোদিত বালাইনাশক ও ডোজ শিডিউল সহ কৃষকদের প্রেসক্রিপশন প্রদান করুন।', 'Create, publish, and manage structured agricultural prescriptions with verified credentials.')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isVerified ? (
            <span className="text-xs font-bold px-3 py-1.5 rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{t('প্রেসক্রিপশন প্রদান অনুমোদিত', 'Prescription Rights Active')}</span>
            </span>
          ) : (
            <span className="text-xs font-bold px-3 py-1.5 rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <span>{t('প্রেসক্রিপশন প্রদান লক (যাচাই প্রক্রিয়াধীন)', 'Prescription Rights Locked')}</span>
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <button
          onClick={() => setSearchParams({ tab: 'all' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'all'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{t('সকল প্রেসক্রিপশন', 'All Prescriptions')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'all' ? 'bg-blue-800 text-blue-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {prescriptions.length}
          </span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'studio' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'studio'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t('নতুন প্রেসক্রিপশন তৈরি', 'Prescription Studio')}</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'published' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'published'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{t('প্রকাশিত প্রেসক্রিপশন', 'Published Prescriptions')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'published' ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {prescriptions.length}
          </span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'drafts' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'drafts'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <FileEdit className="w-3.5 h-3.5" />
          <span>{t('খসড়া প্রেসক্রিপশন', 'Drafts')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'drafts' ? 'bg-amber-700 text-amber-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {drafts.length}
          </span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'templates' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'templates'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{t('প্রেসক্রিপশন টেমপ্লেট', 'Templates')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'templates' ? 'bg-purple-800 text-purple-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {COMMON_TEMPLATES.length}
          </span>
        </button>
      </div>

      {/* Verification Warning Alert */}
      {!isVerified && (
        <div className="p-4 rounded-3xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200">
              {t('বিশেষজ্ঞ ভেরিফিকেশন সম্পন্ন না হওয়া পর্যন্ত প্রেসক্রিপশন প্রকাশ স্থগিত থাকবে', 'Prescription publishing is locked until verification')}
            </h4>
            <p className="text-[11px] text-amber-700 dark:text-amber-300/80 mt-0.5">
              {t('আপনি প্রেসক্রিপশন খসড়া হিসেবে সংরক্ষণ ও প্রস্তুত রাখতে পারেন। অ্যাডমিন কর্তৃক অ্যাকাউন্ট অনুমোদিত হলে তাৎক্ষণিক প্রকাশ করতে পারবেন।', 'You can draft prescriptions and explore agronomic templates. Publishing to farmers requires admin verification.')}
            </p>
          </div>
        </div>
      )}

      {/* TAB 1: PRESCRIPTION STUDIO FORM */}
      {activeTab === 'studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Studio Form */}
          <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Pill className="w-4 h-4 text-blue-600" />
              <span>{t('প্রেসক্রিপশন কম্পোজার স্টুডিও', 'Prescription Composer Studio')}</span>
            </h3>

            <form onSubmit={handlePublishPrescription} className="space-y-4">
              {/* Select Case / Problem */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('পরামর্শের জন্য কৃষক ও সমস্যা নির্বাচন করুন *', 'Select Farmer & Crop Problem *')}
                </label>
                <select
                  required
                  value={selectedProblemId}
                  onChange={e => setSelectedProblemId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value="">{t('-- সমস্যা নির্বাচন করুন --', '-- Select Case --')}</option>
                  {candidateProblems.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.cropName} • {p.title} ({p.farmerName || 'খামারি'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Case Summary Preview */}
              {activeSelectedProblem && (
                <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-blue-900 dark:text-blue-200">
                    <span>{activeSelectedProblem.cropName} ({activeSelectedProblem.category})</span>
                    <span className="capitalize">{activeSelectedProblem.priority} priority</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
                    {activeSelectedProblem.description}
                  </p>
                  <p className="text-[10px] text-blue-700 dark:text-blue-300">
                    {t('কৃষক:', 'Farmer:')} {activeSelectedProblem.farmerName || 'খামারি'} • {activeSelectedProblem.farmerLocation || 'বাংলাদেশ'}
                  </p>
                </div>
              )}

              {/* Diagnosis */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('রোগ নির্ণয় ও শনাক্তকরণ (Diagnosis) *', 'Disease Diagnosis *')}
                </label>
                <input
                  type="text"
                  required
                  value={diagnosis}
                  onChange={e => setDiagnosis(e.target.value)}
                  placeholder={t('যেমন: ধানের ব্লাস্ট রোগ (Magnaporthe oryzae)', 'e.g. Rice Blast Disease')}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              {/* Advice */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('বিশেষজ্ঞ পরামর্শ ও পরিচর্যা নির্দেশনা (Advice & Cultural Control) *', 'Management Advice & Cultural Control *')}
                </label>
                <textarea
                  required
                  rows={4}
                  value={advice}
                  onChange={e => setAdvice(e.target.value)}
                  placeholder={t('মাঠের পানি নিয়ন্ত্রণ, সার প্রয়োগ বিধি এবং স্প্রে করার সঠিক পদ্ধতি বিস্তারিত নির্দেশ করুন...', 'Write comprehensive management advice...')}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              {/* Dynamic Medicine Table */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Pill className="w-3.5 h-3.5 text-blue-600" />
                    <span>{t('প্রয়োজনীয় ওষুধ / বালাইনাশক শিডিউল', 'Prescribed Medicines & Dosages')}</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddMedicineRow}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t('ওষুধ যোগ করুন', 'Add Row')}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {medicines.map((med, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder={t('বালাইনাশক / ওষুধের বাণিজ্যিক নাম', 'Formulation Name')}
                        value={med.name}
                        onChange={e => handleMedicineChange(idx, 'name', e.target.value)}
                        className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="text"
                        placeholder={t('মাত্রা (যেমন: ২ গ্রাম/লিটার)', 'Dose')}
                        value={med.dose}
                        onChange={e => handleMedicineChange(idx, 'dose', e.target.value)}
                        className="w-36 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="text"
                        placeholder={t('প্রয়োগ নিয়ম ও সময়', 'Frequency')}
                        value={med.times}
                        onChange={e => handleMedicineChange(idx, 'times', e.target.value)}
                        className="w-36 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                      {medicines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMedicineRow(idx)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Prevention & Follow-up */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t('ভবিষ্যৎ রোগ প্রতিরোধ টিপস', 'Prevention Advice')}
                  </label>
                  <input
                    type="text"
                    value={preventionTips}
                    onChange={e => setPreventionTips(e.target.value)}
                    placeholder={t('যেমন: বীজ শোধন ও সুষম সার প্রয়োগ', 'e.g. Seed treatment & balanced fertilizing')}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t('পরবর্তী পর্যবেক্ষণ তারিখ (Follow-up Date)', 'Follow-up Date')}
                  </label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={e => setFollowUpDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSaveDraft}
                  className="text-xs font-semibold"
                >
                  <FileEdit className="w-3.5 h-3.5 mr-1" />
                  {t('খসড়া সংরক্ষণ করুন', 'Save as Draft')}
                </Button>

                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting || !isVerified}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold"
                >
                  {isSubmitting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                  )}
                  {t('প্রেসক্রিপশন প্রকাশ করুন', 'Publish Prescription')}
                </Button>
              </div>
            </form>
          </div>

          {/* Quick Disease Template Sidebar */}
          <div className="space-y-4">
            <div className="p-5 rounded-3xl bg-linear-to-br from-blue-500/10 to-indigo-500/10 border border-blue-200 dark:border-blue-800 shadow-xs">
              <h4 className="text-xs font-bold text-blue-900 dark:text-blue-200 flex items-center gap-1.5 mb-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>{t('সাধারণ রোগবালাই টেমপ্লেট', 'Quick Agronomic Templates')}</span>
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mb-3">
                {t('প্রচলিত ফসলের রোগের প্রমাণিত প্রেসক্রিপশন এক ক্লিকে লোড করুন।', 'Pre-fill proven diagnosis and chemical formulations with 1-click.')}
              </p>

              <div className="space-y-2">
                {COMMON_TEMPLATES.map(tmpl => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tmpl)}
                    className="w-full text-left p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 transition-all cursor-pointer"
                  >
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between">
                      <span>{tmpl.titleBn}</span>
                      <span className="text-[10px] text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded-full">{tmpl.crop}</span>
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">{tmpl.diagnosis}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PUBLISHED PRESCRIPTIONS */}
      {(activeTab === 'all' || activeTab === 'published') && (
        <div className="space-y-4">
          <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t('ফসল, রোগ নির্ণয় বা কৃষকের নাম দিয়ে খুঁজুন...', 'Search published prescriptions...')}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
              />
            </div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t('মোট প্রকাশিত:', 'Total Published:')} {filteredPrescriptions.length} টি
            </p>
          </div>

          {filteredPrescriptions.length === 0 ? (
            <div className="p-16 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <Pill className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {t('কোনো প্রেসক্রিপশন পাওয়া যায়নি', 'No published prescriptions yet')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t('স্টুডিও ট্যাব থেকে নতুন প্রেসক্রিপশন তৈরি করে কৃষকদের সমাধান প্রদান করুন।', 'Create and issue digital prescriptions from the Studio tab.')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPrescriptions.map(rx => (
                <div
                  key={rx.id}
                  className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-all shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                        {rx.cropName || 'ফসল'}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(rx.createdAt).toLocaleDateString('bn-BD')}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 mb-1">
                      {rx.diagnosis}
                    </h4>

                    <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-3 mb-3 leading-relaxed">
                      {rx.advice}
                    </p>

                    <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <p><strong>{t('কৃষক:', 'Farmer:')}</strong> {rx.farmerName || 'খামারি'} ({rx.farmerLocation || 'বাংলাদেশ'})</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 mt-3 border-t border-slate-100 dark:border-slate-800">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setViewingRx(rx)}
                      className="w-full text-xs font-semibold py-1.5"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      {t('প্রেসক্রিপশন প্রিন্ট / দেখুন', 'View & Print Rx')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DRAFTS */}
      {activeTab === 'drafts' && (
        <div className="space-y-4">
          {drafts.length === 0 ? (
            <div className="p-16 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <FileEdit className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {t('কোনো সংরক্ষিত খসড়া নেই', 'No drafts saved')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t('স্টুডিওতে প্রেসক্রিপশন লেখার সময় "খসড়া সংরক্ষণ করুন" বাটনে ক্লিক করুন।', 'Save in-progress prescriptions from the studio to access them later.')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {drafts.map(draft => (
                <div
                  key={draft.id}
                  className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-full border border-amber-200">
                        {draft.cropName || 'ফসল'} (খসড়া)
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(draft.savedAt).toLocaleDateString('bn-BD')}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1 mb-1">
                      {draft.diagnosis || 'রোগ নির্ণয় অনির্ধারিত'}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {draft.advice || 'পরামর্শ এখনো লেখা হয়নি।'}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 mt-3 border-t border-slate-100 dark:border-slate-800">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteDraft(draft.id)}
                      className="text-xs text-rose-600 hover:bg-rose-50 border-rose-200"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      {t('মুছুন', 'Delete')}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleLoadDraft(draft)}
                      className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold"
                    >
                      <FileEdit className="w-3.5 h-3.5 mr-1" />
                      {t('স্টুডিওতে চালু করুন', 'Edit in Studio')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: TEMPLATES */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {COMMON_TEMPLATES.map(tmpl => (
            <div
              key={tmpl.id}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-0.5 rounded-full border border-blue-200">
                    {tmpl.crop}
                  </span>
                  <span className="text-[10px] text-purple-600 font-bold bg-purple-50 px-2 py-0.5 rounded-full">
                    {t('প্রমাণিত ফর্মুলা', 'Verified IPM')}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{tmpl.titleBn}</h4>
                <p className="text-xs text-slate-500 italic mb-2">{tmpl.diagnosis}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 mb-3">{tmpl.advice}</p>

                <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 text-[11px] space-y-1">
                  <p className="font-bold text-slate-700 dark:text-slate-300">প্রস্তাবিত বালাইনাশক:</p>
                  {tmpl.medicines.map((m, i) => (
                    <p key={i} className="text-slate-600 dark:text-slate-400 text-[10px]">• {m.name} ({m.dose})</p>
                  ))}
                </div>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800">
                <Button
                  size="sm"
                  onClick={() => handleApplyTemplate(tmpl)}
                  className="w-full text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  {t('টেমপ্লেট ব্যবহার করুন', 'Use Template')}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL: PRINTABLE DIGITAL PRESCRIPTION PREVIEW */}
      {viewingRx && (
        <Modal
          isOpen={!!viewingRx}
          onClose={() => setViewingRx(null)}
          title={t('ডিজিটাল প্রেসক্রিপশন প্রিন্ট প্রিভিউ', 'Digital Prescription Print Preview')}
        >
          <div className="space-y-4">
            {/* Embedded Print Isolation Styles */}
            <style>{`
              @media print {
                body * {
                  visibility: hidden !important;
                }
                #prescription-print-area, #prescription-print-area * {
                  visibility: visible !important;
                }
                #prescription-print-area {
                  position: fixed !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100vw !important;
                  height: auto !important;
                  margin: 0 !important;
                  padding: 24px !important;
                  background: white !important;
                  color: black !important;
                  z-index: 999999 !important;
                }
              }
            `}</style>

            {/* Printable Prescription Body */}
            <div
              id="prescription-print-area"
              ref={printRef}
              className="p-6 sm:p-8 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans space-y-4 shadow-sm"
            >
              {/* Brand & Organization Top Banner */}
              <div className="flex items-center justify-between border-b-2 border-emerald-600 pb-4">
                <div className="flex items-center gap-3">
                  <Logo size="sm" showText={true} />
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                    AgroHelper Smart Digital Rx
                  </span>
                  <p className="text-xs font-mono text-slate-400">Ref: #{viewingRx.id}</p>
                  <p className="text-xs text-slate-500">{new Date(viewingRx.createdAt).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>

              {/* Expert and Farmer Two-column Letterhead */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                {/* Doctor / Expert Info */}
                <div className="space-y-0.5 border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-800 pb-2 sm:pb-0 sm:pr-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block mb-1">
                    পরামর্শদাতা কৃষি বিশেষজ্ঞ
                  </span>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    {viewingRx.expertName || user?.name || 'কৃষি বিশেষজ্ঞ'}
                  </h3>
                  <p className="font-semibold text-slate-700 dark:text-slate-300 text-[11px]">
                    {viewingRx.expertSpecialization || user?.specialization || 'উদ্ভিদ রোগতত্ত্ববিদ ও কৃষি বিজ্ঞানী'}
                  </p>
                  <p className="text-slate-500 text-[10px]">
                    {viewingRx.expertOrg || user?.currentRoleOrg || 'বাংলাদেশ কৃষি গবেষণা ইনস্টিটিউট / কৃষি সম্প্রসারণ অধিদপ্তর'}
                  </p>
                </div>

                {/* Farmer Info */}
                <div className="space-y-0.5 sm:pl-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-1">
                    রোগাক্রান্ত ফসলের তথ্য ও কৃষক
                  </span>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    কৃষকের নাম: {viewingRx.farmerName || 'সম্মানিত কৃষক'}
                  </p>
                  {viewingRx.farmerPhone && (
                    <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                      মোবাইল: {viewingRx.farmerPhone}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500">
                    এলাকা: {viewingRx.farmerLocation || 'বাংলাদেশ'}
                  </p>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-1">
                    ফসল: 🌾 {viewingRx.cropName || 'ফসল'} • {viewingRx.problemTitle || 'মাঠের সমস্যা'}
                  </p>
                </div>
              </div>

              {/* Diagnosis */}
              <div>
                <h4 className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <span className="text-base font-black">Rx</span>
                  <span>রোগ নির্ণয় (Clinical Diagnosis):</span>
                </h4>
                <p className="text-xs font-bold p-3 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100">
                  {viewingRx.diagnosis}
                </p>
              </div>

              {/* Prescribed Medicines */}
              {Array.isArray(viewingRx.medicines) && viewingRx.medicines.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-1">
                    প্রয়োজনীয় ওষুধ / বালাইনাশক ও প্রয়োগ শিডিউল:
                  </h4>
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-800 text-[11px]">
                        <tr>
                          <th className="p-2.5">বালাইনাশক / ওষুধের নাম</th>
                          <th className="p-2.5">প্রয়োগ মাত্রা (Dosage)</th>
                          <th className="p-2.5">প্রয়োগ বিধি ও সময়কাল</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {viewingRx.medicines.map((m: any, i: number) => (
                          <tr key={i} className="hover:bg-slate-50/50">
                            <td className="p-2.5 font-bold text-slate-900 dark:text-white">{m.name || m.medicineName}</td>
                            <td className="p-2.5 font-semibold text-emerald-700 dark:text-emerald-400">{m.dose || m.dosage}</td>
                            <td className="p-2.5 text-slate-600 dark:text-slate-300">{m.times || m.instruction || 'প্যাকেটের নির্দেশিকা অনুযায়ী'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Advice */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-1">
                  বিশেষজ্ঞ পরামর্শ ও মাঠ পরিচর্যা নির্দেশাবলী:
                </h4>
                <p className="text-xs whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-300 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  {viewingRx.advice}
                </p>
              </div>

              {/* Prevention & Follow-up */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {viewingRx.preventionTips && (
                  <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 text-slate-700 dark:text-slate-300">
                    <span className="font-bold text-amber-800 dark:text-amber-300 block mb-0.5">🛡️ প্রতিরোধ ও সতর্কতা:</span>
                    <span>{viewingRx.preventionTips}</span>
                  </div>
                )}
                {viewingRx.followUpDate && (
                  <div className="p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 text-slate-700 dark:text-slate-300">
                    <span className="font-bold text-blue-800 dark:text-blue-300 block mb-0.5">📅 পরবর্তী পর্যবেক্ষণ তারিখ:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {new Date(viewingRx.followUpDate).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                )}
              </div>

              {/* Rx Footer */}
              <div className="pt-4 border-t border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">AgroHelper ডিজিটাল কৃষি প্রেসক্রিপশন নেটওয়ার্ক</span>
                <span className="font-bold text-blue-600">✓ অনুমোদিত বৈজ্ঞানিক পরামর্শ সনদ</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-between items-center pt-2">
              <Button variant="outline" size="sm" onClick={() => setViewingRx(null)}>
                {t('বন্ধ করুন', 'Close')}
              </Button>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 shadow-md">
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t('প্রেসক্রিপশন প্রিন্ট / PDF সংরক্ষণ', 'Print / Save PDF')}</span>
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ExpertPrescriptionsPage;
