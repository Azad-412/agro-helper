import React, { useState } from 'react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { useToast } from '../components/common/Toast';
import { 
  User as UserIcon, 
  MapPin, 
  Phone, 
  Mail, 
  Briefcase, 
  Building2, 
  Award, 
  Clock, 
  ShieldCheck, 
  AlertCircle,
  Save, 
  CheckCircle2, 
  Sparkles,
  Tractor
} from 'lucide-react';

const DIVISIONS = [
  { value: 'Rajshahi', labelBn: 'রাজশাহী', labelEn: 'Rajshahi' },
  { value: 'Rangpur', labelBn: 'রংপুর', labelEn: 'Rangpur' },
  { value: 'Dhaka', labelBn: 'ঢাকা', labelEn: 'Dhaka' },
  { value: 'Chattogram', labelBn: 'চট্টগ্রাম', labelEn: 'Chattogram' },
  { value: 'Khulna', labelBn: 'খুলনা', labelEn: 'Khulna' },
  { value: 'Barishal', labelBn: 'বরিশাল', labelEn: 'Barishal' },
  { value: 'Sylhet', labelBn: 'সিলেট', labelEn: 'Sylhet' },
  { value: 'Mymensingh', labelBn: 'ময়মনসিংহ', labelEn: 'Mymensingh' },
];

export const ProfilePage: React.FC = () => {
  const { t, language } = useLanguage();
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  if (!user) return null;

  const [formData, setFormData] = useState({
    name: user.name || '',
    email: user.email || '',
    division: user.division || 'Rajshahi',
    district: user.district || '',
    upazila: user.upazila || '',
    unionVillage: user.unionVillage || '',
    farmDetails: user.farmDetails || '',
    preferredLanguage: user.preferredLanguage || 'bn',
    // Expert specific
    qualifications: user.qualifications || '',
    specialization: user.specialization || '',
    currentRoleOrg: user.currentRoleOrg || '',
    yearsExperience: user.yearsExperience || 0,
    credentials: user.credentials || ''
  });

  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg(false);

    try {
      await updateProfile({
        name: formData.name,
        email: formData.email,
        division: formData.division,
        district: formData.district,
        upazila: formData.upazila,
        unionVillage: formData.unionVillage,
        farmDetails: formData.farmDetails,
        preferredLanguage: formData.preferredLanguage,
        qualifications: formData.qualifications,
        specialization: formData.specialization,
        currentRoleOrg: formData.currentRoleOrg,
        yearsExperience: Number(formData.yearsExperience) || 0,
        credentials: formData.credentials
      });

      setSuccessMsg(true);
      showToast(t('প্রোফাইল সফলভাবে আপডেট করা হয়েছে!', 'Profile updated successfully!'), 'success');
      setTimeout(() => setSuccessMsg(false), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'আপডেট ব্যর্থ হয়েছে';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout role={user.role}>
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header Banner */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold ${
              user.role === 'farmer' ? 'bg-emerald-100 text-emerald-800' : user.role === 'expert' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
            }`}>
              {user.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{user.name}</h1>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
                  user.role === 'farmer' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : user.role === 'expert' ? 'bg-blue-50 text-blue-800 border-blue-300' : 'bg-purple-50 text-purple-800 border-purple-300'
                }`}>
                  {user.role === 'farmer' ? t('কৃষক', 'Farmer') : user.role === 'expert' ? t('কৃষি বিশেষজ্ঞ', 'Expert') : t('সিস্টেম অ্যাডমিন', 'Admin')}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5">{user.phone} {user.email ? `• ${user.email}` : ''}</p>
            </div>
          </div>

          {/* Expert Verification Status Badge */}
          {user.role === 'expert' && (
            <div className={`px-4 py-2 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
              user.status === 'verified'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}>
              {user.status === 'verified' ? <ShieldCheck className="w-4 h-4 text-emerald-600" /> : <Clock className="w-4 h-4 text-amber-600" />}
              <div>
                <span className="block font-bold">
                  {user.status === 'verified' ? t('অ্যাকাউন্ট স্থিতি: যাচাইকৃত', 'Status: Verified') : t('অ্যাকাউন্ট স্থিতি: অপেক্ষমাণ', 'Status: Pending Verification')}
                </span>
                <span className="text-[10px] text-slate-500">
                  {user.status === 'verified' ? t('পরামর্শ কেস প্রদানের অনুমতি সক্রিয়', 'Active for consultations') : t('অ্যাডমিন পর্যালোচনার অপেক্ষায়', 'Under Admin review')}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-800 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{t('আপনার প্রোফাইল তথ্য সফলভাবে সংরক্ষিত হয়েছে।', 'Your profile details have been saved successfully.')}</span>
          </div>
        )}

        {/* Form Container */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm">
          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Common Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-1 border-b border-slate-100 flex items-center gap-1.5">
                <UserIcon className="w-4 h-4 text-slate-400" />
                <span>{t('সাধারণ তথ্য (Common Info)', 'Account Information')}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('পূর্ণ নাম', 'Full Name')}
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('মোবাইল নম্বর (লগইন ইউজারনেম)', 'Mobile Number (Read-only)')}
                  </label>
                  <input
                    type="text"
                    disabled
                    value={user.phone}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-100 text-slate-500 font-mono cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('ইমেইল ঠিকানা', 'Email Address')}
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('পছন্দের ভাষা', 'Preferred Language')}
                  </label>
                  <select
                    value={formData.preferredLanguage}
                    onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value as 'bn' | 'en' })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  >
                    <option value="bn">বাংলা (Bangla)</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Farmer Specific Fields */}
            {user.role === 'farmer' && (
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 pb-1 border-b border-emerald-100 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <span>{t('অবস্থান ও খামার বিবরণ', 'Location & Farm Information')}</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('বিভাগ', 'Division')}
                    </label>
                    <select
                      value={formData.division}
                      onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    >
                      {DIVISIONS.map((d) => (
                        <option key={d.value} value={d.value}>
                          {language === 'bn' ? d.labelBn : d.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('জেলা', 'District')}
                    </label>
                    <input
                      type="text"
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('উপজেলা', 'Upazila')}
                    </label>
                    <input
                      type="text"
                      value={formData.upazila}
                      onChange={(e) => setFormData({ ...formData, upazila: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('ইউনিয়ন/পৌরসভা বা গ্রাম', 'Union/Municipality or Village')}
                    </label>
                    <input
                      type="text"
                      value={formData.unionVillage}
                      onChange={(e) => setFormData({ ...formData, unionVillage: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('জমির বিবরণ ও প্রধান ফসল', 'Farm Details & Crops')}
                    </label>
                    <input
                      type="text"
                      value={formData.farmDetails}
                      onChange={(e) => setFormData({ ...formData, farmDetails: e.target.value })}
                      placeholder="e.g. ৩ বিঘা জমিতে ধান ও আলু"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Expert Specific Fields */}
            {user.role === 'expert' && (
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 pb-1 border-b border-blue-100 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-blue-600" />
                  <span>{t('বিশেষজ্ঞ পরিচয় ও যোগ্যতা', 'Specialist Qualifications')}</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('শিক্ষাগত যোগ্যতা', 'Qualifications')}
                    </label>
                    <input
                      type="text"
                      value={formData.qualifications}
                      onChange={(e) => setFormData({ ...formData, qualifications: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('বিশেষজ্ঞের ক্ষেত্র (Specialization)', 'Specialization')}
                    </label>
                    <input
                      type="text"
                      value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('অভিজ্ঞতার বছর', 'Years of Experience')}
                    </label>
                    <input
                      type="number"
                      value={formData.yearsExperience}
                      onChange={(e) => setFormData({ ...formData, yearsExperience: parseInt(e.target.value) || 0 })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('বর্তমান পদবি ও সংস্থা / প্রতিষ্ঠান', 'Current Role / Organization')}
                    </label>
                    <input
                      type="text"
                      value={formData.currentRoleOrg}
                      onChange={(e) => setFormData({ ...formData, currentRoleOrg: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('সনদপত্র ও লাইসেন্স বিবরণ (Credentials)', 'Credentials / Reg Details')}
                    </label>
                    <textarea
                      rows={2}
                      value={formData.credentials}
                      onChange={(e) => setFormData({ ...formData, credentials: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
              <Button
                type="submit"
                variant="primary"
                disabled={isSaving}
                icon={<Save className="w-4 h-4" />}
              >
                {isSaving ? t('সংরক্ষণ করা হচ্ছে...', 'Saving...') : t('পরিবর্তন সংরক্ষণ করুন', 'Save Changes')}
              </Button>
            </div>

          </form>
        </div>

      </div>
    </DashboardLayout>
  );
};

