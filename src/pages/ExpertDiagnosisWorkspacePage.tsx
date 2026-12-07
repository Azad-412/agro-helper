import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Calendar,
  Image as ImageIcon,
  Plus,
  Trash2,
  Clock,
  Layers,
  ShieldCheck,
  Send,
  RefreshCw,
  Eye,
  Check,
  AlertTriangle,
  ZoomIn,
  X
} from 'lucide-react';
import {
  diagnosisApi,
  DiagnosisCase,
  DiagnosisPrescription,
  PrescriptionMedication
} from '../services/api';

export const ExpertDiagnosisWorkspacePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [caseData, setCaseData] = useState<DiagnosisCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Lightbox / Zoom
  const [activeZoomImage, setActiveZoomImage] = useState<string | null>(null);

  // Request More Info modal
  const [isRequestInfoOpen, setIsRequestInfoOpen] = useState(false);
  const [infoRequestText, setInfoRequestText] = useState('');
  const [requestingInfo, setRequestingInfo] = useState(false);

  // Private Note state
  const [expertNoteText, setExpertNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Prescription Form State
  const [confirmedDiagnosis, setConfirmedDiagnosis] = useState('');
  const [diseaseCategory, setDiseaseCategory] = useState<string>('fungal');
  const [observedEvidence, setObservedEvidence] = useState('');
  const [culturalManagement, setCulturalManagement] = useState('');
  const [chemicalManagement, setChemicalManagement] = useState('');
  const [safetyPrecautions, setSafetyPrecautions] = useState('মাস্ক, চশমা ও গ্লাভস পরিধান করে বিকেলে বাতাসের অনুকূলে স্প্রে করুন। শিশুদের দূরে রাখুন।');
  const [preHarvestIntervalDays, setPreHarvestIntervalDays] = useState<number>(14);
  const [followUpDate, setFollowUpDate] = useState('');
  const [medications, setMedications] = useState<PrescriptionMedication[]>([
    { brandName: '', genericName: '', dosage: '', frequency: '', duration: '', sprayInstructions: '' }
  ]);
  const [publishingRx, setPublishingRx] = useState(false);

  // Resolve case modal/state
  const [isResolveOpen, setIsResolveOpen] = useState(false);
  const [resolutionSummary, setResolutionSummary] = useState('');
  const [resolving, setResolving] = useState(false);

  const fetchCase = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await diagnosisApi.getCaseDetails(id);
      if (res.success && res.data) {
        setCaseData(res.data);
        // Prepopulate prescription form if AI or previous prescription exists
        if (res.data.prescriptions && res.data.prescriptions.length > 0) {
          const latest = res.data.prescriptions[res.data.prescriptions.length - 1];
          setConfirmedDiagnosis(latest.confirmed_diagnosis || '');
          setDiseaseCategory(latest.disease_category || 'fungal');
          setObservedEvidence(latest.observed_evidence || '');
          setCulturalManagement(latest.cultural_management || '');
          setChemicalManagement(latest.chemical_management || '');
          if (latest.safety_precautions) setSafetyPrecautions(latest.safety_precautions);
          if (latest.pre_harvest_interval_days) setPreHarvestIntervalDays(latest.pre_harvest_interval_days);
          if (latest.follow_up_recommended_date) setFollowUpDate(latest.follow_up_recommended_date.slice(0, 10));

          if (latest.medications) {
            const meds = typeof latest.medications === 'string' ? JSON.parse(latest.medications) : latest.medications;
            if (Array.isArray(meds) && meds.length > 0) {
              setMedications(meds);
            }
          }
        } else if (res.data.aiAnalysis) {
          setConfirmedDiagnosis(res.data.aiAnalysis.primary_diagnosis || '');
          if (['fungal', 'bacterial', 'viral', 'pest', 'nutritional', 'environmental'].includes(res.data.aiAnalysis.causative_agent_type)) {
            setDiseaseCategory(res.data.aiAnalysis.causative_agent_type);
          }
          if (res.data.aiAnalysis.recommended_actions_ai) {
            setCulturalManagement(res.data.aiAnalysis.recommended_actions_ai);
          }
        }
      } else {
        setError(res.message || 'কেস লোড করতে ব্যর্থ হয়েছে।');
      }
    } catch (err: any) {
      setError(err?.message || 'কেস লোড করতে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCase();
  }, [id]);

  // Handle Accept if not assigned
  const handleAccept = async () => {
    if (!id) return;
    try {
      const res = await diagnosisApi.acceptCase(id);
      if (res.success) {
        setSuccessMsg('কেসটি সফলভাবে গ্রহণ করা হয়েছে।');
        await fetchCase();
      }
    } catch (err: any) {
      setError(err?.message || 'কেস গ্রহণ করা যায়নি।');
    }
  };

  // Add Medication Row
  const addMedicationRow = () => {
    setMedications(prev => [
      ...prev,
      { brandName: '', genericName: '', dosage: '', frequency: '', duration: '', sprayInstructions: '' }
    ]);
  };

  const removeMedicationRow = (index: number) => {
    setMedications(prev => prev.filter((_, i) => i !== index));
  };

  const updateMedication = (index: number, field: keyof PrescriptionMedication, value: string) => {
    setMedications(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  // Publish Prescription
  const handlePublishPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setError(null);
    setSuccessMsg(null);

    if (!confirmedDiagnosis.trim()) {
      setError('চূড়ান্ত নির্ণীত রোগ বা সমস্যার নাম লিখুন।');
      return;
    }

    const validMeds = medications.filter(m => m.brandName.trim());

    try {
      setPublishingRx(true);
      const res = await diagnosisApi.publishPrescription(id, {
        confirmedDiagnosis,
        diseaseCategory,
        observedEvidence,
        culturalManagement,
        chemicalManagement,
        medications: validMeds,
        safetyPrecautions,
        preHarvestIntervalDays: Number(preHarvestIntervalDays),
        followUpRecommendedDate: followUpDate || undefined
      });

      if (res.success) {
        setSuccessMsg(`ডিজিটাল প্রেসক্রিপশন সংস্করণ ${res.data?.version || 1} সফলভাবে প্রকাশ করা হয়েছে এবং কৃষককে অবহিত করা হয়েছে।`);
        await fetchCase();
      } else {
        setError(res.message || 'প্রেসক্রিপশন প্রকাশ করতে ব্যর্থ হয়েছে।');
      }
    } catch (err: any) {
      setError(err?.message || 'প্রেসক্রিপশন প্রকাশ করতে সমস্যা হয়েছে।');
    } finally {
      setPublishingRx(false);
    }
  };

  // Add Internal Expert Note
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !expertNoteText.trim()) return;
    try {
      setSavingNote(true);
      const res = await diagnosisApi.addExpertNote(id, expertNoteText);
      if (res.success) {
        setExpertNoteText('');
        await fetchCase();
      }
    } catch (err: any) {
      setError(err?.message || 'নোট সংরক্ষণ করা যায়নি।');
    } finally {
      setSavingNote(false);
    }
  };

  // Request More Info
  const handleRequestInfo = async () => {
    if (!id || !infoRequestText.trim()) return;
    try {
      setRequestingInfo(true);
      const res = await diagnosisApi.requestMoreInfo(id, infoRequestText);
      if (res.success) {
        setIsRequestInfoOpen(false);
        setInfoRequestText('');
        setSuccessMsg('কৃষকের নিকট অতিরিক্ত তথ্য ও স্পষ্ট ছবির অনুরোধ পাঠানো হয়েছে।');
        await fetchCase();
      }
    } catch (err: any) {
      setError(err?.message || 'অনুরোধ পাঠানো যায়নি।');
    } finally {
      setRequestingInfo(false);
    }
  };

  // Resolve Case
  const handleResolveCase = async () => {
    if (!id) return;
    try {
      setResolving(true);
      const res = await diagnosisApi.resolveCase(id, resolutionSummary);
      if (res.success) {
        setIsResolveOpen(false);
        setSuccessMsg('কেসটি সফলভাবে সম্পন্ন ও বন্ধ করা হয়েছে।');
        await fetchCase();
      }
    } catch (err: any) {
      setError(err?.message || 'কেস সম্পন্ন করা যায়নি।');
    } finally {
      setResolving(false);
    }
  };

  // Reopen Case
  const handleReopenCase = async () => {
    if (!id) return;
    try {
      const res = await diagnosisApi.reopenCase(id, 'বিশেষজ্ঞ কর্তৃক কেসটি পুনরায় পর্যালোচনা করার জন্য উন্মুক্ত করা হলো।');
      if (res.success) {
        setSuccessMsg('কেসটি পুনরায় সফলভাবে সক্রিয় করা হয়েছে।');
        await fetchCase();
      }
    } catch (err: any) {
      setError(err?.message || 'কেস পুনরায় সক্রিয় করা যায়নি।');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-slate-600 dark:text-slate-400 text-sm">ওয়ার্কস্পেস লোড হচ্ছে...</p>
      </div>
    );
  }

  if (error && !caseData) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-2xl text-red-700">
        <p>{error}</p>
        <Link to="/dashboard/expert/diagnosis-requests" className="mt-3 inline-block text-xs font-bold underline">
          কিউতে ফিরে যান
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Lightbox Modal */}
      {activeZoomImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-xs"
          onClick={() => setActiveZoomImage(null)}
        >
          <button
            onClick={() => setActiveZoomImage(null)}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 text-white rounded-full"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={activeZoomImage}
            alt="Zoomed pathology inspection"
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg"
            crossOrigin="anonymous"
          />
        </div>
      )}

      {/* Top Breadcrumb */}
      <div>
        <Link
          to="/dashboard/expert/diagnosis-requests"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          সকল রোগ নির্ণয় অনুরোধে ফিরুন
        </Link>
      </div>

      {/* Case Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
              #{caseData?.case_number}
            </span>
            <span className="text-xs text-slate-500">
              দাখিল: {new Date(caseData?.created_at || '').toLocaleString('bn-BD')}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
              অবস্থা: {caseData?.status}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {caseData?.crop_name} {caseData?.crop_variety ? `(${caseData?.crop_variety})` : ''} - বিশেষজ্ঞ ডায়াগনস্টিক ওয়ার্কস্পেস
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            কৃষক: <span className="font-semibold text-slate-800 dark:text-slate-200">{caseData?.farmer_name || 'নিবন্ধিত কৃষক'}</span> ({caseData?.farmer_phone || 'ফোন উপলব্ধ নয়'}) • আক্রান্ত অঙ্গ: {caseData?.affected_part} • এলাকা: {[caseData?.upazila, caseData?.district].filter(Boolean).join(', ') || 'অজানা'}
          </p>
        </div>

        {/* Action Header Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {!caseData?.assigned_expert_id && (
            <button
              onClick={handleAccept}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              কেসটি গ্রহণ করুন
            </button>
          )}

          <button
            onClick={() => setIsRequestInfoOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-medium transition-colors"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            অতিরিক্ত তথ্য চান
          </button>

          {caseData?.status === 'resolved' ? (
            <button
              onClick={handleReopenCase}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              কেসটি পুনরায় সক্রিয় করুন (Reopen)
            </button>
          ) : (
            <button
              onClick={() => setIsResolveOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              কেসটি সম্পন্ন করুন
            </button>
          )}
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Image Review & AI Preliminary Analysis (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Original Images Gallery with Zoom */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between mb-3">
              <span className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-blue-600" />
                কৃষকের আপলোডকৃত মূল ছবি ({caseData?.images?.length || 0})
              </span>
              <span className="text-[11px] text-slate-400">ক্লিক করে জুম করুন</span>
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {caseData?.images?.map((img: any, idx: number) => {
                const imageId = img.id || (img.url ? img.url.split('/').pop() : '') || (img.image_url ? img.image_url.split('/').pop() : '');
                const streamUrl = imageId ? diagnosisApi.getImageStreamUrl(imageId) : (img.url || img.image_url || '');
                return (
                  <div
                    key={img.id || idx}
                    onClick={() => setActiveZoomImage(streamUrl)}
                    className="relative group rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 aspect-square bg-slate-100 dark:bg-slate-800 cursor-pointer"
                  >
                    <img
                      src={streamUrl}
                      alt={`Symptom ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      crossOrigin="anonymous"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs gap-1">
                      <ZoomIn className="w-4 h-4" />
                      <span>জুম</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Preliminary Analysis Card (Expert View Only) */}
          <div className="bg-linear-to-br from-indigo-50/60 to-purple-50/40 dark:from-indigo-950/30 dark:to-purple-950/20 rounded-2xl border border-indigo-200 dark:border-indigo-900/50 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-indigo-100 dark:border-indigo-900/50 pb-3">
              <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold text-sm">
                <Sparkles className="w-4 h-4" />
                <span>এআই প্রাথমিক প্যাথলজি রিপোর্ট</span>
              </div>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-sm bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300 font-bold">
                বিশেষজ্ঞ গোপনীয়
              </span>
            </div>

            {caseData?.aiAnalysis ? (
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-500 block mb-0.5">সম্ভাব্য প্রাথমিক নির্ণয়:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {caseData.aiAnalysis.primary_diagnosis}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold text-[11px]">
                      {Math.round(caseData.aiAnalysis.confidence_score * 100)}% আত্মবিশ্বাস
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-indigo-100 dark:border-indigo-900/40">
                  <div>
                    <span className="text-slate-500">রোগের ধরন:</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                      {caseData.aiAnalysis.causative_agent_type}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">তীব্রতার মাত্রা:</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                      {caseData.aiAnalysis.severity_level}
                    </p>
                  </div>
                </div>

                {caseData.aiAnalysis.identified_symptoms && (
                  <div>
                    <span className="text-slate-500 block mb-0.5">সনাক্তকৃত লক্ষণসমূহ:</span>
                    <p className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-indigo-100 dark:border-indigo-900/30 text-slate-700 dark:text-slate-300">
                      {caseData.aiAnalysis.identified_symptoms}
                    </p>
                  </div>
                )}

                {caseData.aiAnalysis.recommended_actions_ai && (
                  <div>
                    <span className="text-slate-500 block mb-0.5">এআই প্রস্তাবিত পদক্ষেপ:</span>
                    <p className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-indigo-100 dark:border-indigo-900/30 text-slate-700 dark:text-slate-300">
                      {caseData.aiAnalysis.recommended_actions_ai}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic p-3 text-center">
                এআই বিশ্লেষণ এখনো সম্পন্ন হয়নি বা ব্যর্থ হয়েছে। আপনি সরাসরি ছবি পর্যালোচনা করে প্রেসক্রিপশন দিতে পারেন।
              </div>
            )}
          </div>

          {/* Follow-up Images & Side-by-Side Comparison */}
          {caseData?.followups && caseData.followups.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                ফলো-আপ তুলনামূলক পর্যবেক্ষণ (Side-by-Side)
              </h2>

              {caseData.followups.map((f, i) => {
                const followUpText = f.observations || f.farmer_observations || f.farmerObservations;
                return (
                  <div key={f.id} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        ফলো-আপ #{i + 1} ({new Date(f.created_at).toLocaleDateString('bn-BD')})
                      </span>
                      <span className="font-semibold text-emerald-600">
                        অবস্থা: {f.symptom_progression === 'improved' ? 'উন্নতি (improved)' : f.symptom_progression}
                      </span>
                    </div>

                    {/* Farmer's written update with line breaks preserved under status and above photos */}
                    {followUpText && (
                      <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300">
                        <p className="whitespace-pre-line leading-relaxed text-xs">
                          {followUpText}
                        </p>
                      </div>
                    )}

                    {f.images && f.images.length > 0 && (
                      <div className="pt-2">
                        <p className="text-[11px] font-semibold text-slate-500 mb-1.5">
                          ফলো-আপ নতুন ছবি:
                        </p>
                        <div className="flex gap-2">
                          {f.images.map((img: any) => {
                            const imageId = img.id || (img.url ? img.url.split('/').pop() : '') || (img.image_url ? img.image_url.split('/').pop() : '');
                            const streamUrl = imageId ? diagnosisApi.getImageStreamUrl(imageId) : (img.url || img.image_url || '');
                            return (
                              <img
                                key={img.id}
                                src={streamUrl}
                                alt="Followup"
                                onClick={() => setActiveZoomImage(streamUrl)}
                                className="w-16 h-16 object-cover rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                                crossOrigin="anonymous"
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Expert Private Internal Notes */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              বিশেষজ্ঞ নিজস্ব ক্লিনিক্যাল নোট (গোপনীয়)
            </h2>

            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                rows={2}
                value={expertNoteText}
                onChange={e => setExpertNoteText(e.target.value)}
                placeholder="কেস সম্পর্কে আপনার ব্যক্তিগত মূল্যায়ন বা নোট লিখুন..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={savingNote || !expertNoteText.trim()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-white rounded-lg text-xs font-medium cursor-pointer"
              >
                {savingNote ? 'সংরক্ষণ হচ্ছে...' : 'নোট সংরক্ষণ'}
              </button>
            </form>

            {caseData?.expertNotes && caseData.expertNotes.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                {caseData.expertNotes.map(n => (
                  <div key={n.id} className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-xs">
                    <p className="text-slate-800 dark:text-slate-200">{n.note}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {new Date(n.created_at).toLocaleString('bn-BD')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Digital Prescription Builder & Editor (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handlePublishPrescription}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-xs"
          >
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  ডিজিটাল প্রেসক্রিপশন প্রণয়ন
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  নির্ণীত রোগ, সঠিক বালাইনাশকের মাত্রা ও সমন্বিত পরামর্শ প্রদান করুন।
                </p>
              </div>

              {caseData?.prescriptions && caseData.prescriptions.length > 0 && (
                <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-bold">
                  বর্তমান সংস্করণ: v{caseData.prescriptions[caseData.prescriptions.length - 1].version}
                </span>
              )}
            </div>

            {/* Confirmed Diagnosis & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  চূড়ান্ত নির্ণীত রোগ / সমস্যা <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={confirmedDiagnosis}
                  onChange={e => setConfirmedDiagnosis(e.target.value)}
                  required
                  placeholder="যেমন: ধানের ব্লাস্ট রোগ, আলুর নাবি ধসা..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  রোগের শ্রেণি (Disease Category) <span className="text-red-500">*</span>
                </label>
                <select
                  value={diseaseCategory}
                  onChange={e => setDiseaseCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="fungal">ছত্রাকজনিত (Fungal)</option>
                  <option value="bacterial">ব্যাকটেরিয়াজনিত (Bacterial)</option>
                  <option value="viral">ভাইরাসজনিত (Viral)</option>
                  <option value="pest">কীটপতঙ্গ / পোকা (Pest)</option>
                  <option value="nutritional">পুষ্টিহীনতা (Nutritional Deficiency)</option>
                  <option value="environmental">পরিবেশগত / আবহাওয়া (Environmental)</option>
                  <option value="other">অন্যান্য (Other)</option>
                </select>
              </div>
            </div>

            {/* Observed Evidence */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                পরিলক্ষিত লক্ষণ ও প্যাথলজিক্যাল প্রমাণ
              </label>
              <textarea
                rows={2}
                value={observedEvidence}
                onChange={e => setObservedEvidence(e.target.value)}
                placeholder="যেমন: পাতার উপরিভাগে চোখের আকৃতির দাগ, মধ্যভাগ ছাই রঙের এবং কিনারা বাদামি..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Dynamic Medications List (Rx) */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span className="font-serif italic font-black text-blue-600 text-base">Rx</span>
                  <span>বালাইনাশক ও ঔষধের তালিকা</span>
                </label>
                <button
                  type="button"
                  onClick={addMedicationRow}
                  className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  নতুন ঔষধ যোগ করুন
                </button>
              </div>

              {medications.map((med, index) => (
                <div
                  key={index}
                  className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span>ঔষধ #{index + 1}</span>
                    {medications.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMedicationRow(index)}
                        className="text-red-500 hover:text-red-700 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="বালাইনাশকের নাম (যেমন: ন্যাটোভো ৭৫ ডব্লিউজি)"
                      value={med.brandName}
                      onChange={e => updateMedication(index, 'brandName', e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="গ্রুপ / উপাদান (যেমন: টেবুকোনাজল + ট্রাইফ্লক্সিস্ট্রবিন)"
                      value={med.genericName || ''}
                      onChange={e => updateMedication(index, 'genericName', e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="মাত্রা (যেমন: ০.৬ গ্রাম / লিটার)"
                      value={med.dosage}
                      onChange={e => updateMedication(index, 'dosage', e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="বিরতি (যেমন: ৭ দিন পর পর)"
                      value={med.frequency}
                      onChange={e => updateMedication(index, 'frequency', e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="মেয়াদ (যেমন: মোট ২ বার)"
                      value={med.duration}
                      onChange={e => updateMedication(index, 'duration', e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="বিশেষ স্প্রে নির্দেশিকা (যেমন: বিকেলে পাতার দুই পিঠে ভিজিয়ে স্প্রে করুন)"
                    value={med.sprayInstructions || ''}
                    onChange={e => updateMedication(index, 'sprayInstructions', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              ))}
            </div>

            {/* Cultural & Chemical Management */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  কৃষিতাত্ত্বিক ও জৈব ব্যবস্থাপনা (IPM)
                </label>
                <textarea
                  rows={3}
                  value={culturalManagement}
                  onChange={e => setCulturalManagement(e.target.value)}
                  placeholder="জমির পানি শুকিয়ে দেওয়া, ইউরিয়া সারের অতিরিক্ত ব্যবহার বন্ধ রাখা, আক্রান্ত পাতা ছাঁটাই..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  রাসায়নিক দমন নির্দেশিকা
                </label>
                <textarea
                  rows={3}
                  value={chemicalManagement}
                  onChange={e => setChemicalManagement(e.target.value)}
                  placeholder="নির্দিষ্ট নিয়মে স্প্রে প্রয়োগের সতর্কতা ও পদ্ধতি..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Safety & PHI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  নিরাপত্তা ও সুরক্ষামূলক ব্যবস্থা
                </label>
                <input
                  type="text"
                  value={safetyPrecautions}
                  onChange={e => setSafetyPrecautions(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ফসল সংগ্রহের নিরাপদ সময়সীমা (PHI দিন)
                </label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={preHarvestIntervalDays}
                  onChange={e => setPreHarvestIntervalDays(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Follow-up date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                প্রস্তাবিত ফলো-আপ পর্যবেক্ষণের তারিখ
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={e => setFollowUpDate(e.target.value)}
                className="w-full sm:w-64 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Submit Action */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                * প্রেসক্রিপশন প্রকাশ করলে তা কৃষকের ড্যাশবোর্ডে তাৎক্ষণিক দৃশ্যমান হবে।
              </p>
              <button
                type="submit"
                disabled={publishingRx}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer"
              >
                {publishingRx ? 'প্রকাশ হচ্ছে...' : 'ডিজিটাল প্রেসক্রিপশন প্রকাশ করুন'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Request Info Modal */}
      {isRequestInfoOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              অতিরিক্ত তথ্য বা স্পষ্ট ছবির অনুরোধ
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              সঠিক রোগ নির্ণয়ের জন্য কৃষকের থেকে কোনো বাড়তি তথ্য বা স্পষ্ট কোণের ছবি প্রয়োজন হলে বিস্তারিত লিখুন।
            </p>
            <textarea
              rows={3}
              value={infoRequestText}
              onChange={e => setInfoRequestText(e.target.value)}
              placeholder="যেমন: অনুগ্রহ করে পাতার বিপরীত পিঠের ক্লোজ-আপ ছবি তুলে পাঠান..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsRequestInfoOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleRequestInfo}
                disabled={requestingInfo || !infoRequestText.trim()}
                className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
              >
                {requestingInfo ? 'পাঠানো হচ্ছে...' : 'অনুরোধ পাঠান'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resolve Case Modal */}
      {isResolveOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Check className="w-5 h-5 text-teal-600" />
              কেসটি সমাধানকৃত (Resolved) ঘোষণা করুন
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              ফসল রোগমুক্ত হয়েছে অথবা চূড়ান্ত পরামর্শ সম্পন্ন হয়েছে মর্মে কেসটি বন্ধ করুন।
            </p>
            <textarea
              rows={3}
              value={resolutionSummary}
              onChange={e => setResolutionSummary(e.target.value)}
              placeholder="সমাপ্তি সারাংশ (যেমন: ফলো-আপ অনুযায়ী ফসলের লক্ষণ সম্পূর্ণরূপে সেরে উঠেছে)..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsResolveOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleResolveCase}
                disabled={resolving}
                className="px-4 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
              >
                {resolving ? 'সম্পন্ন হচ্ছে...' : 'কেসটি বন্ধ করুন'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default ExpertDiagnosisWorkspacePage;
