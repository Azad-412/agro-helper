import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Calendar,
  ChevronRight,
  Eye,
  RefreshCw,
  Search,
  Filter
} from 'lucide-react';
import { diagnosisApi, DiagnosisCase } from '../services/api';

export const FarmerDiagnosisPage: React.FC = () => {
  const [cases, setCases] = useState<DiagnosisCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchCases = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await diagnosisApi.getFarmerCases();
      if (res.success && Array.isArray(res.data)) {
        setCases(res.data);
      }
    } catch (err: any) {
      setError(err?.message || 'রোগ নির্ণয়ের কেস তালিকা লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_ai':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
            <Clock className="w-3.5 h-3.5 animate-spin" />
            এআই বিশ্লেষণ চলছে
          </span>
        );
      case 'pending_expert':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
            <Clock className="w-3.5 h-3.5" />
            বিশেষজ্ঞের অপেক্ষায়
          </span>
        );
      case 'in_review':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            বিশেষজ্ঞ পর্যালোচনায়
          </span>
        );
      case 'prescribed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            প্রেসক্রিপশন প্রস্তুত
          </span>
        );
      case 'followup_pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">
            <Clock className="w-3.5 h-3.5" />
            ফলো-আপ প্রক্রিয়াধীন
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            সম্পন্ন / সুস্থ ফসল
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
            {status}
          </span>
        );
    }
  };

  const filteredCases = cases.filter(c => {
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesSearch =
      c.crop_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.case_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.crop_variety && c.crop_variety.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-emerald-100 dark:border-slate-800 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-medium mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            কৃত্রিম বুদ্ধিমত্তা ও বিশেষজ্ঞ যাচাইকৃত
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            ফসলের রোগ নির্ণয় ও প্রেসক্রিপশন
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            আপনার আক্রান্ত ফসলের ছবি আপলোড করে এআই বিশ্লেষণ ও অনুমোদিত কৃষি বিশেষজ্ঞের ডিজিটাল প্রেসক্রিপশন গ্রহণ করুন।
          </p>
        </div>
        <Link
          to="/dashboard/farmer/diagnosis/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-md shadow-emerald-600/20 transition-all text-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          নতুন রোগ নির্ণয় আবেদন
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="ফসলের নাম বা কেস নম্বর দিয়ে খুঁজুন..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">সকল অবস্থা</option>
            <option value="pending_ai">এআই বিশ্লেষণাধীন</option>
            <option value="pending_expert">বিশেষজ্ঞের অপেক্ষায়</option>
            <option value="in_review">পর্যালোচনাধীন</option>
            <option value="prescribed">প্রেসক্রিপশন প্রস্তুত</option>
            <option value="resolved">সম্পন্ন</option>
          </select>
        </div>
      </div>

      {/* Case List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mb-3" />
          <p className="text-slate-600 dark:text-slate-400 text-sm">কেস তালিকা লোড হচ্ছে...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-2xl text-red-700 dark:text-red-400 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">ত্রুটি</p>
            <p className="mt-1">{error}</p>
            <button
              onClick={fetchCases}
              className="mt-3 px-3 py-1 bg-red-600 text-white rounded-lg text-xs hover:bg-red-700"
            >
              পুনরায় চেষ্টা করুন
            </button>
          </div>
        </div>
      ) : filteredCases.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center mx-auto mb-4 text-emerald-600">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">কোনো রোগ নির্ণয় আবেদন পাওয়া যায়নি</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1 mb-6">
            আপনার ফসলে কোনো রোগ বা অস্বাভাবিক লক্ষণ দেখা দিলে এখনই ছবি তুলে রোগ নির্ণয়ের আবেদন করুন।
          </p>
          <Link
            to="/dashboard/farmer/diagnosis/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            প্রথম আবেদন জমা দিন
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCases.map(item => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Thumbnail / Image Banner */}
                <div className="relative h-44 bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center">
                  {item.thumbnail_url ? (
                    <img
                      src={diagnosisApi.getImageStreamUrl(item.thumbnail_url.split('/').pop() || '')}
                      alt={item.crop_name}
                      className="w-full h-full object-cover"
                      crossOrigin="anonymous"
                    />
                  ) : (
                    <div className="text-slate-400 flex flex-col items-center">
                      <Sparkles className="w-8 h-8 mb-1 opacity-50" />
                      <span className="text-xs">ছবি উপলভ্য নয়</span>
                    </div>
                  )}
                  <div className="absolute top-3 left-3">{getStatusBadge(item.status)}</div>
                  <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-xs text-white text-xs px-2.5 py-1 rounded-md font-mono">
                    #{item.case_number}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white">
                        {item.crop_name} {item.crop_variety ? `(${item.crop_variety})` : ''}
                      </h3>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium mt-0.5">
                        আক্রান্ত অংশ: {item.affected_part}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2">
                    {item.symptoms_description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      আবেদনের তারিখ: {new Date(item.created_at).toLocaleDateString('bn-BD')}
                    </div>
                    {item.expert_name && (
                      <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        দায়িত্বপ্রাপ্ত: {item.expert_name}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <Link
                  to={`/dashboard/farmer/diagnosis/${item.id}/tracking`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 text-xs font-medium transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  ট্র্যাকিং ও টাইমলাইন
                </Link>

                {item.status === 'prescribed' || item.status === 'resolved' ? (
                  <Link
                    to={`/dashboard/farmer/diagnosis/${item.id}/prescription`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors shadow-xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    প্রেসক্রিপশন
                  </Link>
                ) : (
                  <span className="flex-1 text-center text-[11px] text-slate-400 py-1.5">
                    প্রেসক্রিপশন অপেক্ষমাণ
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default FarmerDiagnosisPage;
