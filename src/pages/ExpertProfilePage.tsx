/**
 * AgroHelper — Expert Profile, Verification & Security Settings (Module 8)
 * Route: /dashboard/expert/profile/*
 */

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { Button } from '../components/common/Button';
import {
  UserCircle,
  GraduationCap,
  ShieldCheck,
  KeyRound,
  Building2,
  Phone,
  Mail,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Save,
  Lock,
  Layers,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { usersApi } from '../services/api';

export const ExpertProfilePage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') || 'bio';

  const isVerified = user?.status === 'verified' || user?.verificationStatus === 'verified';
  const isPending = !isVerified && user?.status !== 'rejected';
  const isRejected = user?.status === 'rejected';

  // Profile Form State
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [specialization, setSpecialization] = useState(user?.specialization || 'উদ্ভিদ রোগতত্ত্ব ও বালাই ব্যবস্থাপনা');
  const [organization, setOrganization] = useState(user?.currentRoleOrg || 'বাংলাদেশ কৃষি গবেষণা ইনস্টিটিউট (বিএআরআই)');
  const [experienceYears, setExperienceYears] = useState(user?.yearsExperience || 8);
  const [qualifications, setQualifications] = useState(user?.qualifications || 'বিএসসি (কৃষি), এমএস (উদ্ভিদ রোগতত্ত্ব)');
  const [bio, setBio] = useState('কৃষি বিজ্ঞানী হিসেবে মাঠ পর্যায়ে কৃষকদের বিভিন্ন ফসলের রোগবালাই নির্ণয় এবং সমন্বিত বালাই ব্যবস্থাপনায় দীর্ঘদিনের অভিজ্ঞতা রয়েছে।');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Security Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.name) setName(user.name);
      if (user.phone) setPhone(user.phone);
      if (user.email) setEmail(user.email);
    }
  }, [user]);

  // Save Profile Handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await usersApi.updateProfile({
        name: name.trim(),
        email: email.trim() || undefined,
        district: user?.district || 'বগুড়া',
        upazila: user?.upazila || 'সদর'
      });
      showToast(t('প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে।', 'Profile updated successfully.'), 'success');
    } catch (err: any) {
      showToast(err.message || t('প্রোফাইল আপডেট ব্যর্থ হয়েছে।', 'Failed to update profile.'), 'error');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Change Password Handler
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast(t('নতুন পাসওয়ার্ড দুটি মিলছে না।', 'New passwords do not match.'), 'error');
      return;
    }
    if (newPassword.length < 6) {
      showToast(t('পাসওয়ার্ড ন্যূনতম ৬ অক্ষরের হতে হবে।', 'Password must be at least 6 characters.'), 'error');
      return;
    }

    setIsChangingPassword(true);
    try {
      await usersApi.changePassword({ currentPassword, newPassword });
      showToast(t('পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে।', 'Password changed successfully.'), 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      showToast(err.message || t('পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে। বর্তমান পাসওয়ার্ড সঠিক কি না যাচাই করুন।', 'Password change failed.'), 'error');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold mb-2">
            <UserCircle className="w-3.5 h-3.5" />
            <span>{t('মডিউল ৮: বিশেষজ্ঞ প্রোফাইল ও নিরাপত্তা সেটিংস', 'Module 8: Expert Profile & Settings')}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {t('বিশেষজ্ঞ প্রোফাইল ও অ্যাকাউন্ট সেটিংস', 'Expert Profile & Settings')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t('আপনার ব্যক্তিগত বিবরণ, শিক্ষাগত যোগ্যতা, ভেরিফিকেশন স্থিতি এবং পাসওয়ার্ড নিরাপত্তা পরিচালনা করুন।', 'Manage qualifications, track verification timeline, and configure security preferences.')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isVerified ? (
            <span className="text-xs font-bold px-3 py-1.5 rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{t('যাচাইকৃত বিশেষজ্ঞ অ্যাকাউন্ট', 'Verified Expert')}</span>
            </span>
          ) : isPending ? (
            <span className="text-xs font-bold px-3 py-1.5 rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>{t('যাচাইকরণ প্রক্রিয়াধীন', 'Verification In Review')}</span>
            </span>
          ) : (
            <span className="text-xs font-bold px-3 py-1.5 rounded-2xl bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-800 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>{t('আবেদন প্রত্যাখ্যাত', 'Rejected')}</span>
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <button
          onClick={() => setSearchParams({ tab: 'bio' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'bio'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <UserCircle className="w-3.5 h-3.5" />
          <span>{t('প্রোফাইল বিবরণ ও বায়ো', 'Profile Overview')}</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'experience' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'experience'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>{t('ডিগ্রি ও কর্মদক্ষতা', 'Education & Experience')}</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'verification' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'verification'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{t('ভেরিফিকেশন ট্র্যাকার', 'Verification Tracker')}</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'security' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'security'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>{t('পাসওয়ার্ড ও নিরাপত্তা', 'Security & Password')}</span>
        </button>
      </div>

      {/* TAB 1: BIO & GENERAL PROFILE */}
      {activeTab === 'bio' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
              {t('সাধারণ প্রোফাইল তথ্য সম্পাদনা', 'Edit General Profile Information')}
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t('পূর্ণ নাম *', 'Full Name *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t('মোবাইল নম্বর', 'Phone Number')}
                  </label>
                  <input
                    type="text"
                    value={phone}
                    disabled
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-500 outline-none cursor-not-allowed font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('ইমেইল ঠিকানা', 'Email Address')}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="expert@agrohelper.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('বিশেষজ্ঞতা / স্পেশালাইজেশন', 'Specialization Field')}
                </label>
                <input
                  type="text"
                  value={specialization}
                  onChange={e => setSpecialization(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('বর্তমান প্রতিষ্ঠান / পদবি', 'Current Organization / Role')}
                </label>
                <input
                  type="text"
                  value={organization}
                  onChange={e => setOrganization(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('সংক্ষিপ্ত জীবনবৃত্তান্ত ও বিবরণ (Bio)', 'Biography')}
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end pt-3">
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSavingProfile}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold"
                >
                  {isSavingProfile ? <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" /> : <Save className="w-3.5 h-3.5 mr-1" />}
                  {t('পরিবর্তন সংরক্ষণ করুন', 'Save Changes')}
                </Button>
              </div>
            </form>
          </div>

          {/* Quick Profile Card Preview */}
          <div className="p-6 rounded-3xl bg-linear-to-br from-blue-500/10 to-indigo-500/10 border border-blue-200 dark:border-blue-800 shadow-xs flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-blue-600 text-white font-black text-2xl flex items-center justify-center mb-3 shadow-md">
              {name.charAt(0) || 'E'}
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{name}</h3>
            <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold mt-0.5">{specialization}</p>
            <p className="text-[11px] text-slate-500 mt-1">{organization}</p>

            <div className="w-full mt-4 p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-left text-xs space-y-1.5">
              <p><strong>অভিজ্ঞতা:</strong> {experienceYears} বছর</p>
              <p><strong>রেটিং:</strong> ⭐ 5.0 (ভেরিফাইড)</p>
              <p><strong>স্ট্যাটাস:</strong> {isVerified ? 'যাচাইকৃত বিশেষজ্ঞ' : 'যাচাই প্রক্রিয়াধীন'}</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EDUCATION & EXPERIENCE */}
      {activeTab === 'experience' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <span>{t('শিক্ষাগত যোগ্যতা ও পেশাদার অভিজ্ঞতা', 'Academic Qualifications & Experience')}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2">ডিগ্রি ও সনদসমূহ</h4>
              <p className="text-slate-600 dark:text-slate-300">{qualifications}</p>
              <p className="text-slate-500 text-[11px] mt-2">বাংলাদেশ কৃষি বিশ্ববিদ্যালয় (বাকৃবি)</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2">পেশাদার অভিজ্ঞতা</h4>
              <p className="text-slate-600 dark:text-slate-300">{organization}</p>
              <p className="text-slate-500 text-[11px] mt-2">মোট কাজের অভিজ্ঞতা: {experienceYears} বছর</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs">
            <h4 className="font-bold text-blue-900 dark:text-blue-200 mb-1">দক্ষ ফসলের ক্ষেত্র (Crop Expertise):</h4>
            <div className="flex flex-wrap gap-2 mt-2">
              {['ধান', 'গম', 'ভুট্টা', 'আলু', 'বেগুন', 'টমেটো', 'সরিষা', 'পাট'].map(crop => (
                <span key={crop} className="px-3 py-1 rounded-xl bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-700">
                  {crop}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: VERIFICATION TRACKER */}
      {activeTab === 'verification' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{t('বিশেষজ্ঞ ভেরিফিকেশন স্ট্যাটাস ট্র্যাকার', 'Verification Lifecycle Tracker')}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('কৃষি বিশেষজ্ঞ হিসেবে অনুমোদন ও ডিজিটাল প্রেসক্রিপশন প্রদানের অনুমতির অগ্রগতি পর্যায়।', 'Four-stage approval milestone tracking ensuring farmer protection and scientific standard.')}
            </p>
          </div>

          {/* 4-Stage Timeline Tracker */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-4">
            {/* Step 1 */}
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs space-y-1 relative">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-800 dark:text-emerald-300">১. আবেদন দাখিল</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-[10px] text-emerald-700 dark:text-emerald-400">নিবন্ধন ও প্রোফাইল সম্পন্ন</p>
              <span className="text-[9px] text-slate-400 block pt-1">সম্পন্ন</span>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs space-y-1 relative">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-800 dark:text-emerald-300">২. সনদপত্র যাচাই</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-[10px] text-emerald-700 dark:text-emerald-400">ডিগ্রি ও পরিচয়পত্র যাচাই</p>
              <span className="text-[9px] text-slate-400 block pt-1">সম্পন্ন</span>
            </div>

            {/* Step 3 */}
            <div className={`p-4 rounded-2xl border text-xs space-y-1 relative ${
              isVerified
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800'
            }`}>
              <div className="flex items-center justify-between">
                <span className={`font-bold ${isVerified ? 'text-emerald-800 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'}`}>
                  ৩. প্রশাসনিক পর্যালোচনা
                </span>
                {isVerified ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-600 animate-spin" />
                )}
              </div>
              <p className="text-[10px] text-slate-600 dark:text-slate-300">সুপার অ্যাডমিন চূড়ান্ত অনুমোদন</p>
              <span className="text-[9px] text-slate-400 block pt-1">
                {isVerified ? 'সম্পন্ন' : 'প্রক্রিয়াধীন'}
              </span>
            </div>

            {/* Step 4 */}
            <div className={`p-4 rounded-2xl border text-xs space-y-1 relative ${
              isVerified
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700'
            }`}>
              <div className="flex items-center justify-between">
                <span className={`font-bold ${isVerified ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-500'}`}>
                  ৪. ভেরিফাইড অনুমোদন
                </span>
                {isVerified && <ShieldCheck className="w-4 h-4 text-emerald-600" />}
              </div>
              <p className="text-[10px] text-slate-500">ডিজিটাল প্রেসক্রিপশন প্রদান সচল</p>
              <span className="text-[9px] text-slate-400 block pt-1">
                {isVerified ? 'সক্রিয়' : 'অপেক্ষমাণ'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SECURITY & PASSWORD */}
      {activeTab === 'security' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs max-w-xl">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
            <KeyRound className="w-4 h-4 text-purple-600" />
            <span>{t('লগইন পাসওয়ার্ড পরিবর্তন ও নিরাপত্তা', 'Account Security & Password')}</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            {t('আপনার অ্যাকাউন্টের সুরক্ষার জন্য নিয়মিত শক্তিশালী পাসওয়ার্ড ব্যবহার করুন।', 'Update your authentication credentials.')}
          </p>

          <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t('বর্তমান পাসওয়ার্ড *', 'Current Password *')}
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t('নতুন পাসওয়ার্ড *', 'New Password *')}
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="ন্যূনতম ৬ অক্ষর"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t('নতুন পাসওয়ার্ড নিশ্চিত করুন *', 'Confirm New Password *')}
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="flex justify-end pt-3">
              <Button
                type="submit"
                size="sm"
                disabled={isChangingPassword}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold"
              >
                {isChangingPassword ? <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" /> : <Lock className="w-3.5 h-3.5 mr-1" />}
                {t('পাসওয়ার্ড আপডেট করুন', 'Update Password')}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ExpertProfilePage;
