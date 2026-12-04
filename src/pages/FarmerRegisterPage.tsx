import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User, 
  Phone, 
  MapPin, 
  Lock, 
  Eye, 
  EyeOff, 
  Mail, 
  Tractor, 
  Camera, 
  ArrowRight, 
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { useToast } from '../components/common/Toast';
import { Logo } from '../components/common/Logo';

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

export const FarmerRegisterPage: React.FC = () => {
  const { t, language } = useLanguage();
  const { registerFarmer } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: '',
    preferredLanguage: 'bn' as 'bn' | 'en',
    division: 'Rajshahi',
    district: 'বগুড়া',
    upazila: 'শিবগঞ্জ',
    unionVillage: '',
    email: '',
    farmDetails: '',
    avatar: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);

  const validate = () => {
    const errs: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      errs.name = t('আপনার পুরো নাম লিখুন', 'Full name is required');
    }

    const phoneClean = formData.phone.trim();
    if (!phoneClean) {
      errs.phone = t('মোবাইল নম্বর প্রদান করুন', 'Phone number is required');
    } else if (!/^01[3-9]\d{8}$/.test(phoneClean)) {
      errs.phone = t('১১ ডিজিটের সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)', 'Enter a valid 11-digit mobile number (e.g. 017XXXXXXXX)');
    }

    if (!formData.password) {
      errs.password = t('পাসওয়ার্ড প্রদান করুন', 'Password is required');
    } else if (formData.password.length < 6) {
      errs.password = t('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে', 'Password must be at least 6 characters');
    }

    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = t('পাসওয়ার্ড দুটি মিলছে না', 'Passwords do not match');
    }

    if (!formData.division) {
      errs.division = t('বিভাগ নির্বাচন করুন', 'Division is required');
    }
    if (!formData.district.trim()) {
      errs.district = t('জেলা উল্লেখ করুন', 'District is required');
    }
    if (!formData.upazila.trim()) {
      errs.upazila = t('উপজেলা উল্লেখ করুন', 'Upazila is required');
    }
    if (!formData.unionVillage.trim()) {
      errs.unionVillage = t('ইউনিয়ন/পৌরসভা বা গ্রাম/এলাকা লিখুন', 'Union/Municipality or Village/Area is required');
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (!validate()) {
      showToast(t('অনুগ্রহ করে সঠিক তথ্য পূরণ করুন', 'Please correct the highlighted form errors'), 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const newFarmer = await registerFarmer({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        preferredLanguage: formData.preferredLanguage,
        division: formData.division,
        district: formData.district.trim(),
        upazila: formData.upazila.trim(),
        unionVillage: formData.unionVillage.trim(),
        email: formData.email.trim() || undefined,
        farmDetails: formData.farmDetails.trim() || undefined,
        avatar: formData.avatar.trim() || undefined
      });

      showToast(
        t(
          `অভিনন্দন ${newFarmer.name}! কৃষক একাউন্ট সফলভাবে তৈরি হয়েছে।`,
          `Welcome ${newFarmer.name}! Farmer account created successfully.`
        ),
        'success'
      );

      navigate('/dashboard/farmer');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'নিবন্ধন সম্পন্ন করা যায়নি।';
      setGeneralError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-emerald-50/40 via-white to-slate-50 dark:from-[#081710] dark:via-[#091512] dark:to-[#0a1114] min-h-[90vh] transition-colors duration-200">
      <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 p-6 sm:p-10 rounded-3xl shadow-xl border border-slate-200/90 dark:border-slate-800 space-y-7">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <Logo size="lg" showText={false} linkTo="/" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('কৃষক নিবন্ধন', 'Farmer Registration')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t(
              'ফসলের সঠিক পরিচর্যা ও রোগবালাই পরামর্শ পেতে সহজে নিবন্ধন করুন। কোনো জাতীয় পরিচয়পত্র বা জটিল কাগজের প্রয়োজন নেই।',
              'Quick and simple registration for crop care and disease guidance. No NID or paperwork required.'
            )}
          </p>
        </div>

        {generalError && (
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <span>{generalError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Required Basic Info */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5 pb-1 border-b border-emerald-100 dark:border-emerald-800/60">
              <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{t('মৌলিক তথ্য (বাধ্যতামূলক)', 'Basic Details (Required)')}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {t('পূর্ণ নাম', 'Full Name')} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t('যেমন: মো. আব্দুল করিম', 'e.g. Md. Abdul Karim')}
                    className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border ${
                      errors.name 
                        ? 'border-rose-400 bg-rose-50/20' 
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500'
                    } focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600`}
                  />
                </div>
                {errors.name && <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{errors.name}</p>}
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {t('মোবাইল নম্বর', 'Mobile Number')} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="017XXXXXXXX"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border ${
                      errors.phone 
                        ? 'border-rose-400 bg-rose-50/20' 
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500'
                    } focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600`}
                  />
                </div>
                {errors.phone && <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{errors.phone}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {t('পাসওয়ার্ড', 'Password')} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border ${
                      errors.password 
                        ? 'border-rose-400 bg-rose-50/20' 
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500'
                    } focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {t('পাসওয়ার্ড নিশ্চিত করুন', 'Confirm Password')} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border ${
                      errors.confirmPassword 
                        ? 'border-rose-400 bg-rose-50/20' 
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500'
                    } focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{errors.confirmPassword}</p>}
              </div>

              {/* Preferred Language */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  {t('পছন্দের ভাষা', 'Preferred Language')} *
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="preferredLanguage"
                      value="bn"
                      checked={formData.preferredLanguage === 'bn'}
                      onChange={() => setFormData({ ...formData, preferredLanguage: 'bn' })}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>বাংলা (Bangla - ডিফল্ট)</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="preferredLanguage"
                      value="en"
                      checked={formData.preferredLanguage === 'en'}
                      onChange={() => setFormData({ ...formData, preferredLanguage: 'en' })}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>English</span>
                  </label>
                </div>
              </div>

            </div>
          </div>

          {/* Section 2: Location Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5 pb-1 border-b border-emerald-100 dark:border-emerald-800/60">
              <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{t('ঠিকানা ও অবস্থান (বাধ্যতামূলক)', 'Location Details (Required)')}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Division */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {t('বিভাগ', 'Division')} *
                </label>
                <select
                  value={formData.division}
                  onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                >
                  {DIVISIONS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {language === 'bn' ? d.labelBn : d.labelEn}
                    </option>
                  ))}
                </select>
                {errors.division && <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{errors.division}</p>}
              </div>

              {/* District */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {t('জেলা', 'District')} *
                </label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder={t('যেমন: বগুড়া, রংপুর, কুমিল্লা', 'e.g. Bogura, Rangpur')}
                  className={`w-full px-3.5 py-2.5 text-sm rounded-xl border ${
                    errors.district 
                      ? 'border-rose-400 bg-rose-50/20' 
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500'
                  } focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600`}
                />
                {errors.district && <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{errors.district}</p>}
              </div>

              {/* Upazila */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {t('উপজেলা', 'Upazila')} *
                </label>
                <input
                  type="text"
                  value={formData.upazila}
                  onChange={(e) => setFormData({ ...formData, upazila: e.target.value })}
                  placeholder={t('যেমন: শিবগঞ্জ, সদর', 'e.g. Shibganj, Sadar')}
                  className={`w-full px-3.5 py-2.5 text-sm rounded-xl border ${
                    errors.upazila 
                      ? 'border-rose-400 bg-rose-50/20' 
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500'
                  } focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600`}
                />
                {errors.upazila && <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{errors.upazila}</p>}
              </div>

              {/* Union/Municipality or Village */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {t('ইউনিয়ন/পৌরসভা বা গ্রাম/এলাকা', 'Union/Municipality or Village/Area')} *
                </label>
                <input
                  type="text"
                  value={formData.unionVillage}
                  onChange={(e) => setFormData({ ...formData, unionVillage: e.target.value })}
                  placeholder={t('যেমন: মোকামতলা ইউনিয়ন, গ্রাম: চককানাই', 'e.g. Mokamtola Union, Village: Chokkanai')}
                  className={`w-full px-3.5 py-2.5 text-sm rounded-xl border ${
                    errors.unionVillage 
                      ? 'border-rose-400 bg-rose-50/20' 
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500'
                  } focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600`}
                />
                {errors.unionVillage && <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{errors.unionVillage}</p>}
              </div>

            </div>
          </div>

          {/* Section 3: Optional Additional Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pb-1 border-b border-slate-100 dark:border-slate-800">
              <Tractor className="w-4 h-4 text-slate-400" />
              <span>{t('অতিরিক্ত তথ্য (ঐচ্ছিক)', 'Additional Details (Optional)')}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Optional Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {t('ইমেইল ঠিকানা (যদি থাকে)', 'Email Address (Optional)')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="farmer@example.com"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>
              </div>

              {/* Optional Profile Photo URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {t('প্রোফাইল ছবি (ইউআরএল)', 'Profile Photo URL (Optional)')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Camera className="w-4 h-4" />
                  </div>
                  <input
                    type="url"
                    value={formData.avatar}
                    onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                    placeholder="https://example.com/photo.jpg"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>
              </div>

              {/* Farm Details */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {t('জমির পরিমাণ ও প্রধান ফসল', 'Farm Details & Crops')}
                </label>
                <input
                  type="text"
                  value={formData.farmDetails}
                  onChange={(e) => setFormData({ ...formData, farmDetails: e.target.value })}
                  placeholder={t('যেমন: ৩ বিঘা জমিতে ধান ও টমেটো আবাদ', 'e.g. 3 Bigha land with Rice and Tomato')}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              disabled={isSubmitting}
              icon={<ArrowRight className="w-4 h-4" />}
              iconPosition="right"
            >
              {isSubmitting ? t('নিবন্ধন হচ্ছে...', 'Registering...') : t('নিবন্ধন সম্পন্ন করুন', 'Complete Registration')}
            </Button>
          </div>

        </form>

        {/* Existing account link */}
        <div className="text-center text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          <p>
            {t('ইতোমধ্যে অ্যাকাউন্ট আছে?', 'Already have an account?')}{' '}
            <Link to="/login" className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline">
              {t('লগইন করুন', 'Sign In here')}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};
