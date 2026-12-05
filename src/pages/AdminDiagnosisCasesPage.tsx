import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Search,
  Filter,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  User,
  Eye,
  UserCheck,
  ShieldAlert,
  ArrowRight,
  Layers,
  ChevronRight,
  X
} from 'lucide-react';
import { diagnosisApi, DiagnosisCase, usersApi } from '../services/api';

export const AdminDiagnosisCasesPage: React.FC = () => {
  const [cases, setCases] = useState<DiagnosisCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Reassignment Modal State
  const [selectedCaseForReassign, setSelectedCaseForReassign] = useState<DiagnosisCase | null>(null);
  const [verifiedExperts, setVerifiedExperts] = useState<any[]>([]);
  const [newExpertId, setNewExpertId] = useState('');
  const [reassignReason, setReassignReason] = useState('');
  const [reassigning, setReassigning] = useState(false);
  const [reassignSuccess, setReassignSuccess] = useState<string | null>(null);

  const fetchCases = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await diagnosisApi.getAllCasesForAdmin({
        status: statusFilter === 'all' ? undefined : statusFilter,
        search: searchTerm || undefined
      });
      if (res.success && Array.isArray(res.data)) {
        setCases(res.data);
      }
    } catch (err: any) {
      setError(err?.message || 'কেস তালিকা লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  const fetchExperts = async () => {
    try {
      const data = await usersApi.getExperts({ status: 'verified' });
      if (Array.isArray(data)) {
        setVerifiedExperts(data);
      }
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    fetchCases();
  }, [statusFilter]);

  useEffect(() => {
    fetchExperts();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCases();
  };

  const handleOpenReassignModal = (item: DiagnosisCase) => {
    setSelectedCaseForReassign(item);
    setNewExpertId('');
    setReassignReason('');
    setReassignSuccess(null);
  };

  const handleExecuteReassignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCaseForReassign || !newExpertId || !reassignReason.trim()) return;

    try {
      setReassigning(true);
      setError(null);
      const res = await diagnosisApi.reassignCaseByAdmin(selectedCaseForReassign.id, newExpertId, reassignReason);
      if (res.success) {
        setReassignSuccess('কেসটি সফলভাবে নতুন বিশেষজ্ঞের নিকট পুনর্নির্ধারণ করা হয়েছে।');
        setTimeout(() => {
          setSelectedCaseForReassign(null);
          setReassignSuccess(null);
          fetchCases();
        }, 1200);
      } else {
        setError(res.message || 'পুনর্নির্ধারণ ব্যর্থ হয়েছে।');
      }
    } catch (err: any) {
      setError(err?.message || 'পুনর্নির্ধারণ ব্যর্থ হয়েছে।');
    } finally {
      setReassigning(false);
    }
  };

  // Metrics
  const totalCases = cases.length;
  const unassignedCases = cases.filter(c => c.status === 'pending_expert' || !c.assigned_expert_id).length;
  const inReviewCases = cases.filter(c => c.status === 'in_review').length;
  const prescribedCases = cases.filter(c => c.status === 'prescribed').length;
  const resolvedCases = cases.filter(c => c.status === 'resolved').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-purple-100 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            প্ল্যাটফর্ম গভর্নেন্স ও কেস তত্ত্বাবধান
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            এআই রোগ নির্ণয় ও বিশেষজ্ঞ কেস গভর্নেন্স
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            সমগ্র প্ল্যাটফর্মের রোগ নির্ণয় আবেদন, এআই বিশ্লেষণ, বিশেষজ্ঞ অ্যাসাইনমেন্ট ও প্রেসক্রিপশন মনিটরিং করুন।
          </p>
        </div>

        <button
          onClick={fetchCases}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 text-xs font-medium self-start sm:self-auto transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          রিফ্রেশ
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 font-medium">মোট আবেদন</span>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{totalCases}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-blue-600 font-medium">অপেক্ষমাণ (Unassigned)</span>
          <p className="text-2xl font-bold text-blue-600 mt-1">{unassignedCases}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-purple-600 font-medium">পর্যালোচনাধীন (In-Review)</span>
          <p className="text-2xl font-bold text-purple-600 mt-1">{inReviewCases}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-emerald-600 font-medium">প্রেসক্রিপশন প্রস্তুত</span>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{prescribedCases}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-teal-600 font-medium">সমাধানকৃত (Resolved)</span>
          <p className="text-2xl font-bold text-teal-600 mt-1">{resolvedCases}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="কেস নম্বর, ফসল বা কৃষকের নাম..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="all">সকল অবস্থা</option>
          <option value="pending_expert">অপেক্ষমাণ (Pending Expert)</option>
          <option value="in_review">পর্যালোচনাধীন (In Review)</option>
          <option value="prescribed">প্রেসক্রিপশন সম্পন্ন (Prescribed)</option>
          <option value="followup_pending">ফলো-আপ অপেক্ষমাণ</option>
          <option value="resolved">সমাধানকৃত (Resolved)</option>
        </select>

        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold"
        >
          অনুসন্ধান
        </button>
      </form>

      {/* Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <RefreshCw className="w-8 h-8 text-purple-600 animate-spin mb-3" />
          <p className="text-slate-600 dark:text-slate-400 text-sm">কেস লোড হচ্ছে...</p>
        </div>
      ) : cases.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-sm text-slate-500">কোনো ডায়াগনস্টিক কেস পাওয়া যায়নি।</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">কেস নম্বর</th>
                  <th className="py-3 px-4">ফসল ও লক্ষণ</th>
                  <th className="py-3 px-4">কৃষক</th>
                  <th className="py-3 px-4">দায়িত্বপ্রাপ্ত বিশেষজ্ঞ</th>
                  <th className="py-3 px-4">অবস্থা</th>
                  <th className="py-3 px-4">দাখিলের তারিখ</th>
                  <th className="py-3 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {cases.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                      #{item.case_number}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {item.crop_name} {item.crop_variety ? `(${item.crop_variety})` : ''}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.affected_part}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {item.farmer_name || 'নিবন্ধিত কৃষক'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.farmer_phone}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {item.expert_name ? (
                        <div className="font-medium text-blue-600 dark:text-blue-400">
                          {item.expert_name}
                        </div>
                      ) : (
                        <span className="text-amber-600 text-[11px] font-semibold">
                          অ্যাসাইন করা হয়নি
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(item.created_at).toLocaleDateString('bn-BD')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenReassignModal(item)}
                          className="px-2.5 py-1 rounded-lg border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 hover:bg-purple-100 text-[11px] font-semibold transition-colors"
                        >
                          পুনর্নির্ধারণ (Reassign)
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reassign Modal */}
      {selectedCaseForReassign && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-purple-600" />
                কেস পুনর্নির্ধারণ (Admin Reassignment)
              </h3>
              <button
                onClick={() => setSelectedCaseForReassign(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              কেস #{selectedCaseForReassign.case_number} ({selectedCaseForReassign.crop_name}) অন্য একজন সক্রিয় যাচাইকৃত বিশেষজ্ঞের নিকট পুনর্নির্ধারণ করুন। এটি অডিট ট্রেইলে স্থায়ীভাবে রেকর্ড হবে।
            </p>

            {reassignSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{reassignSuccess}</span>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 text-red-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleExecuteReassignment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  নতুন বিশেষজ্ঞ নির্বাচন করুন <span className="text-red-500">*</span>
                </label>
                <select
                  value={newExpertId}
                  onChange={e => setNewExpertId(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">বিশেষজ্ঞ নির্বাচন করুন</option>
                  {verifiedExperts.map(exp => (
                    <option key={exp.id} value={exp.id}>
                      {exp.name} ({exp.specialization || exp.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  পুনর্নির্ধারণের কারণ (বাধ্যতামূলক অডিট নোট) <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={reassignReason}
                  onChange={e => setReassignReason(e.target.value)}
                  required
                  placeholder="যেমন: পূর্ববর্তী বিশেষজ্ঞ সময়মতো সাড়া দিতে না পারায় জরুরি ভিত্তিতে অন্য বিশেষজ্ঞকে অর্পণ করা হলো..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedCaseForReassign(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={reassigning || !newExpertId || !reassignReason.trim()}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white text-xs font-semibold"
                >
                  {reassigning ? 'পুনর্নির্ধারণ হচ্ছে...' : 'পুনর্নির্ধারণ নিশ্চিত করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminDiagnosisCasesPage;
