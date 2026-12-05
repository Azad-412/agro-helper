import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText,
  Printer,
  ChevronLeft,
  Calendar,
  User,
  Sprout,
  ShieldAlert,
  AlertCircle,
  Clock,
  ArrowRight,
  Sparkles,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { diagnosisApi, DiagnosisCase, DiagnosisPrescription, PrescriptionMedication } from '../services/api';

export const FarmerDiagnosisPrescriptionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [caseData, setCaseData] = useState<DiagnosisCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<number>(1);

  const fetchCase = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await diagnosisApi.getCaseDetails(id);
      if (res.success && res.data) {
        setCaseData(res.data);
        if (res.data.prescriptions && res.data.prescriptions.length > 0) {
          const latest = res.data.prescriptions[res.data.prescriptions.length - 1];
          setSelectedVersion(latest.version);
        }
      } else {
        setError(res.message || 'প্রেসক্রিপশন পাওয়া যায়নি।');
      }
    } catch (err: any) {
      setError(err?.message || 'প্রেসক্রিপশন লোড করতে ব্যর্থ হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCase();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16">
        <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mb-3" />
        <p className="text-slate-600 dark:text-slate-400 text-sm">প্রেসক্রিপশন প্রস্তুত হচ্ছে...</p>
      </div>
    );
  }

  if (error || !caseData || !caseData.prescriptions || caseData.prescriptions.length === 0) {
    return (
      <div className="max-w-3xl mx-auto p-6 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl text-amber-800 dark:text-amber-300">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="w-5 h-5" />
          <span>প্রেসক্রিপশন এখনো প্রস্তুত হয়নি</span>
        </div>
        <p className="mt-2 text-sm">
          কৃষি বিশেষজ্ঞ এখনো এই কেসটির প্রেসক্রিপশন প্রকাশ করেননি। বিশেষজ্ঞ পর্যালোচনা সম্পন্ন হলে এখানে দেখতে পাবেন।
        </p>
        <Link
          to={`/dashboard/farmer/diagnosis/${id}/tracking`}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          <ChevronLeft className="w-4 h-4" />
          ট্র্যাকিং পেজে ফিরে যান
        </Link>
      </div>
    );
  }

  const currentPrescription: DiagnosisPrescription | undefined =
    caseData.prescriptions.find(p => p.version === selectedVersion) ||
    caseData.prescriptions[caseData.prescriptions.length - 1];

  let parsedMeds: PrescriptionMedication[] = [];
  if (currentPrescription?.medications) {
    if (typeof currentPrescription.medications === 'string') {
      try {
        parsedMeds = JSON.parse(currentPrescription.medications);
      } catch {
        parsedMeds = [];
      }
    } else {
      parsedMeds = currentPrescription.medications;
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16 print:p-0 print:space-y-4">
      {/* Non-print Top Controls */}
      <div className="flex items-center justify-between gap-4 print:hidden">
        <Link
          to={`/dashboard/farmer/diagnosis/${caseData.id}/tracking`}
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-emerald-600 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          ট্র্যাকিং টাইমলাইনে ফিরুন
        </Link>

        <div className="flex items-center gap-3">
          {/* Version Selector if multiple versions exist */}
          {caseData.prescriptions.length > 1 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">সংস্করণ:</span>
              <select
                value={selectedVersion}
                onChange={e => setSelectedVersion(Number(e.target.value))}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
              >
                {caseData.prescriptions.map(p => (
                  <option key={p.id} value={p.version}>
                    ভার্সন {p.version} ({new Date(p.created_at).toLocaleDateString('bn-BD')})
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-medium shadow-xs transition-colors"
          >
            <Printer className="w-4 h-4" />
            প্রেসক্রিপশন প্রিন্ট / PDF সংরক্ষণ
          </button>
        </div>
      </div>

      {/* Main Printable Prescription Card */}
      <div className="bg-white text-slate-900 border border-slate-300 rounded-2xl p-8 sm:p-10 shadow-sm print:shadow-none print:border-none print:p-2">
        {/* Prescription Header */}
        <div className="border-b-2 border-emerald-700 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-xl">
              AH
            </div>
            <div>
              <h1 className="text-2xl font-black text-emerald-800 tracking-tight">AgroHelper</h1>
              <p className="text-xs text-slate-600 font-medium">
                স্মার্ট ডিজিটাল কৃষি প্রেসক্রিপশন ও রোগবালাই ব্যবস্থাপনা
              </p>
            </div>
          </div>

          <div className="text-right text-xs text-slate-600 space-y-1">
            <p className="font-mono font-bold text-slate-900">
              কেস নং: #{caseData.case_number}
            </p>
            <p>
              প্রেসক্রিপশন সংস্করণ: <span className="font-bold text-emerald-700">v{currentPrescription?.version}</span>
            </p>
            <p>
              তারিখ: {new Date(currentPrescription?.created_at || '').toLocaleDateString('bn-BD')}
            </p>
          </div>
        </div>

        {/* Farmer and Expert Identity Band */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-slate-200 text-xs">
          {/* Farmer Details */}
          <div className="bg-slate-50 p-3.5 rounded-xl space-y-1">
            <p className="font-bold text-emerald-900 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              কৃষকের বিবরণ
            </p>
            <p className="font-semibold text-slate-800">{caseData.farmer_name || 'নিবন্ধিত কৃষক'}</p>
            <p className="text-slate-600">
              ফসল: <span className="font-bold">{caseData.crop_name}</span> {caseData.crop_variety ? `(${caseData.crop_variety})` : ''}
            </p>
            <p className="text-slate-600">আক্রান্ত অঙ্গ: {caseData.affected_part}</p>
            {(caseData.upazila || caseData.district) && (
              <p className="text-slate-600">অবস্থান: {[caseData.upazila, caseData.district].filter(Boolean).join(', ')}</p>
            )}
          </div>

          {/* Expert Details */}
          <div className="bg-emerald-50/60 p-3.5 rounded-xl space-y-1">
            <p className="font-bold text-emerald-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              প্রেসক্রিপশন প্রদানকারী বিশেষজ্ঞ
            </p>
            <p className="font-bold text-slate-900 text-sm">
              {currentPrescription?.expert_name || caseData.expert_name || 'অনুমোদিত কৃষি বিশেষজ্ঞ'}
            </p>
            <p className="text-slate-700 font-medium">
              {currentPrescription?.expert_specialty || caseData.expert_specialty || 'উদ্ভিদ রোগতত্ত্ব ও বালাই বিশেষজ্ঞ'}
            </p>
            <p className="text-emerald-800 font-semibold text-[11px]">
              AgroHelper Verified Agricultural Specialist
            </p>
          </div>
        </div>

        {/* Diagnosis & Findings */}
        <div className="py-6 border-b border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              নির্ণীত রোগ / সমস্যা:
            </span>
            <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-bold text-sm">
              {currentPrescription?.confirmed_diagnosis}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-xs">
              শ্রেণি: {currentPrescription?.disease_category}
            </span>
          </div>

          {currentPrescription?.observed_evidence && (
            <div className="mt-2 text-xs text-slate-700 bg-slate-50 p-3 rounded-lg">
              <span className="font-bold block text-slate-800 mb-0.5">লক্ষণ ও পরিলক্ষিত প্রমাণ:</span>
              <p className="whitespace-pre-wrap">{currentPrescription.observed_evidence}</p>
            </div>
          )}
        </div>

        {/* Prescribed Medications Table (Rx) */}
        <div className="py-6 border-b border-slate-200">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl font-serif font-black text-emerald-800 italic">Rx</span>
            <h2 className="text-base font-bold text-slate-900">ঔষধ ও বালাইনাশক নির্দেশিকা</h2>
          </div>

          {parsedMeds.length === 0 ? (
            <p className="text-xs text-slate-500 italic">কোনো রাসায়নিক ঔষধ উল্লেখ করা হয়নি (জৈব ব্যবস্থাপনা প্রযোজ্য)।</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">ক্রম</th>
                    <th className="py-2.5 px-3">ঔষধ / ব্র্যান্ডের নাম</th>
                    <th className="py-2.5 px-3">মাত্রা (Dosage)</th>
                    <th className="py-2.5 px-3">প্রয়োগের সময় ও বিরতি</th>
                    <th className="py-2.5 px-3">দিন সংখ্যা</th>
                    <th className="py-2.5 px-3">বিশেষ স্প্রে নির্দেশিকা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {parsedMeds.map((med, i) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 font-semibold text-slate-500">{i + 1}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {med.brandName}
                        {med.genericName && (
                          <span className="block text-[11px] font-normal text-slate-500">
                            ({med.genericName})
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-emerald-700">{med.dosage}</td>
                      <td className="py-2.5 px-3 text-slate-700">{med.frequency}</td>
                      <td className="py-2.5 px-3 text-slate-700">{med.duration}</td>
                      <td className="py-2.5 px-3 text-slate-600 text-[11px]">{med.sprayInstructions || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Cultural & Chemical Management */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-6 border-b border-slate-200 text-xs">
          {currentPrescription?.cultural_management && (
            <div className="p-4 bg-emerald-50/40 rounded-xl border border-emerald-100 space-y-1">
              <h3 className="font-bold text-emerald-900 flex items-center gap-1.5 text-xs">
                <Sprout className="w-4 h-4 text-emerald-700" />
                কৃষিতাত্ত্বিক ও জৈব ব্যবস্থাপনা
              </h3>
              <p className="text-slate-700 whitespace-pre-wrap">{currentPrescription.cultural_management}</p>
            </div>
          )}

          {currentPrescription?.chemical_management && (
            <div className="p-4 bg-blue-50/40 rounded-xl border border-blue-100 space-y-1">
              <h3 className="font-bold text-blue-900 flex items-center gap-1.5 text-xs">
                <ShieldAlert className="w-4 h-4 text-blue-700" />
                রাসায়নিক দমন পদ্ধতি
              </h3>
              <p className="text-slate-700 whitespace-pre-wrap">{currentPrescription.chemical_management}</p>
            </div>
          )}
        </div>

        {/* Safety & Pre-Harvest Interval (PHI) */}
        <div className="py-5 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <h3 className="font-bold text-amber-900 flex items-center gap-1.5 mb-1">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              নিরাপত্তা ও সুরক্ষামূলক সতর্কতা
            </h3>
            <p className="text-slate-700">
              {currentPrescription?.safety_precautions ||
                'স্প্রে করার সময় মাস্ক ও গ্লাভস পরিধান করুন। বাতাসের বিপরীত দিকে স্প্রে করবেন না। শিশুদের নাগালের বাইরে রাখুন।'}
            </p>
          </div>

          <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200/60">
            <p className="font-bold text-amber-900">
              ফসল তোলার নিরাপদ সময় (PHI):
            </p>
            <p className="text-slate-800 font-semibold text-sm mt-0.5">
              {currentPrescription?.pre_harvest_interval_days
                ? `স্প্রে করার পর কমপক্ষে ${currentPrescription.pre_harvest_interval_days} দিন ফসল তুলবেন না বা বিক্রি করবেন না।`
                : 'ঔষধের লেবেলের নির্দেশিকা মেনে চলুন।'}
            </p>
          </div>
        </div>

        {/* Footer & Follow-up recommendation */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="text-slate-500">
            {currentPrescription?.follow_up_recommended_date && (
              <p className="font-semibold text-emerald-800">
                প্রস্তাবিত ফলো-আপ পর্যবেক্ষণ তারিখ: {new Date(currentPrescription.follow_up_recommended_date).toLocaleDateString('bn-BD')}
              </p>
            )}
            <p className="text-[11px] text-slate-400 mt-1">
              * এটি একটি ডিজিটালভাবে যাচাইকৃত প্রেসক্রিপশন। সরকারি অনুমোদিত বালাইনাশক তালিকা অনুযায়ী প্রযোজ্য।
            </p>
          </div>

          <div className="text-right">
            <div className="w-40 border-b border-slate-400 pb-1 mb-1 font-serif text-slate-800 font-bold ml-auto text-center">
              {currentPrescription?.expert_name || 'কৃষি বিশেষজ্ঞ'}
            </div>
            <p className="text-[10px] text-slate-500 text-center">ডিজিটাল স্বাক্ষর ও অনুমোদন</p>
          </div>
        </div>
      </div>

      {/* Follow-up CTA Button */}
      <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
        <div>
          <h4 className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
            ঔষধ প্রয়োগ পরবর্তী ফলাফল পর্যবেক্ষণ করছেন?
          </h4>
          <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-0.5">
            ঔষধ প্রয়োগের কয়েকদিন পর ফসলের অবস্থার পরিবর্তন (উন্নতি বা অবনতি) হলে ছবি তুলে ফলো-আপ জমা দিন।
          </p>
        </div>
        <Link
          to={`/dashboard/farmer/diagnosis/${caseData.id}/follow-up`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs shadow-md shadow-emerald-600/20 shrink-0"
        >
          ফলো-আপ অগ্রগতি জমা দিন
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
export default FarmerDiagnosisPrescriptionPage;
