import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { usersApi } from '../services/api';
import {
  User,
  ShieldCheck,
  MapPin,
  Sprout,
  KeyRound,
  Settings,
  Camera,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Check,
  Mail,
  Phone,
  Calendar,
  Layers,
  Sparkles,
  Lock,
  Eye,
  EyeOff,
  ChevronRight,
  Info
} from 'lucide-react';

export const FarmerProfilePage: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { user, login } = useAuth();
  const location = useLocation();

  const isBn = language === 'bn';

  // Active Tab state
  const [activeTab, setActiveTab] = useState<'overview' | 'personal' | 'farm' | 'location' | 'security' | 'settings'>('overview');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'personal') setActiveTab('personal');
    else if (tabParam === 'farm') setActiveTab('farm');
    else if (tabParam === 'location') setActiveTab('location');
    else if (tabParam === 'security') setActiveTab('security');
    else if (tabParam === 'settings') setActiveTab('settings');
    else if (location.hash === '#security') setActiveTab('security');
  }, [location]);

  // Form States (Personal Info)
  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');

  // Farm Info
  const [farmName, setFarmName] = useState('সবুজ বাংলা খামার');
  const [landSize, setLandSize] = useState('৫০');
  const [landUnit, setLandUnit] = useState('শতাংশ');
  const [mainCrops, setMainCrops] = useState('ধান, আলু, ভুট্টা, টমেটো');
  const [farmingType, setFarmingType] = useState('সমন্বিত ও টেকসই কৃষি');
  const [irrigationSource, setIrrigationSource] = useState('গভীর নলকূপ ও ভূগর্ভস্থ পানি');
  const [soilType, setSoilType] = useState('উর্বর দোআঁশ মাটি');

  // Location Info
  const [division, setDivision] = useState(user?.division || 'রাজশাহী');
  const [district, setDistrict] = useState(user?.district || 'বগুড়া');
  const [upazila, setUpazila] = useState(user?.upazila || 'শেরপুর');
  const [unionVillage, setUnionVillage] = useState(user?.unionVillage || 'ভবানীপুর');

  // Security Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  // Profile Save Feedback
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);
  const [profileErrorMsg, setProfileErrorMsg] = useState<string | null>(null);

  // Sync with auth user on load
  useEffect(() => {
    if (user) {
      setFullName(user.name || '');
      setPhone(user.phone || '');
      setEmail(user.email || '');
      setAvatarUrl(user.avatarUrl || '');
      if (user.division) setDivision(user.division);
      if (user.district) setDistrict(user.district);
      if (user.upazila) setUpazila(user.upazila);
      if (user.unionVillage) setUnionVillage(user.unionVillage);
    }
  }, [user]);

  // Profile Completion Percentage Calculation
  const { completionPercentage, missingFields } = useMemo(() => {
    let score = 0;
    const missing: { key: string; labelBn: string; labelEn: string; tab: any }[] = [];

    // 1. Name (15%)
    if (fullName.trim()) score += 15;
    else missing.push({ key: 'name', labelBn: 'পূর্ণ নাম', labelEn: 'Full Name', tab: 'personal' });

    // 2. Phone (15%)
    if (phone.trim()) score += 15;
    else missing.push({ key: 'phone', labelBn: 'মোবাইল নম্বর', labelEn: 'Mobile Phone', tab: 'personal' });

    // 3. Email (15%)
    if (email.trim()) score += 15;
    else missing.push({ key: 'email', labelBn: 'ইমেইল ঠিকানা', labelEn: 'Email Address', tab: 'personal' });

    // 4. District & Location (20%)
    if (district.trim() && upazila.trim()) score += 20;
    else missing.push({ key: 'location', labelBn: 'জেলা ও উপজেলা', labelEn: 'District & Upazila', tab: 'location' });

    // 5. Land Size & Details (20%)
    if (landSize.trim()) score += 20;
    else missing.push({ key: 'land', labelBn: 'জমির পরিমাণ ও একক', labelEn: 'Farm Land Size', tab: 'farm' });

    // 6. Main Crops (15%)
    if (mainCrops.trim()) score += 15;
    else missing.push({ key: 'crops', labelBn: 'প্রধান উৎপাদিত ফসল', labelEn: 'Main Crops', tab: 'farm' });

    return { completionPercentage: score, missingFields: missing };
  }, [fullName, phone, email, district, upazila, landSize, mainCrops]);

  // Save Profile Handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccessMsg(null);
    setProfileErrorMsg(null);

    try {
      const payload: any = {
        name: fullName,
        email,
        division,
        district,
        upazila,
        unionVillage,
        avatarUrl,
        landSize: `${landSize} ${landUnit}`,
        farmDetails: JSON.stringify({
          farmName,
          farmingType,
          irrigationSource,
          soilType
        }),
        mainCrops: mainCrops.split(',').map(s => s.trim()).filter(Boolean)
      };

      await usersApi.updateProfile(payload);
      setProfileSuccessMsg(isBn ? 'প্রোফাইল তথ্য সফলভাবে সংরক্ষণ করা হয়েছে!' : 'Profile updated successfully!');
      setTimeout(() => setProfileSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error('Failed to update profile:', err);
      setProfileErrorMsg(isBn ? 'প্রোফাইল সংরক্ষণ ব্যর্থ হয়েছে।' : 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  // Change Password Handler
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword) {
      setPasswordError(isBn ? 'বর্তমান পাসওয়ার্ড প্রদান করুন।' : 'Please enter current password.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError(isBn ? 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' : 'New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(isBn ? 'নতুন পাসওয়ার্ড দুটি মিলছে না।' : 'New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await usersApi.changePassword({
        currentPassword,
        newPassword
      });
      setPasswordSuccess(isBn ? 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!' : 'Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(null), 3500);
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.message || (isBn ? 'পাসওয়ার্ড পরিবর্তনে ত্রুটি হয়েছে।' : 'Failed to change password.');
      setPasswordError(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ==================================================================== */}
      {/* HEADER SECTION */}
      {/* ==================================================================== */}
      <div className={`p-6 rounded-2xl border transition-all ${
        isDark 
          ? 'bg-slate-900/90 border-slate-800 shadow-xl shadow-emerald-950/20' 
          : 'bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-emerald-100 shadow-sm'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-2xl border-2 border-emerald-500 overflow-hidden">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span>{fullName.charAt(0) || 'ক'}</span>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isBn ? 'নিবন্ধিত কৃষক অ্যাকাউন্ট' : 'Verified Farmer'}
                </span>
                <span className="text-xs text-slate-400">
                  ID: {user?.id}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {fullName || user?.name}
              </h1>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                <span>{district}, {upazila}</span>
              </p>
            </div>
          </div>

          {/* Profile Completion Indicator Pill */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm min-w-[220px]">
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-600 dark:text-slate-300">{isBn ? 'প্রোফাইল পূর্ণতা' : 'Profile Completion'}</span>
              <span className="text-emerald-600 font-bold">{completionPercentage}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all duration-500 rounded-full"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              {completionPercentage === 100 
                ? (isBn ? 'সকল প্রয়োজনীয় তথ্য সম্পন্ন' : 'All required details complete')
                : (isBn ? `${missingFields.length}টি তথ্য বাকি আছে` : `${missingFields.length} fields remaining`)}
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 scrollbar-none border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isBn ? 'সারসংক্ষেপ (Overview)' : 'Overview'}
          </button>
          <button
            onClick={() => setActiveTab('personal')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'personal'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <User className="w-4 h-4 text-emerald-500" />
              {isBn ? 'ব্যক্তিগত তথ্য' : 'Personal Info'}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('farm')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'farm'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Sprout className="w-4 h-4 text-teal-500" />
              {isBn ? 'খামারের বিবরণ' : 'Farm Details'}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('location')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'location'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-amber-500" />
              {isBn ? 'অবস্থান ও ঠিকানা' : 'Location Info'}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'security'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-rose-500" />
              {isBn ? 'পাসওয়ার্ড ও নিরাপত্তা' : 'Password & Security'}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'settings'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-slate-400" />
              {isBn ? 'অ্যাকাউন্ট সেটিংস' : 'Settings'}
            </span>
          </button>
        </div>
      </div>

      {/* FEEDBACK TOASTS */}
      {profileSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center gap-2 text-xs font-semibold animate-fadeIn">
          <CheckCircle2 className="w-4 h-4" />
          <span>{profileSuccessMsg}</span>
        </div>
      )}

      {profileErrorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 flex items-center gap-2 text-xs font-semibold animate-fadeIn">
          <AlertTriangle className="w-4 h-4" />
          <span>{profileErrorMsg}</span>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 1. OVERVIEW TAB */}
      {/* ==================================================================== */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Missing Fields Box (if incomplete) */}
          {missingFields.length > 0 && (
            <div className="lg:col-span-12 p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    {isBn ? 'আপনার প্রোফাইলে কিছু তথ্য অনুপস্থিত রয়েছে' : 'Some profile information is incomplete'}
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    {isBn ? 'যথাযথ কৃষি পরামর্শ ও আবহাওয়া সতর্কতার জন্য তথ্যগুলো সম্পন্ন করুন: ' : 'Complete missing fields for tailored advice: '}
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      {missingFields.map(m => isBn ? m.labelBn : m.labelEn).join(', ')}
                    </span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveTab(missingFields[0].tab)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 shadow-sm transition-all whitespace-nowrap self-start sm:self-auto"
              >
                {isBn ? 'তথ্য যোগ করুন' : 'Complete Profile'}
              </button>
            </div>
          )}

          {/* Account Profile Card */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-600" />
              {isBn ? 'কৃষক তথ্য ও পরিচয়' : 'Farmer Identification'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">{isBn ? 'পূর্ণ নাম' : 'Full Name'}</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">{fullName}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">{isBn ? 'মোবাইল নম্বর' : 'Phone'}</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">{phone}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">{isBn ? 'ইমেইল' : 'Email'}</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{email || (isBn ? 'সংযুক্ত করা হয়নি' : 'Not linked')}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">{isBn ? 'অ্যাকাউন্ট স্ট্যাটাস' : 'Status'}</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isBn ? 'সক্রিয় (Active)' : 'Active'}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setActiveTab('personal')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
              >
                <span>{isBn ? 'ব্যক্তিগত তথ্য এডিট করুন' : 'Edit Personal Info'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Farm Details Card */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sprout className="w-4 h-4 text-emerald-600" />
              {isBn ? 'খামার ও কৃষি প্রোফাইল' : 'Farm Profile'}
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                <span className="text-slate-400">{isBn ? 'জমির পরিমাণ' : 'Land Area'}</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{landSize} {landUnit}</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                <span className="text-slate-400">{isBn ? 'কৃষি ধরন' : 'Farming Type'}</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{farmingType}</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                <span className="text-slate-400">{isBn ? 'প্রধান ফসল' : 'Crops'}</span>
                <span className="font-semibold text-emerald-600">{mainCrops}</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                <span className="text-slate-400">{isBn ? 'এলাকা' : 'Location'}</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{district}, {upazila}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setActiveTab('farm')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
              >
                <span>{isBn ? 'খামারের তথ্য আপডেট করুন' : 'Update Farm Info'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 2. PERSONAL INFORMATION FORM */}
      {/* ==================================================================== */}
      {activeTab === 'personal' && (
        <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm max-w-2xl space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-600" />
            {isBn ? 'ব্যক্তিগত তথ্য সম্পাদন' : 'Edit Personal Information'}
          </h2>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              {isBn ? 'পূর্ণ নাম' : 'Full Name'} *
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              {isBn ? 'মোবাইল ফোন নম্বর' : 'Phone Number'} *
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              {isBn ? 'ইমেইল ঠিকানা' : 'Email Address'}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farmer@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              {isBn ? 'প্রোফাইল ছবির লিংক (Avatar URL)' : 'Profile Photo URL'}
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all flex items-center gap-2"
            >
              {savingProfile ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>{isBn ? 'সংরক্ষণ করুন' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}

      {/* ==================================================================== */}
      {/* 3. FARM INFORMATION FORM */}
      {/* ==================================================================== */}
      {activeTab === 'farm' && (
        <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm max-w-2xl space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sprout className="w-4 h-4 text-emerald-600" />
            {isBn ? 'খামার ও কৃষি তথ্য সম্পাদন' : 'Edit Farm Information'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                {isBn ? 'খামারের নাম' : 'Farm Name'}
              </label>
              <input
                type="text"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  {isBn ? 'জমির পরিমাণ' : 'Land Size'}
                </label>
                <input
                  type="text"
                  value={landSize}
                  onChange={(e) => setLandSize(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  {isBn ? 'একক' : 'Unit'}
                </label>
                <select
                  value={landUnit}
                  onChange={(e) => setLandUnit(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none"
                >
                  <option value="শতাংশ">শতাংশ / শতক</option>
                  <option value="বিঘা">বিঘা</option>
                  <option value="একর">একর</option>
                  <option value="হেক্টর">হেক্টর</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              {isBn ? 'প্রধান উৎপাদিত ফসল (কমা দিয়ে লিখুন)' : 'Main Crops (comma separated)'}
            </label>
            <input
              type="text"
              value={mainCrops}
              onChange={(e) => setMainCrops(e.target.value)}
              placeholder="যেমন: ধান, আলু, ভুট্টা"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              {isBn ? 'কৃষি পদ্ধতি' : 'Farming Type'}
            </label>
            <input
              type="text"
              value={farmingType}
              onChange={(e) => setFarmingType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all flex items-center gap-2"
            >
              {savingProfile ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>{isBn ? 'সংরক্ষণ করুন' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}

      {/* ==================================================================== */}
      {/* 4. LOCATION INFORMATION FORM */}
      {/* ==================================================================== */}
      {activeTab === 'location' && (
        <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm max-w-2xl space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600" />
            {isBn ? 'খামারের অবস্থান ও ঠিকানা' : 'Farm Location & Address'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                {isBn ? 'বিভাগ' : 'Division'}
              </label>
              <input
                type="text"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                {isBn ? 'জেলা' : 'District'} *
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                {isBn ? 'উপজেলা' : 'Upazila'} *
              </label>
              <input
                type="text"
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                {isBn ? 'ইউনিয়ন / গ্রাম' : 'Union / Village'}
              </label>
              <input
                type="text"
                value={unionVillage}
                onChange={(e) => setUnionVillage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300">
            {isBn 
              ? 'এখানে সংরক্ষিত জেলা ও উপজেলার উপর ভিত্তি করে আপনার ড্যাশবোর্ডে স্বয়ংক্রিয় আবহাওয়া ও বৃষ্টিপাতের সতর্কতা প্রদান করা হয়।'
              : 'Micro-climate weather and agricultural alerts are automatically synchronized with this saved location.'}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all flex items-center gap-2"
            >
              {savingProfile ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>{isBn ? 'সংরক্ষণ করুন' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}

      {/* ==================================================================== */}
      {/* 5. PASSWORD & SECURITY FORM */}
      {/* ==================================================================== */}
      {activeTab === 'security' && (
        <form onSubmit={handleChangePassword} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm max-w-xl space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-emerald-600" />
            {isBn ? 'পাসওয়ার্ড পরিবর্তন ও নিরাপত্তা' : 'Change Password & Security'}
          </h2>
          <p className="text-xs text-slate-500">
            {isBn ? 'আপনার অ্যাকাউন্টের সুরক্ষার জন্য শক্তিশালী পাসওয়ার্ড ব্যবহার করুন।' : 'Choose a strong password to protect your account.'}
          </p>

          {passwordSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs flex items-center gap-2 font-semibold animate-fadeIn">
              <CheckCircle2 className="w-4 h-4" />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div className="p-3.5 rounded-xl bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs flex items-center gap-2 font-semibold animate-fadeIn">
              <AlertTriangle className="w-4 h-4" />
              <span>{passwordError}</span>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              {isBn ? 'বর্তমান পাসওয়ার্ড' : 'Current Password'} *
            </label>
            <div className="relative">
              <input
                type={showCurrentPassword ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none pr-10 focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              {isBn ? 'নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)' : 'New Password (min 6 chars)'} *
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none pr-10 focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              {isBn ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm New Password'} *
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
            <button
              type="submit"
              disabled={savingPassword}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition-all flex items-center gap-2"
            >
              {savingPassword ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{isBn ? 'পাসওয়ার্ড আপডেট করুন' : 'Update Password'}</span>
            </button>
          </div>
        </form>
      )}

      {/* ==================================================================== */}
      {/* 6. ACCOUNT SETTINGS */}
      {/* ==================================================================== */}
      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm max-w-xl space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-4 h-4 text-emerald-600" />
            {isBn ? 'অ্যাকাউন্ট ও ইন্টারফেস সেটিংস' : 'Account & Display Settings'}
          </h2>

          <div className="space-y-4 text-xs">
            {/* Language Setting */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">{isBn ? 'ভাষা নির্বাচন (Language)' : 'Language Selection'}</span>
                <span className="text-slate-400">{isBn ? 'বাংলা অথবা ইংরেজি' : 'Bangla or English'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLanguage('bn')}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${language === 'bn' ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${language === 'en' ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
                >
                  English
                </button>
              </div>
            </div>

            {/* Theme Setting */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">{isBn ? 'থিম মুড (Theme Mode)' : 'Appearance Theme'}</span>
                <span className="text-slate-400">{isDark ? (isBn ? 'ডার্ক মোড সক্রিয়' : 'Dark mode active') : (isBn ? 'লাইট মোড সক্রিয়' : 'Light mode active')}</span>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="px-3.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 font-bold text-xs text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 transition-all"
              >
                {isDark ? (isBn ? 'লাইট মোড করুন' : 'Switch to Light') : (isBn ? 'ডার্ক মোড করুন' : 'Switch to Dark')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerProfilePage;
