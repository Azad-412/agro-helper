import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Sparkles,
  ChevronLeft,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Calendar,
  Image as ImageIcon,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Activity
} from 'lucide-react';
import { diagnosisApi, DiagnosisCase } from '../services/api';

export const FarmerDiagnosisTrackingPage: React.FC = () => {
  const params = useParams<{ id?: string; caseId?: string }>();
  const id = params.id || params.caseId;
  const [caseData, setCaseData] = useState<DiagnosisCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCase = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await diagnosisApi.getCaseDetails(id);
      if (res.success && res.data) {
        setCaseData(res.data);
      } else {
        setError(res.message || 'কেসের তথ্য পাওয়া যায়নি।');
      }
    } catch (err: any) {
      setError(err?.message || 'কেসের তথ্য লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCase();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16">
        <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mb-3" />
        <p className="text-slate-600 dark:text-slate-400 text-sm">কেস ট্র্যাকিং ও টাইমলাইন লোড হচ্ছে...</p>
      </div>
    );
  }

  if (error || !caseData) {
    return (
      <div className="max-w-3xl mx-auto p-6 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-2xl text-red-700 dark:text-red-400">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="w-5 h-5" />
          <span>ত্রুটি</span>
        </div>
        <p className="mt-2 text-sm">{error || 'কেসটি পাওয়া যায়নি।'}</p>
        <Link
          to="/dashboard/farmer/diagnosis"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          <ChevronLeft className="w-4 h-4" />
          তালিকায় ফিরে যান
        </Link>
      </div>
    );
  }

  const latestPrescription =
    caseData.prescriptions && caseData.prescriptions.length > 0
      ? caseData.prescriptions[caseData.prescriptions.length - 1]
      : null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Navigation breadcrumb */}
      <div>
        <Link
          to="/dashboard/farmer/diagnosis"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-emerald-600 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          সকল রোগ নির্ণয় আবেদনে ফিরুন
        </Link>
      </div>

      {/* Case Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-emerald-100 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
              #{caseData.case_number || (caseData.id ? 'CASE-' + caseData.id.slice(0, 8).toUpperCase() : '---')}
            </span>
            <span className="text-xs text-slate-500">
              {caseData.created_at ? new Date(caseData.created_at).toLocaleString('bn-BD') : ''}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {caseData.crop_name} {caseData.crop_variety ? `(${caseData.crop_variety})` : ''}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            আক্রান্ত অংশ: <span className="font-medium text-slate-800 dark:text-slate-200">{caseData.affected_part}</span>
            {caseData.affected_area && ` • ব্যাপ্তি: ${caseData.affected_area}`}
          </p>
        </div>

        {/* Prescription Call to action if ready */}
        {latestPrescription && (
          <Link
            to={`/dashboard/farmer/diagnosis/${caseData.id}/prescription`}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md shadow-emerald-600/20 transition-all shrink-0"
          >
            <FileText className="w-4 h-4" />
            প্রেসক্রিপশন দেখুন (ভার্সন {latestPrescription.version})
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Grid: Status Stepper / Timeline + Case Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Timeline & Progress */}
        <div className="lg:col-span-2 space-y-6">
          {/* Diagnostic Lifecycle Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-emerald-600" />
              রোগ নির্ণয় ট্র্যাকিং ও অগ্রগতি
            </h2>

            {/* Stepper overview */}
            <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700">
              {/* Step 1: Submission */}
              <div className="relative">
                <div className="absolute -left-6 top-0 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  আবেদন ও ছবি দাখিল সম্পন্ন
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {new Date(caseData.created_at).toLocaleString('bn-BD')}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  ফসলের প্রাথমিক তথ্য ও {caseData.images?.length || 0}টি ছবি সিস্টেমে আপলোড হয়েছে।
                </p>
              </div>

              {/* Step 2: AI Preliminary Screen */}
              <div className="relative">
                <div className={`absolute -left-6 top-0 w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                  caseData.ai_status === 'completed'
                    ? 'bg-emerald-600 text-white'
                    : caseData.ai_status === 'pending'
                    ? 'bg-amber-500 text-white animate-pulse'
                    : 'bg-slate-300 text-slate-600'
                }`}>
                  {caseData.ai_status === 'completed' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  এআই প্রাথমিক লক্ষণ বিশ্লেষণ
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {caseData.ai_status === 'completed'
                    ? 'এআই প্রাথমিক স্ক্যান সম্পন্ন হয়েছে এবং বিশেষজ্ঞ পর্যালোচনার জন্য প্রস্তুত।'
                    : caseData.ai_status === 'pending'
                    ? 'এআই মডেল ছবি ও লক্ষণ বিশ্লেষণ করছে...'
                    : 'প্রাথমিক এআই প্রক্রিয়াকরণ'}
                </p>
                <div className="mt-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>সুরক্ষা নিয়ম:</strong> ভুল বা অপরীক্ষিত ঔষধ প্রয়োগের ঝুঁকি এড়াতে এআই প্রাথমিক ফলাফল সরাসরি প্রদর্শন করা হয় না। শুধুমাত্র অনুমোদিত কৃষি বিশেষজ্ঞ এটি যাচাই করে চূড়ান্ত প্রেসক্রিপশন প্রদান করেন।
                  </span>
                </div>
              </div>

              {/* Step 3: Expert Review */}
              <div className="relative">
                <div className={`absolute -left-6 top-0 w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                  caseData.assigned_expert_id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-300 text-slate-600'
                }`}>
                  {caseData.assigned_expert_id ? (
                    <User className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  কৃষি বিশেষজ্ঞ পর্যালোচনা
                </h3>
                {caseData.assigned_expert_id ? (
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    <p className="font-semibold text-blue-700 dark:text-blue-400">
                      দায়িত্বপ্রাপ্ত বিশেষজ্ঞ: {caseData.expert_name || 'নিবন্ধিত কৃষিবিদ'}
                    </p>
                    <p className="mt-0.5">
                      বিশেষজ্ঞ আপনার পাঠানো ছবি, লক্ষণ ও এআই রিপোর্ট যাচাই করে ডিজিটাল প্রেসক্রিপশন প্রস্তুত করছেন।
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 mt-0.5">
                    উপযুক্ত বিশেষজ্ঞের কেসটি গ্রহণের অপেক্ষায় রয়েছে।
                  </p>
                )}
              </div>

              {/* Step 4: Digital Prescription */}
              <div className="relative">
                <div className={`absolute -left-6 top-0 w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                  latestPrescription ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-600'
                }`}>
                  <FileText className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  ডিজিটাল প্রেসক্রিপশন প্রদান
                </h3>
                {latestPrescription ? (
                  <div className="mt-2 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                    <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      নির্ণীত রোগ: {latestPrescription.confirmed_diagnosis}
                    </p>
                    <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                      ঔষধ ও সমন্বিত বালাই দমন নির্দেশনাসহ ডিজিটাল প্রেসক্রিপশন প্রস্তুত রয়েছে।
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Link
                        to={`/dashboard/farmer/diagnosis/${caseData.id}/prescription`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        প্রেসক্রিপশন দেখুন
                      </Link>
                      <Link
                        to={`/dashboard/farmer/diagnosis/${caseData.id}/follow-up`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 rounded-lg text-xs font-semibold"
                      >
                        ফলো-আপ আপডেট দিন
                      </Link>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 mt-0.5">
                    বিশেষজ্ঞ কর্তৃক প্রেসক্রিপশন প্রস্তুত হলে এখানে পাওয়া যাবে।
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Event History Audit Timeline */}
          {caseData.events && caseData.events.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
                কার্যক্রম বিবরণী (অডিট হিস্ট্রি)
              </h3>
              <div className="space-y-3">
                {caseData.events.map((ev: any) => (
                  <div
                    key={ev.id}
                    className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {ev.event_title_bn || ev.title || 'কার্যক্রম সম্পন্ন'}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {ev.event_description_bn || ev.description || ''}
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {ev.created_at ? new Date(ev.created_at).toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Case Summary & Uploaded Images */}
        <div className="space-y-6">
          {/* Uploaded Images Gallery */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <ImageIcon className="w-5 h-5 text-emerald-600" />
              সংযুক্ত ছবি ({caseData.images?.length || 0})
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {caseData.images && caseData.images.length > 0 ? (
                caseData.images.map((img: any, idx: number) => {
                  const imageId = img.id || (img.url ? img.url.split('/').pop() : '') || (img.image_url ? img.image_url.split('/').pop() : '');
                  const streamUrl = imageId ? diagnosisApi.getImageStreamUrl(imageId) : (img.url || img.image_url || '');
                  return (
                    <a
                      key={img.id || idx}
                      href={streamUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 aspect-square bg-slate-100 dark:bg-slate-800 block"
                    >
                      <img
                        src={streamUrl}
                        alt={`Crop ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        crossOrigin="anonymous"
                        onError={(e: any) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <span className="absolute bottom-1.5 left-1.5 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
                        ছবি #{idx + 1}
                      </span>
                    </a>
                  );
                })
              ) : (
                <div className="col-span-2 p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                  কোনো ছবি সংযুক্ত নেই
                </div>
              )}
            </div>
          </div>

          {/* Submitted Case Metadata */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              আবেদনের বিবরণ
            </h3>

            <div>
              <span className="text-slate-500 block">লক্ষণ বা সমস্যা:</span>
              <p className="font-medium text-slate-800 dark:text-slate-200 mt-1 whitespace-pre-wrap">
                {caseData.symptoms_description}
              </p>
            </div>

            {caseData.previous_treatment && (
              <div>
                <span className="text-slate-500 block">পূর্ববর্তী চিকিৎসা:</span>
                <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                  {caseData.previous_treatment}
                </p>
              </div>
            )}

            {(caseData.division || caseData.district || caseData.upazila) && (
              <div>
                <span className="text-slate-500 block">অবস্থান:</span>
                <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                  {[caseData.upazila, caseData.district, caseData.division].filter(Boolean).join(', ')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default FarmerDiagnosisTrackingPage;
