import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  UploadCloud,
  X,
  ChevronLeft,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  RefreshCw,
  Clock,
  ArrowRight
} from 'lucide-react';
import { diagnosisApi, DiagnosisCase } from '../services/api';

export const FarmerDiagnosisFollowupPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [caseData, setCaseData] = useState<DiagnosisCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [symptomProgression, setSymptomProgression] = useState<'improved' | 'unchanged' | 'worsened'>('improved');
  const [farmerObservations, setFarmerObservations] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchCase = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await diagnosisApi.getCaseDetails(id);
      if (res.success && res.data) {
        setCaseData(res.data);
      } else {
        setError(res.message || 'কেস তথ্য পাওয়া যায়নি।');
      }
    } catch (err: any) {
      setError(err?.message || 'কেস লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCase();
  }, [id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    if (selectedFiles.length + files.length > 5) {
      setError('সর্বোচ্চ ৫টি ফলো-আপ ছবি আপলোড করা যাবে।');
      return;
    }

    const validExtensions = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const newFiles: File[] = [];
    const newPreviews: string[] = [];

    for (const f of files) {
      if (!validExtensions.includes(f.type)) {
        setError(`"${f.name}" ফাইল ফরম্যাট সমর্থিত নয়।`);
        return;
      }
      if (f.size > 10 * 1024 * 1024) {
        setError(`"${f.name}" ১০ মেগাবাইটের বেশি।`);
        return;
      }
      newFiles.push(f);
      newPreviews.push(URL.createObjectURL(f));
    }

    setSelectedFiles(prev => [...prev, ...newFiles]);
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setError(null);
    setSuccessMsg(null);

    if (!farmerObservations.trim()) {
      setError('অনুগ্রহ করে ঔষধ প্রয়োগ পরবর্তী পর্যবেক্ষণ বা লক্ষণ পরিবর্তনের বিবরণ দিন।');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('symptomProgression', symptomProgression);
      formData.append('farmerObservations', farmerObservations);

      for (const file of selectedFiles) {
        formData.append('images', file);
      }

      const res = await diagnosisApi.submitFollowup(id, formData);
      if (res.success) {
        setSuccessMsg('ফলো-আপ আপডেট সফলভাবে জমা হয়েছে। বিশেষজ্ঞ পর্যালোচনার পর প্রয়োজনে প্রেসক্রিপশন হালনাগাদ করবেন।');
        setFarmerObservations('');
        setSelectedFiles([]);
        setPreviews([]);
        await fetchCase();
      } else {
        setError(res.message || 'ফলো-আপ জমা দিতে সমস্যা হয়েছে।');
      }
    } catch (err: any) {
      setError(err?.message || 'ফলো-আপ জমা দিতে সমস্যা হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16">
        <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mb-3" />
        <p className="text-slate-600 dark:text-slate-400 text-sm">লোড হচ্ছে...</p>
      </div>
    );
  }

  if (error && !caseData) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-2xl text-red-700">
        <p>{error}</p>
        <Link to="/dashboard/farmer/diagnosis" className="mt-3 inline-block text-xs font-bold underline">
          ফিরে যান
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div>
        <Link
          to={`/dashboard/farmer/diagnosis/${id}/tracking`}
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-emerald-600 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          কেস ট্র্যাকিং পেজে ফিরুন
        </Link>
      </div>

      {/* Case Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-emerald-100 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-mono text-xs px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
            #{caseData?.case_number}
          </span>
          <span className="text-xs text-slate-500 font-medium">
            {caseData?.crop_name} {caseData?.crop_variety ? `(${caseData?.crop_variety})` : ''}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          চিকিৎসা পরবর্তী অগ্রগতি ও ফলো-আপ পর্যবেক্ষণ
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          প্রেসক্রিপশন অনুযায়ী ঔষধ বা বালাইনাশক ব্যবহারের পর ফসলের লক্ষণ কতটা পরিবর্তিত হয়েছে তা জানান। বিশেষজ্ঞ প্রয়োজনে নতুন নির্দেশনা বা প্রেসক্রিপশন সংস্করণ প্রদান করবেন।
        </p>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Follow-up Submission Form */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-xs">
        {/* Symptom Progression */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            বর্তমান ফসলের অবস্থা কেমন? <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label
              className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                symptomProgression === 'improved'
                  ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <input
                type="radio"
                name="progression"
                value="improved"
                checked={symptomProgression === 'improved'}
                onChange={() => setSymptomProgression('improved')}
                className="text-emerald-600 focus:ring-emerald-500"
              />
              <div>
                <span className="text-sm block">উন্নতি হয়েছে (Improved)</span>
                <span className="text-[11px] text-slate-500 font-normal">দাগ শুকাচ্ছে বা কমে গেছে</span>
              </div>
            </label>

            <label
              className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                symptomProgression === 'unchanged'
                  ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-semibold'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <input
                type="radio"
                name="progression"
                value="unchanged"
                checked={symptomProgression === 'unchanged'}
                onChange={() => setSymptomProgression('unchanged')}
                className="text-amber-600 focus:ring-amber-500"
              />
              <div>
                <span className="text-sm block">একই রকম (Unchanged)</span>
                <span className="text-[11px] text-slate-500 font-normal">কোনো পরিবর্তন দেখা যায়নি</span>
              </div>
            </label>

            <label
              className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                symptomProgression === 'worsened'
                  ? 'border-red-500 bg-red-50/60 dark:bg-red-950/40 text-red-900 dark:text-red-200 font-semibold'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <input
                type="radio"
                name="progression"
                value="worsened"
                checked={symptomProgression === 'worsened'}
                onChange={() => setSymptomProgression('worsened')}
                className="text-red-600 focus:ring-red-500"
              />
              <div>
                <span className="text-sm block">অবনতি হয়েছে (Worsened)</span>
                <span className="text-[11px] text-slate-500 font-normal">সমস্যা আরো বেড়েছে বা ছড়িয়েছে</span>
              </div>
            </label>
          </div>
        </div>

        {/* Observations description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            আপনার পর্যবেক্ষণ ও বিস্তারিত মতামত <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={4}
            value={farmerObservations}
            onChange={e => setFarmerObservations(e.target.value)}
            required
            placeholder="ঔষধ প্রয়োগের কতদিন পর কেমন ফলাফল লক্ষ্য করেছেন? নতুন পাতা বের হচ্ছে কিনা বা রোগ কমেছে কিনা বিস্তারিত লিখুন..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Follow-up Photos */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-emerald-600" />
              বর্তমান ফসলের নতুন ছবি আপলোড করুন (ঐচ্ছিক কিন্তু সুপারিশকৃত)
            </label>
            <span className="text-xs text-slate-500">{selectedFiles.length} / ৫ টি</span>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 rounded-xl p-5 text-center cursor-pointer transition-colors"
          >
            <UploadCloud className="w-6 h-6 text-slate-400 mx-auto mb-1" />
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              বর্তমান অবস্থার নতুন ছবি যুক্ত করতে ক্লিক করুন
            </p>
          </div>

          {previews.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-3">
              {previews.map((preview, index) => (
                <div
                  key={index}
                  className="relative group rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 aspect-square bg-slate-100 dark:bg-slate-800"
                >
                  <img src={preview} alt={`Follow-up ${index + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-90"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
        >
          {submitting ? 'জমা হচ্ছে...' : 'ফলো-আপ পর্যবেক্ষণ জমা দিন'}
        </button>
      </form>

      {/* Existing Follow-ups History */}
      {caseData?.followups && caseData.followups.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-600" />
            পূর্ববর্তী ফলো-আপ ইতিহাস ({caseData.followups.length})
          </h2>

          <div className="space-y-4">
            {caseData.followups.map((f, i) => (
              <div
                key={f.id}
                className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ফলো-আপ #{i + 1} • {new Date(f.created_at).toLocaleDateString('bn-BD')}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md font-semibold ${
                    f.symptom_progression === 'improved'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : f.symptom_progression === 'unchanged'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                  }`}>
                    {f.symptom_progression === 'improved' ? 'উন্নতি হয়েছে' : f.symptom_progression === 'unchanged' ? 'অপরিবর্তিত' : 'অবনতি হয়েছে'}
                  </span>
                </div>

                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {f.observations || f.farmer_observations || f.farmerObservations}
                </p>

                {f.images && f.images.length > 0 && (
                  <div className="flex gap-2 pt-2">
                    {f.images.map((img: any) => {
                      const imageId = img.id || (img.url ? img.url.split('/').pop() : '') || (img.image_url ? img.image_url.split('/').pop() : '');
                      const streamUrl = imageId ? diagnosisApi.getImageStreamUrl(imageId) : (img.url || img.image_url || '');
                      return (
                        <img
                          key={img.id}
                          src={streamUrl}
                          alt="Follow-up progress"
                          className="w-16 h-16 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                          crossOrigin="anonymous"
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default FarmerDiagnosisFollowupPage;
