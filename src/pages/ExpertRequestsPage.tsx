/**
 * AgroHelper — Expert Consultation Request Management (Module 2)
 * Route: /dashboard/expert/requests/*
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useParams, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import {
  Inbox,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Pill,
  MapPin,
  Calendar,
  Layers,
  ArrowUpDown,
  Plus,
  ShieldCheck,
  Check,
  X,
  MessageSquare
} from 'lucide-react';
import { problemsApi } from '../services/api';
import { CropProblem } from '../types/problem';

interface MedicineRow {
  name: string;
  dose: string;
  times: string;
}

export const ExpertRequestsPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const { id: paramProblemId } = useParams<{ id?: string }>();

  const isVerified = user?.status === 'verified' || user?.verificationStatus === 'verified' || (user as any)?.expertStatus === 'verified' || (user as any)?.accountStatus === 'active';

  const [problems, setProblems] = useState<CropProblem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCrop, setSelectedCrop] = useState('all');

  // Active Tab from query param or default
  const activeTab = searchParams.get('status') || (searchParams.get('priority') === 'high' ? 'urgent' : 'all');

  // Modals state
  const [inspectedProblem, setInspectedProblem] = useState<CropProblem | null>(null);
  const [selectedProblemForRx, setSelectedProblemForRx] = useState<CropProblem | null>(null);
  const [selectedProblemForFeedback, setSelectedProblemForFeedback] = useState<CropProblem | null>(null);
  const [viewingPrescription, setViewingPrescription] = useState<any | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [needMoreInfo, setNeedMoreInfo] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  // Load full problem details on inspect
  const handleInspect = async (prob: CropProblem) => {
    setInspectedProblem(prob);
    try {
      const full = await problemsApi.getProblemById(prob.id);
      if (full) {
        setInspectedProblem(full);
      }
    } catch (err) {
      console.warn('Could not load full problem details:', err);
    }
  };

  // Prescription Form State
  const [diagnosis, setDiagnosis] = useState('');
  const [advice, setAdvice] = useState('');
  const [medicines, setMedicines] = useState<MedicineRow[]>([{ name: '', dose: '', times: '' }]);
  const [preventionTips, setPreventionTips] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [isSubmittingRx, setIsSubmittingRx] = useState(false);

  // Load all problems
  const fetchProblems = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await problemsApi.getProblems();
      if (Array.isArray(data)) {
        setProblems(data);
        if (paramProblemId) {
          const match = data.find(p => p.id === paramProblemId);
          if (match) setInspectedProblem(match);
        }
      }
    } catch (err) {
      console.warn('Error fetching requests:', err);
    } finally {
      setIsLoading(false);
    }
  }, [paramProblemId]);

  useEffect(() => {
    fetchProblems();
  }, [fetchProblems]);

  // Tab Counts
  const counts = useMemo(() => {
    return {
      all: problems.length,
      pending: problems.filter(p => p.status === 'new' || !p.assignedExpertId).length,
      inReview: problems.filter(p => p.status === 'in-progress').length,
      urgent: problems.filter(p => p.priority === 'high' && p.status !== 'resolved').length,
      resolved: problems.filter(p => p.status === 'resolved').length
    };
  }, [problems]);

  // Unique Crops for filter
  const uniqueCrops = useMemo(() => {
    const set = new Set(problems.map(p => p.cropName).filter(Boolean));
    return Array.from(set);
  }, [problems]);

  // Filtered List
  const filteredProblems = useMemo(() => {
    return problems.filter(p => {
      // Tab filter
      if (activeTab === 'pending') {
        if (p.status !== 'new' && p.assignedExpertId) return false;
      } else if (activeTab === 'in-progress') {
        if (p.status !== 'in-progress') return false;
      } else if (activeTab === 'urgent') {
        if (p.priority !== 'high' || p.status === 'resolved') return false;
      } else if (activeTab === 'resolved') {
        if (p.status !== 'resolved') return false;
      }

      // Category filter
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;

      // Crop filter
      if (selectedCrop !== 'all' && p.cropName !== selectedCrop) return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const titleMatch = (p.title || '').toLowerCase().includes(query);
        const cropMatch = (p.cropName || '').toLowerCase().includes(query);
        const descMatch = (p.description || '').toLowerCase().includes(query);
        const farmerMatch = (p.farmerName || '').toLowerCase().includes(query);
        const locMatch = (p.farmerLocation || '').toLowerCase().includes(query);
        if (!titleMatch && !cropMatch && !descMatch && !farmerMatch && !locMatch) return false;
      }

      return true;
    });
  }, [problems, activeTab, selectedCategory, selectedCrop, searchQuery]);

  // Handle Tab Switch
  const handleTabChange = (tab: string) => {
    if (tab === 'all') {
      setSearchParams({});
    } else if (tab === 'urgent') {
      setSearchParams({ priority: 'high' });
    } else {
      setSearchParams({ status: tab });
    }
  };

  // Quick Accept Problem
  const handleAccept = async (probId: string) => {
    if (!isVerified) {
      showToast(t('শুধুমাত্র ভেরিফাইড বিশেষজ্ঞরা অনুরোধ গ্রহণ করতে পারেন।', 'Only verified experts can accept requests.'), 'info');
      return;
    }
    try {
      await problemsApi.acceptProblem(probId);
      showToast(t('অনুরোধটি সফলভাবে গ্রহণ করা হয়েছে।', 'Request accepted successfully.'), 'success');
      fetchProblems();
    } catch (err: any) {
      showToast(err.message || t('অনুরোধ গ্রহণ ব্যর্থ হয়েছে।', 'Failed to accept request.'), 'error');
    }
  };

  // Medicine List helpers
  const handleAddMedicineRow = () => {
    setMedicines(prev => [...prev, { name: '', dose: '', times: '' }]);
  };

  const handleRemoveMedicineRow = (index: number) => {
    setMedicines(prev => prev.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index: number, field: keyof MedicineRow, value: string) => {
    setMedicines(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Launch Feedback Modal
  const openFeedbackModal = (prob: CropProblem) => {
    if (!isVerified) {
      showToast(t('অ্যাকাউন্ট ভেরিফিকেশন সম্পন্ন না হওয়া পর্যন্ত মতামত প্রদান লক।', 'Feedback locked until verification.'), 'info');
      return;
    }
    setSelectedProblemForFeedback(prob);
    setFeedbackText(prob.solutionNote || '');
    setNeedMoreInfo(false);
  };

  // Submit Feedback
  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProblemForFeedback) return;
    if (!feedbackText.trim()) {
      showToast(t('অনুগ্রহ করে আপনার মতামত বা প্রশ্ন লিখুন।', 'Please write your feedback or questions.'), 'error');
      return;
    }

    setIsSubmittingFeedback(true);
    try {
      await problemsApi.submitFeedback(selectedProblemForFeedback.id, {
        feedback: feedbackText.trim(),
        additionalInfoNeeded: needMoreInfo
      });
      showToast(t('মতামত সফলভাবে পাঠানো হয়েছে এবং কৃষককে অবহিত করা হয়েছে!', 'Feedback submitted and farmer notified!'), 'success');
      setSelectedProblemForFeedback(null);
      fetchProblems();
    } catch (err: any) {
      showToast(err.message || t('মতামত জমা দিতে ত্রুটি হয়েছে।', 'Failed to submit feedback.'), 'error');
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  // Launch Prescription Modal
  const openRxModal = (prob: CropProblem) => {
    if (!isVerified) {
      showToast(t('অ্যাকাউন্ট ভেরিফিকেশন সম্পন্ন না হওয়া পর্যন্ত প্রেসক্রিপশন প্রদান লক।', 'Prescription rights locked until verification.'), 'info');
      return;
    }
    setSelectedProblemForRx(prob);
    setDiagnosis('');
    setAdvice('');
    setMedicines([{ name: '', dose: '', times: '' }]);
    setPreventionTips('');
    setFollowUpDate('');
  };

  // Submit Prescription
  const handlePrescriptionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProblemForRx) return;
    if (!diagnosis.trim()) {
      showToast(t('রোগ নির্ণয় (Diagnosis) পূরণ করা আবশ্যক।', 'Please provide a diagnosis.'), 'error');
      return;
    }
    if (!advice.trim()) {
      showToast(t('পরামর্শ ও পরিচর্যা নির্দেশনা লিখুন।', 'Please enter management advice.'), 'error');
      return;
    }

    const validMeds = medicines.filter(m => m.name.trim().length > 0);

    setIsSubmittingRx(true);
    try {
      await problemsApi.resolveWithPrescription(selectedProblemForRx.id, {
        problemId: selectedProblemForRx.id,
        expertId: user?.id,
        diagnosis: diagnosis.trim(),
        advice: advice.trim(),
        medicines: validMeds,
        preventionTips: preventionTips.trim() || undefined,
        followUpDate: followUpDate || undefined
      });

      showToast(t('প্রেসক্রিপশন সফলভাবে জমা দেওয়া হয়েছে এবং সমস্যা সমাধান হয়েছে!', 'Prescription submitted successfully!'), 'success');
      setSelectedProblemForRx(null);
      fetchProblems();
    } catch (err: any) {
      showToast(err.message || t('প্রেসক্রিপশন প্রকাশে ত্রুটি ঘটেছে।', 'Failed to publish prescription.'), 'error');
    } finally {
      setIsSubmittingRx(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold mb-2">
            <Inbox className="w-3.5 h-3.5" />
            <span>{t('মডিউল ২: পরামর্শ অনুরোধ কিউ', 'Module 2: Consultation Requests')}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {t('পরামর্শ অনুরোধ ও কেস ওয়ার্কস্পেস', 'Consultation Requests Queue')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t('মাঠের কৃষকদের দাখিলকৃত রোগবালাই, বালাইনাশক ও সার সংক্রান্ত সকল প্রশ্নাবলি পর্যালোচনা করুন।', 'Review and resolve farmer distress inquiries with digital prescription guidance.')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchProblems}
            className="text-xs font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
            {t('রিফ্রেশ', 'Refresh')}
          </Button>
          <Link to="/dashboard/expert/prescriptions/create">
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md">
              <Plus className="w-3.5 h-3.5 mr-1" />
              {t('নতুন প্রেসক্রিপশন', 'New Prescription')}
            </Button>
          </Link>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <button
          onClick={() => handleTabChange('all')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'all'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <span>{t('সকল অনুরোধ', 'All Requests')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'all' ? 'bg-blue-800 text-blue-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {counts.all}
          </span>
        </button>

        <button
          onClick={() => handleTabChange('pending')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'pending'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{t('নতুন ও অপেক্ষমাণ', 'Pending')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'pending' ? 'bg-amber-700 text-amber-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {counts.pending}
          </span>
        </button>

        <button
          onClick={() => handleTabChange('in-progress')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'in-progress'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t('গৃহীত ও চলমান', 'In-Review')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'in-progress' ? 'bg-blue-800 text-blue-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {counts.inReview}
          </span>
        </button>

        <button
          onClick={() => handleTabChange('urgent')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'urgent'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{t('জরুরি কেস', 'Urgent Priority')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'urgent' ? 'bg-rose-800 text-rose-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {counts.urgent}
          </span>
        </button>

        <button
          onClick={() => handleTabChange('resolved')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'resolved'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{t('সমাধানকৃত', 'Resolved')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'resolved' ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {counts.resolved}
          </span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={t('ফসল, সমস্যা, কৃষকের নাম বা এলাকা দিয়ে সার্চ করুন...', 'Search by crop, problem, farmer name or location...')}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
          >
            <option value="all">{t('সকল ক্যাটাগরি', 'All Categories')}</option>
            <option value="pest-disease">{t('রোগবালাই ও কীটশত্রু', 'Pests & Diseases')}</option>
            <option value="fertilizer-soil">{t('সার ও মাটি ব্যবস্থাপনা', 'Fertilizer & Soil')}</option>
            <option value="irrigation">{t('সেচ সমস্যা', 'Irrigation')}</option>
            <option value="weather">{t('আবহাওয়া সংক্রান্ত', 'Weather distress')}</option>
          </select>

          {/* Crop Filter */}
          <select
            value={selectedCrop}
            onChange={e => setSelectedCrop(e.target.value)}
            className="px-3 py-2 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
          >
            <option value="all">{t('সকল ফসল', 'All Crops')}</option>
            {uniqueCrops.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Requests Grid / List */}
      {isLoading ? (
        <div className="p-16 text-center">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t('পরামর্শ অনুরোধ তালিকা লোড হচ্ছে...', 'Loading consultation requests...')}
          </p>
        </div>
      ) : filteredProblems.length === 0 ? (
        <div className="p-16 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <Inbox className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {t('কোনো অনুরোধ পাওয়া যায়নি', 'No consultation requests found')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t('নির্বাচিত ফিল্টারের অধীনে কোনো সক্রিয় অনুরোধ নেই। ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।', 'No active inquiries match your current filter criteria.')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProblems.map(prob => {
            const isResolved = prob.status === 'resolved';
            const isUrgent = prob.priority === 'high';
            const isMine = prob.assignedExpertId === user?.id;

            return (
              <div
                key={prob.id}
                className={`p-5 rounded-3xl bg-white dark:bg-slate-900 border flex flex-col justify-between transition-all hover:shadow-md ${
                  isUrgent && !isResolved
                    ? 'border-rose-200 dark:border-rose-900/60 ring-1 ring-rose-400/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700'
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      {prob.cropName}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isUrgent && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {t('জরুরি', 'Urgent')}
                        </span>
                      )}

                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        isResolved
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                          : prob.status === 'in-progress'
                          ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800'
                          : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                      }`}>
                        {prob.status === 'resolved'
                          ? t('সমাধানকৃত', 'Resolved')
                          : prob.status === 'in-progress'
                          ? t('চলমান', 'In-Review')
                          : t('অপেক্ষমাণ', 'Pending')}
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 mb-1">
                    {prob.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 mb-3 leading-relaxed">
                    {prob.description}
                  </p>

                  {/* Field Photo Preview if available */}
                  {prob.imageUrl && (
                    <div className="mb-3 rounded-2xl overflow-hidden h-36 bg-slate-100 dark:bg-slate-800 border border-slate-100 dark:border-slate-800">
                      <img
                        src={prob.imageUrl}
                        alt={prob.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </div>
                  )}

                  {/* Metadata Row */}
                  <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {prob.farmerName || t('সম্মানিত কৃষক', 'Farmer')}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{prob.farmerLocation || 'বাংলাদেশ'}</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px]">
                      <span>{new Date(prob.submittedAt).toLocaleDateString('bn-BD')}</span>
                      <span className="capitalize">{prob.category}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Buttons */}
                <div className="flex items-center gap-2 pt-3 mt-3 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleInspect(prob)}
                    className="w-1/2 text-xs font-semibold py-1.5"
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    {t('পরিদর্শন', 'Inspect')}
                  </Button>

                  {isResolved ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const rx = prob.prescription || (prob as any).prescriptions?.[0];
                        if (rx || prob.solutionNote) {
                          setViewingPrescription({
                            id: rx?.id || `rx-${prob.id}`,
                            problemId: prob.id,
                            diagnosis: rx?.diagnosis || (prob as any).latestDiagnosis || prob.title,
                            advice: rx?.advice || prob.solutionNote || '',
                            medicines: rx?.medicines || [],
                            preventionTips: rx?.preventionTips || '',
                            followUpDate: rx?.followUpDate || '',
                            farmerName: prob.farmerName,
                            farmerLocation: prob.farmerLocation,
                            cropName: prob.cropName,
                            problemTitle: prob.title,
                            createdAt: prob.resolvedAt || prob.submittedAt
                          });
                        } else {
                          handleInspect(prob);
                        }
                      }}
                      className="w-1/2 text-xs font-bold py-1.5 text-emerald-600 border-emerald-200 dark:border-emerald-800"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      {t('প্রেসক্রিপশন', 'Prescription')}
                    </Button>
                  ) : prob.status === 'in-progress' || isMine ? (
                    <div className="flex items-center gap-1.5 w-1/2">
                      <Button
                        size="sm"
                        onClick={() => openFeedbackModal(prob)}
                        className="w-1/2 text-[10px] sm:text-xs font-bold py-1.5 px-1 bg-amber-500 hover:bg-amber-600 text-white"
                        title={t('মতামত / তথ্য চান', 'Feedback / Info')}
                      >
                        <MessageSquare className="w-3 h-3 mr-0.5" />
                        {t('মতামত', 'Feedback')}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => openRxModal(prob)}
                        className="w-1/2 text-[10px] sm:text-xs font-bold py-1.5 px-1 bg-blue-600 hover:bg-blue-700 text-white"
                        title={t('প্রেসক্রিপশন দিন', 'Prescribe')}
                      >
                        <Pill className="w-3 h-3 mr-0.5" />
                        {t('প্রেসক্রিপশন', 'Prescribe')}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => handleAccept(prob.id)}
                      className="w-1/2 text-xs font-bold py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <Check className="w-3.5 h-3.5 mr-1" />
                      {t('অনুরোধ গ্রহণ', 'Accept')}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL 1: INSPECT PROBLEM MODAL */}
      {inspectedProblem && (
        <Modal
          isOpen={!!inspectedProblem}
          onClose={() => setInspectedProblem(null)}
          title={t('কেস পর্যালোচনা ও পরিদর্শন', 'Case Inspection Details')}
        >
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold text-blue-700 dark:text-blue-300">
                  {inspectedProblem.cropName} • {inspectedProblem.category}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border">
                  {inspectedProblem.status}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{inspectedProblem.title}</h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-2 whitespace-pre-wrap leading-relaxed">
                {inspectedProblem.description}
              </p>
            </div>

            {inspectedProblem.imageUrl && (
              <div>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('মাঠের ছবি:', 'Field Photo:')}
                </p>
                <div className="rounded-2xl overflow-hidden max-h-64 border border-slate-200 dark:border-slate-800 bg-slate-100 flex items-center justify-center">
                  <img
                    src={inspectedProblem.imageUrl}
                    alt={inspectedProblem.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-[10px] text-slate-500">{t('কৃষক', 'Farmer')}</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{inspectedProblem.farmerName || 'খামারি'}</p>
                {inspectedProblem.farmerPhone && (
                  <p className="text-[11px] font-mono text-blue-600 dark:text-blue-400">📞 {inspectedProblem.farmerPhone}</p>
                )}
                <p className="text-[11px] text-slate-500">{inspectedProblem.farmerLocation || 'বাংলাদেশ'}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">{t('অগ্রাধিকার ও দাখিল', 'Priority & Submitted')}</p>
                <p className="font-bold text-slate-800 dark:text-slate-200 capitalize">{inspectedProblem.priority} priority</p>
                <p className="text-[11px] text-slate-500">{new Date(inspectedProblem.submittedAt).toLocaleString('bn-BD')}</p>
              </div>
            </div>

            {/* Prescriptions issued under this problem */}
            {(inspectedProblem as any).prescriptions && (inspectedProblem as any).prescriptions.length > 0 && (
              <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs space-y-2">
                <p className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{t('প্রদত্ত ডিজিটাল প্রেসক্রিপশন', 'Issued Prescription')}</span>
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-900 px-2 py-0.5 rounded-full font-bold">
                    {(inspectedProblem as any).prescriptions.length} টি
                  </span>
                </p>
                {(inspectedProblem as any).prescriptions.map((rx: any, idx: number) => (
                  <div key={idx} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-emerald-100 dark:border-emerald-800 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{rx.diagnosis}</p>
                      <p className="text-[10px] text-slate-500">বিশেষজ্ঞ: {rx.expertName} • {new Date(rx.createdAt).toLocaleDateString('bn-BD')}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setViewingPrescription({
                          ...rx,
                          farmerName: inspectedProblem.farmerName,
                          farmerLocation: inspectedProblem.farmerLocation,
                          cropName: inspectedProblem.cropName,
                          problemTitle: inspectedProblem.title
                        });
                      }}
                      className="text-xs font-semibold py-1 text-emerald-700 hover:bg-emerald-50"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      {t('প্রেসক্রিপশন প্রিন্ট / দেখুন', 'View & Print Rx')}
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* If resolved or has solution note */}
            {inspectedProblem.solutionNote && (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs">
                <p className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{t('প্রদত্ত সমাধান ও পরামর্শ সামারি', 'Prescribed Solution Summary')}</span>
                </p>
                <p className="text-emerald-800 dark:text-emerald-300 whitespace-pre-wrap leading-relaxed">
                  {inspectedProblem.solutionNote}
                </p>
              </div>
            )}

            {/* Timeline history */}
            {(inspectedProblem as any).timeline && (inspectedProblem as any).timeline.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t('কেস ইতিহাস ও অ্যাক্টিভিটি টাইমলাইন', 'Case History Timeline')}</span>
                </p>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {(inspectedProblem as any).timeline.map((event: any, idx: number) => (
                    <div key={idx} className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs">
                      <div className="flex items-center justify-between font-semibold">
                        <span className="text-blue-700 dark:text-blue-300">{event.action || event.title}</span>
                        <span className="text-[10px] text-slate-400">{event.timestamp ? new Date(event.timestamp).toLocaleString('bn-BD') : ''}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                        <span className="font-medium text-slate-800 dark:text-slate-200">[{event.actor || 'সিস্টেম'}]</span> {event.note || event.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setInspectedProblem(null)}>
                {t('বন্ধ করুন', 'Close')}
              </Button>
              {inspectedProblem.status !== 'resolved' && (
                <>
                  <Button
                    size="sm"
                    onClick={() => {
                      const target = inspectedProblem;
                      setInspectedProblem(null);
                      openFeedbackModal(target);
                    }}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-bold"
                  >
                    <MessageSquare className="w-3.5 h-3.5 mr-1" />
                    {t('মতামত / তথ্য চান', 'Feedback / Info')}
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      const target = inspectedProblem;
                      setInspectedProblem(null);
                      openRxModal(target);
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold"
                  >
                    <Pill className="w-3.5 h-3.5 mr-1" />
                    {t('প্রেসক্রিপশন দিন', 'Prescribe')}
                  </Button>
                </>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 2: PRESCRIPTION SUBMISSION FORM */}
      {selectedProblemForRx && (
        <Modal
          isOpen={!!selectedProblemForRx}
          onClose={() => setSelectedProblemForRx(null)}
          title={t('ডিজিটাল প্রেসক্রিপশন প্রদান', 'Issue Digital Prescription')}
        >
          <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
            <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs">
              <p className="font-bold text-blue-900 dark:text-blue-200">
                {selectedProblemForRx.cropName} • {selectedProblemForRx.title}
              </p>
              <p className="text-blue-700 dark:text-blue-300 text-[11px] mt-0.5">
                {t('কৃষক:', 'Farmer:')} {selectedProblemForRx.farmerName || 'খামারি'} ({selectedProblemForRx.farmerLocation || 'বাংলাদেশ'})
              </p>
            </div>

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
                {t('বিশেষজ্ঞ পরামর্শ ও পরিচর্যা নির্দেশাবলী (Advice & Management) *', 'Expert Advice & Management Plan *')}
              </label>
              <textarea
                required
                rows={3}
                value={advice}
                onChange={e => setAdvice(e.target.value)}
                placeholder={t('মাঠের পানি নিষ্কাশন, সার প্রয়োগ নিয়ন্ত্রণ এবং স্প্রে করার সঠিক পদ্ধতি বিস্তারিত লিখুন...', 'Write detailed cultural and management advice...')}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Dynamic Medicines */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t('প্রয়োজনীয় ওষুধ / বালাইনাশক তালিকা', 'Prescribed Medicine / Formulations')}</span>
                </label>
                <button
                  type="button"
                  onClick={handleAddMedicineRow}
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{t('ওষুধ যোগ করুন', 'Add Medicine')}</span>
                </button>
              </div>

              <div className="space-y-2">
                {medicines.map((med, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={t('ওষুধের নাম (বালাইনাশক)', 'Medicine name')}
                      value={med.name}
                      onChange={e => handleMedicineChange(idx, 'name', e.target.value)}
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                    <input
                      type="text"
                      placeholder={t('মাত্রা (যেমন: ২ গ্রাম/লিটার)', 'Dose')}
                      value={med.dose}
                      onChange={e => handleMedicineChange(idx, 'dose', e.target.value)}
                      className="w-32 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                    <input
                      type="text"
                      placeholder={t('প্রয়োগ নিয়ম / সময়', 'Application rule')}
                      value={med.times}
                      onChange={e => handleMedicineChange(idx, 'times', e.target.value)}
                      className="w-32 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500 outline-none"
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

            {/* Prevention Tips & Follow-up */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('ভবিষ্যৎ রোগ প্রতিরোধ টিপস', 'Prevention Tips')}
                </label>
                <input
                  type="text"
                  value={preventionTips}
                  onChange={e => setPreventionTips(e.target.value)}
                  placeholder={t('যেমন: পরবর্তী মৌসুমে বীজ শোধন', 'e.g. Treat seeds before sowing')}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('পরবর্তী ফলো-আপ তারিখ', 'Follow-up Date')}
                </label>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={e => setFollowUpDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedProblemForRx(null)}
                disabled={isSubmittingRx}
              >
                {t('বাতিল', 'Cancel')}
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmittingRx}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold"
              >
                {isSubmittingRx ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" />
                ) : (
                  <Pill className="w-3.5 h-3.5 mr-1" />
                )}
                {t('প্রেসক্রিপশন প্রকাশ করুন', 'Publish Prescription')}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL 3: FEEDBACK & INFORMATION REQUEST MODAL */}
      {selectedProblemForFeedback && (
        <Modal
          isOpen={!!selectedProblemForFeedback}
          onClose={() => setSelectedProblemForFeedback(null)}
          title={t('বিশেষজ্ঞ মতামত ও তথ্য অনুসন্ধান', 'Expert Feedback & Information Request')}
        >
          <form onSubmit={handleFeedbackSubmit} className="space-y-4">
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs">
              <p className="font-bold text-amber-900 dark:text-amber-200">
                {selectedProblemForFeedback.cropName} • {selectedProblemForFeedback.title}
              </p>
              <p className="text-amber-700 dark:text-amber-300 text-[11px] mt-0.5">
                {t('কৃষক:', 'Farmer:')} {selectedProblemForFeedback.farmerName || 'খামারি'} ({selectedProblemForFeedback.farmerLocation || 'বাংলাদেশ'})
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t('মতামত, পর্যবেক্ষণ বা অতিরিক্ত তথ্য চাওয়া *', 'Feedback, Observation, or Info Needed *')}
              </label>
              <textarea
                required
                rows={4}
                value={feedbackText}
                onChange={e => setFeedbackText(e.target.value)}
                placeholder={t(
                  'ফসলের বর্তমান অবস্থা, ক্ষতির ধরন বা প্রয়োজনীয় তথ্যের বিস্তারিত লিখুন...',
                  'Write your expert assessment, management tips, or ask specific field questions...'
                )}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none resize-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="needMoreInfoCheck"
                checked={needMoreInfo}
                onChange={e => setNeedMoreInfo(e.target.checked)}
                className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-4 h-4"
              />
              <label htmlFor="needMoreInfoCheck" className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                {t('কৃষকের কাছ থেকে আরও স্পষ্ট ছবি বা তথ্য চাওয়া হচ্ছে', 'Request additional field photos or details from farmer')}
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedProblemForFeedback(null)}
              >
                {t('বাতিল', 'Cancel')}
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmittingFeedback}
                className="bg-amber-500 hover:bg-amber-600 text-white font-bold"
              >
                {isSubmittingFeedback ? t('পাঠানো হচ্ছে...', 'Submitting...') : t('মতামত পাঠান', 'Send Feedback')}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL 4: VIEW / PRINT DIGITAL PRESCRIPTION */}
      {viewingPrescription && (
        <Modal
          isOpen={!!viewingPrescription}
          onClose={() => setViewingPrescription(null)}
          title={t('ডিজিটাল প্রেসক্রিপশন বিস্তারিত ও প্রিন্ট', 'Digital Prescription Details & Print')}
        >
          <div className="space-y-4">
            <div className="p-5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between border-b-2 border-blue-600 pb-3">
                <div>
                  <h2 className="text-base font-black text-blue-700 dark:text-blue-400">
                    {viewingPrescription.expertName || user?.name || 'কৃষি বিশেষজ্ঞ'}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {user?.specialization || 'কৃষি বিজ্ঞানী ও বিশেষজ্ঞ'}
                  </p>
                  <p className="text-[10px] text-slate-500">AgroHelper ভেরিফাইড এক্সপার্ট প্যানেল</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-blue-600">Rx</p>
                  <p className="text-[10px] text-slate-400 font-mono">ID: {viewingPrescription.id}</p>
                  <p className="text-[10px] text-slate-500">{new Date(viewingPrescription.createdAt).toLocaleDateString('bn-BD')}</p>
                </div>
              </div>

              {/* Case details */}
              <div className="grid grid-cols-2 gap-2 text-xs p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-[10px] text-slate-400">কৃষকের বিবরণ:</p>
                  <p className="font-bold">{viewingPrescription.farmerName || 'সম্মানিত কৃষক'}</p>
                  <p className="text-[10px] text-slate-500">{viewingPrescription.farmerLocation || 'বাংলাদেশ'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">আক্রান্ত ফসল:</p>
                  <p className="font-bold text-blue-600">{viewingPrescription.cropName}</p>
                  <p className="text-[10px] text-slate-500 line-clamp-1">{viewingPrescription.problemTitle}</p>
                </div>
              </div>

              {/* Diagnosis */}
              <div>
                <h4 className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider mb-1">
                  রোগ নির্ণয় (Clinical Diagnosis):
                </h4>
                <p className="text-xs font-semibold p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
                  {viewingPrescription.diagnosis}
                </p>
              </div>

              {/* Prescribed Medicines */}
              {Array.isArray(viewingPrescription.medicines) && viewingPrescription.medicines.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    প্রয়োজনীয় ওষুধ / বালাইনাশক তালিকা:
                  </h4>
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 font-bold border-b">
                        <tr>
                          <th className="p-2">ওষুধের নাম</th>
                          <th className="p-2">মাত্রা (Dose)</th>
                          <th className="p-2">প্রয়োগ সময়</th>
                        </tr>
                      </thead>
                      <tbody>
                        {viewingPrescription.medicines.map((m: any, i: number) => (
                          <tr key={i} className="border-b border-slate-100 dark:border-slate-800/60">
                            <td className="p-2 font-bold">{m.name || m.medicineName}</td>
                            <td className="p-2 text-slate-600 dark:text-slate-300">{m.dose || m.dosage}</td>
                            <td className="p-2 text-slate-600 dark:text-slate-300">{m.times || m.instruction}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Advice */}
              {viewingPrescription.advice && (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    পরামর্শ ও পরিচর্যা নির্দেশাবলী:
                  </h4>
                  <p className="text-xs whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-300 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    {viewingPrescription.advice}
                  </p>
                </div>
              )}

              {/* Prevention & Follow-up */}
              {viewingPrescription.preventionTips && (
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-bold text-slate-800 dark:text-slate-200">প্রতিরোধ টিপস: </span>
                  <span>{viewingPrescription.preventionTips}</span>
                </div>
              )}

              {viewingPrescription.followUpDate && (
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-bold text-slate-800 dark:text-slate-200">ফলো-আপ তারিখ: </span>
                  <span>{new Date(viewingPrescription.followUpDate).toLocaleDateString('bn-BD')}</span>
                </div>
              )}

              <div className="pt-3 border-t border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-between text-[10px] text-slate-400">
                <span>AgroHelper ডিজিটাল কৃষি প্রেসক্রিপশন সিস্টেম</span>
                <span className="font-bold text-blue-600">ভেরিফাইড প্রেসক্রিপশন সনদ</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <Button variant="outline" size="sm" onClick={() => setViewingPrescription(null)}>
                {t('বন্ধ করুন', 'Close')}
              </Button>
              <Button size="sm" onClick={() => window.print()} className="bg-blue-600 hover:bg-blue-700 text-white font-bold">
                {t('প্রিন্ট করুন', 'Print Prescription')}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ExpertRequestsPage;
