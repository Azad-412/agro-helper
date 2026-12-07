import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Inbox,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Calendar,
  ChevronRight,
  RefreshCw,
  Search,
  Filter,
  Activity,
  Layers
} from 'lucide-react';
import { diagnosisApi, DiagnosisCase } from '../services/api';

export const ExpertDiagnosisRequestsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'available';
  const navigate = useNavigate();

  const [availableCases, setAvailableCases] = useState<DiagnosisCase[]>([]);
  const [assignedCases, setAssignedCases] = useState<DiagnosisCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchQueues = async () => {
    try {
      setLoading(true);
      setError(null);
      const [availRes, assignedRes] = await Promise.all([
        diagnosisApi.getAvailableCasesForExpert(),
        diagnosisApi.getAssignedCasesForExpert()
      ]);

      if (availRes.success && Array.isArray(availRes.data)) {
        setAvailableCases(availRes.data);
      }
      if (assignedRes.success && Array.isArray(assignedRes.data)) {
        setAssignedCases(assignedRes.data);
      }
    } catch (err: any) {
      setError(err?.message || 'কেস কিউ লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueues();
  }, []);

  const handleAcceptCase = async (caseId: string) => {
    try {
      setAcceptingId(caseId);
      setError(null);
      const res = await diagnosisApi.acceptCase(caseId);
      if (res.success) {
        // Navigate directly to the expert workspace
        navigate(`/dashboard/expert/diagnosis-requests/${caseId}`);
      } else {
        setError(res.message || 'কেসটি গ্রহণ করা যায়নি।');
        await fetchQueues();
      }
    } catch (err: any) {
      if (err.status === 409) {
        setError('অন্য একজন বিশেষজ্ঞ ইতিমধ্যেই এই কেসটি গ্রহণ করেছেন। কিউ রিফ্রেশ করা হচ্ছে।');
      } else {
        setError(err.message || 'কেসটি গ্রহণ করা যায়নি।');
      }
      await fetchQueues();
    } finally {
      setAcceptingId(null);
    }
  };

  const casesToDisplay = currentTab === 'available' ? availableCases : assignedCases;

  const filteredCases = casesToDisplay.filter(c => {
    const term = searchTerm.toLowerCase();
    return (
      c.crop_name.toLowerCase().includes(term) ||
      c.case_number.toLowerCase().includes(term) ||
      (c.farmer_name && c.farmer_name.toLowerCase().includes(term)) ||
      (c.district && c.district.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-blue-100 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            এআই প্রি-স্ক্রিনড রোগ নির্ণয় কিউ
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            রোগ নির্ণয় ও প্রেসক্রিপশন অনুরোধ কিউ
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            কৃষকদের দাখিলকৃত আক্রান্ত ফসলের ছবি ও এআই প্রাথমিক বিশ্লেষণ পর্যালোচনা করে প্রেসক্রিপশন প্রদান করুন।
          </p>
        </div>

        <button
          onClick={fetchQueues}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 text-xs font-medium self-start sm:self-auto transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          রিফ্রেশ কিউ
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setSearchParams({ tab: 'available' })}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            currentTab === 'available'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>অপেক্ষমাণ কেস কিউ</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300">
            {availableCases.length}
          </span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'assigned' })}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            currentTab === 'assigned'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>আমার গৃহীত ও চলমান কেস</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300">
            {assignedCases.length}
          </span>
        </button>
      </div>

      {/* Error alert */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="ফসল, কেস নং, কৃষক বা জেলা দিয়ে খুঁজুন..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Cases Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mb-3" />
          <p className="text-slate-600 dark:text-slate-400 text-sm">কেস কিউ লোড হচ্ছে...</p>
        </div>
      ) : filteredCases.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
          <Inbox className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 dark:text-white">
            {currentTab === 'available' ? 'কোনো অপেক্ষমাণ কেস নেই' : 'আপনার গৃহীত কোনো চলমান কেস নেই'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
            {currentTab === 'available'
              ? 'কৃষক নতুন কেস দাখিল করলে এবং এআই প্রাথমিক যাচাই সম্পন্ন হলে এই কিউতে দৃশ্যমান হবে।'
              : 'অপেক্ষমাণ কেস কিউ থেকে নতুন কেস গ্রহণ করুন।'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCases.map(item => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Image Banner */}
                <div className="relative h-44 bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center">
                  {item.thumbnail_url ? (
                    <img
                      src={diagnosisApi.getImageStreamUrl(item.thumbnail_url.split('/').pop() || '')}
                      alt={item.crop_name}
                      className="w-full h-full object-cover"
                      crossOrigin="anonymous"
                    />
                  ) : (
                    <Sparkles className="w-8 h-8 text-slate-400 opacity-50" />
                  )}
                  <span className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-xs px-2.5 py-1 rounded-md font-mono">
                    #{item.case_number}
                  </span>
                  <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800">
                    {item.status === 'pending_expert' ? 'অপেক্ষমাণ' : item.status === 'in_review' ? 'পর্যালোচনাধীন' : item.status}
                  </span>
                </div>

                {/* Details */}
                <div className="p-5">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {item.crop_name} {item.crop_variety ? `(${item.crop_variety})` : ''}
                  </h3>
                  <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-0.5">
                    আক্রান্ত অঙ্গ: {item.affected_part}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2">
                    {item.symptoms_description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 space-y-1">
                    <p>কৃষক: <span className="font-semibold text-slate-700 dark:text-slate-300">{item.farmer_name || 'নিবন্ধিত কৃষক'}</span></p>
                    {(item.upazila || item.district) && (
                      <p>অবস্থান: {[item.upazila, item.district].filter(Boolean).join(', ')}</p>
                    )}
                    <p className="text-[11px] text-slate-400">দাখিলের তারিখ: {new Date(item.created_at).toLocaleDateString('bn-BD')}</p>
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800">
                {currentTab === 'available' ? (
                  <button
                    onClick={() => handleAcceptCase(item.id)}
                    disabled={acceptingId === item.id}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                  >
                    {acceptingId === item.id ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>গ্রহণ করা হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>কেসটি গ্রহণ করুন (Accept)</span>
                      </>
                    )}
                  </button>
                ) : (
                  <Link
                    to={`/dashboard/expert/diagnosis-requests/${item.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold transition-colors shadow-xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>ওয়ার্কস্পেস ও প্রেসক্রিপশন খুলুন</span>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default ExpertDiagnosisRequestsPage;
