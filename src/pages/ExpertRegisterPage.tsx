import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  Briefcase, 
  Building2, 
  Award, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  FileCheck,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { useToast } from '../components/common/Toast';

const AVAILABLE_CROPS = [
  { id: 'rice', labelBn: 'ধান (Rice)', labelEn: 'Rice (Paddy)' },
  { id: 'tomato', labelBn: 'টমেটো (Tomato)', labelEn: 'Tomato' },
  { id: 'potato', labelBn: 'আলু (Potato)', labelEn: 'Potato' },
  { id: 'wheat', labelBn: 'গম (Wheat)', labelEn: 'Wheat' },
  { id: 'maize', labelBn: 'ভুট্টা (Maize)', labelEn: 'Maize' },
  { id: 'vegetables', labelBn: 'সবজি ফসল (Vegetables)', labelEn: 'Vegetables' },
  { id: 'fruits', labelBn: 'ফলমূল ও উদ্যান (Fruits)', labelEn: 'Fruits & Orchard' }
];

export const ExpertRegisterPage: React.FC = () => {
  const { t } = useLanguage();
  const { registerExpert } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    qualifications: '',
    specialization: '',
    currentRoleOrg: '',
    yearsExperience: 5,
    cropExpertise: ['rice', 'tomato', 'potato'],
    credentials: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);

  const handleCropToggle = (cropLabel: string) => {
    setFormData(prev => ({
      ...prev,
      cropExpertise: prev.cropExpertise.includes(cropLabel)
        ? prev.cropExpertise.filter(c => c !== cropLabel)
        : [...prev.cropExpertise, cropLabel]
    }));
  };

  const validate = () => {
    const errs: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      errs.name = t('পূর্ণ নাম আবশ্যক', 'Full name is required');
    }

    const phoneClean = formData.phone.trim();
    if (!phoneClean) {
      errs.phone = t('মোবাইল নম্বর প্রদান করুন', 'Phone number is required');
    } else if (!/^01[3-9]\d{8}$/.test(phoneClean)) {
      errs.phone = t('সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 018XXXXXXXX)', 'Enter a valid 11-digit mobile number');
    }

    const emailClean = formData.email.trim();
    if (!emailClean) {
      errs.email = t('ইমেইল ঠিকানা দিন', 'Email is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      errs.email = t('সঠিক ইমেইল ফরম্যাট দিন', 'Enter a valid email address');
    }

    if (!formData.password) {
      errs.password = t('পাসওয়ার্ড দিন', 'Password is required');
    } else if (formData.password.length < 6) {
      errs.password = t('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে', 'Password must be at least 6 characters');
    }

    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = t('পাসওয়ার্ড দুটি মিলছে না', 'Passwords do not match');
    }

    if (!formData.qualifications.trim()) {
      errs.qualifications = t('শিক্ষাগত যোগ্যতা উল্লেখ করুন (যেমন: B.Sc / M.Sc / Ph.D in Agriculture)', 'Qualifications required');
    }

    if (!formData.specialization.trim()) {
      errs.specialization = t('বিশেষজ্ঞের ক্ষেত্র উল্লেখ করুন (যেমন: উদ্ভিদ রোগতত্ত্ব / কীটতত্ত্ব)', 'Specialization required');
    }

    if (!formData.currentRoleOrg.trim()) {
      errs.currentRoleOrg = t('বর্তমান পদবি ও প্রতিষ্ঠান উল্লেখ করুন', 'Current role / organization required');
    }

    if (formData.yearsExperience < 0) {
      errs.yearsExperience = t('অভিজ্ঞতার বছর উল্লেখ করুন', 'Experience years required');
    }

    if (formData.cropExpertise.length === 0) {
      errs.cropExpertise = t('কমপক্ষে একটি ফসলে দক্ষতা নির্বাচন করুন', 'Select at least one crop expertise');
    }

    if (!formData.credentials.trim()) {
      errs.credentials = t('রেজিস্ট্রেশন নম্বর বা প্রাসঙ্গিক প্রশংসাপত্র উল্লেখ করুন', 'Credentials / Registration details required');
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await registerExpert({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
        qualifications: formData.qualifications,
        specialization: formData.specialization,
        currentRoleOrg: formData.currentRoleOrg,
        yearsExperience: Number(formData.yearsExperience) || 0,
        cropExpertise: formData.cropExpertise,
        credentials: formData.credentials
      });

      showToast(
        t(
          'বিশেষজ্ঞ আবেদন সফলভাবে গৃহীত হয়েছে! আপনার অ্যাকাউন্টটি যাচাইকরণ প্রক্রিয়াধীন (Pending Verification)।',
          'Application submitted successfully! Your account is Pending Verification.'
        ),
        'success'
      );
      navigate('/dashboard/expert');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'বিশেষজ্ঞ আবেদন সম্পন্ন করা যায়নি।';
      setGeneralError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-blue-50/40 via-white to-slate-50 min-h-[90vh]">
      <div className="max-w-2xl mx-auto bg-white p-6 sm:p-10 rounded-3xl shadow-xl border border-slate-200/90 space-y-7">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-600/30 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-7 h-7" />
            </div>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t('কৃষি বিশেষজ্ঞ হিসেবে আবেদন', 'Agricultural Expert Application')}
          </h1>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {t(
              'আপনার বৈজ্ঞানিক অভিজ্ঞতা দিয়ে প্রান্তিক কৃষকদের সেবা দিন। নিবন্ধন শেষে অ্যাডমিন কর্তৃক যাচাই সম্পন্ন হওয়ার পরই পরামর্শ কেস প্রদান করা যাবে।',
              'Join our expert advisory network. Accounts undergo administrative verification before case assignments.'
            )}
          </p>
        </div>

        {/* Verification Notice Banner */}
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="font-bold block">
              {t('যাচাইকরণ সংক্রান্ত নিয়মাবলী (Pending Verification Notice):', 'Important Verification Notice:')}
            </strong>
            <p className="leading-relaxed">
              {t(
                'নিবন্ধন সম্পন্ন হলে আপনার স্ট্যাটাস হবে "যাচাইকরণ প্রক্রিয়াধীন" (Pending Verification)। আপনি প্রোফাইল ব্যবস্থাপনা করতে পারবেন, তবে কৃষকের আসল কেস পর্যবেক্ষণ ও অনুমোদন করতে অ্যাডমিন কর্তৃক যাচাই সম্পন্ন হওয়া আবশ্যক।',
                'Upon registration, your account status is set to "Pending Verification". You may manage your profile, but cannot claim or approve real consultation cases until administrative audit.'
              )}
            </p>
          </div>
        </div>

        {generalError && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{generalError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Identity & Credentials */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1.5 pb-1 border-b border-blue-100">
              <User className="w-4 h-4 text-blue-600" />
              <span>{t('ব্যক্তিগত ও যোগাযোগ তথ্য', 'Personal & Contact Information')}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('পূর্ণ নাম ও সম্মানসূচক পদবি', 'Full Name & Honorific')} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t('যেমন: ড. মো. আসাদুজ্জামান', 'e.g. Dr. Md. Asaduzzaman')}
                    className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border ${
                      errors.name ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                    } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600`}
                  />
                </div>
                {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('মোবাইল নম্বর', 'Phone Number')} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="018XXXXXXXX"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border ${
                      errors.phone ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                    } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600`}
                  />
                </div>
                {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('অফিসিয়াল / প্রাতিষ্ঠানিক ইমেইল', 'Official Email')} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="expert@example.com"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border ${
                      errors.email ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                    } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600`}
                  />
                </div>
                {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
              </div>

              {/* Years Experience */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('অভিজ্ঞতার বছর', 'Years of Experience')} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Clock className="w-4 h-4" />
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={formData.yearsExperience}
                    onChange={(e) => setFormData({ ...formData, yearsExperience: parseInt(e.target.value) || 0 })}
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                {errors.yearsExperience && <p className="text-xs text-rose-600 mt-1">{errors.yearsExperience}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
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
                      errors.password ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                    } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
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
                      errors.confirmPassword ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                    } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-xs text-rose-600 mt-1">{errors.confirmPassword}</p>}
              </div>

            </div>
          </div>

          {/* Section 2: Qualifications & Specialization */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1.5 pb-1 border-b border-blue-100">
              <Award className="w-4 h-4 text-blue-600" />
              <span>{t('পেশাগত যোগ্যতা ও বিশেষজ্ঞ ক্ষেত্র', 'Professional Qualifications & Specialization')}</span>
            </h3>

            <div className="space-y-4">
              
              {/* Qualifications */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('শিক্ষাগত যোগ্যতা (Qualifications)', 'Educational Qualifications')} *
                </label>
                <input
                  type="text"
                  value={formData.qualifications}
                  onChange={(e) => setFormData({ ...formData, qualifications: e.target.value })}
                  placeholder={t('যেমন: বিএসসি (কৃষি), এমএস (উদ্ভিদ রোগতত্ত্ব) / Ph.D', 'e.g. B.Sc. Ag (Hons), M.S. in Plant Pathology')}
                  className={`w-full px-3.5 py-2.5 text-sm rounded-xl border ${
                    errors.qualifications ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                  } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600`}
                />
                {errors.qualifications && <p className="text-xs text-rose-600 mt-1">{errors.qualifications}</p>}
              </div>

              {/* Specialization */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('বিশেষজ্ঞ ক্ষেত্র / বিশেষত্ব (Specialization)', 'Specialization')} *
                </label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  placeholder={t('যেমন: ছত্রাকজনিত রোগ, সমন্বিত বালাই ব্যবস্থাপনা (IPM), কন্দজাত ফসল', 'e.g. Fungal Pathology, Integrated Pest Management (IPM)')}
                  className={`w-full px-3.5 py-2.5 text-sm rounded-xl border ${
                    errors.specialization ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                  } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600`}
                />
                {errors.specialization && <p className="text-xs text-rose-600 mt-1">{errors.specialization}</p>}
              </div>

              {/* Current Role / Organization */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('বর্তমান পদবি ও প্রতিষ্ঠান (Current Role / Organization)', 'Current Role / Organization')} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={formData.currentRoleOrg}
                    onChange={(e) => setFormData({ ...formData, currentRoleOrg: e.target.value })}
                    placeholder={t('যেমন: সহকারী অধ্যাপক / কৃষি সম্প্রসারণ কর্মকর্তা / উদ্ভিদবিদ', 'e.g. Agronomist / Extension Officer')}
                    className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border ${
                      errors.currentRoleOrg ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                    } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600`}
                  />
                </div>
                {errors.currentRoleOrg && <p className="text-xs text-rose-600 mt-1">{errors.currentRoleOrg}</p>}
              </div>

              {/* Crop Expertise Multi-Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t('যেসব ফসলে বিশেষ পারদর্শিতা রয়েছে (Crop Expertise)', 'Crop Expertise')} *
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_CROPS.map((crop) => {
                    const isSelected = formData.cropExpertise.includes(crop.id);
                    return (
                      <button
                        key={crop.id}
                        type="button"
                        onClick={() => handleCropToggle(crop.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {crop.labelBn}
                      </button>
                    );
                  })}
                </div>
                {errors.cropExpertise && <p className="text-xs text-rose-600 mt-1">{errors.cropExpertise}</p>}
              </div>

              {/* Relevant Credentials */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('প্রাসঙ্গিক সনদ বা রেজিস্ট্রেশন বিবরণ (Relevant Credentials)', 'Relevant Credentials / Reg Details')} *
                </label>
                <textarea
                  rows={2}
                  value={formData.credentials}
                  onChange={(e) => setFormData({ ...formData, credentials: e.target.value })}
                  placeholder={t('যেমন: প্রাতিষ্ঠানিক আইডি নং, প্রফেশনাল মেম্বারশিপ নম্বর অথবা প্রাসঙ্গিক সনদ সংক্রান্ত তথ্য', 'e.g. Institutional ID, Membership Reg No, or Certification reference')}
                  className={`w-full px-3.5 py-2.5 text-sm rounded-xl border ${
                    errors.credentials ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                  } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600`}
                />
                {errors.credentials && <p className="text-xs text-rose-600 mt-1">{errors.credentials}</p>}
              </div>

            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="secondary"
              fullWidth
              size="lg"
              disabled={isSubmitting}
              icon={<ArrowRight className="w-4 h-4" />}
              iconPosition="right"
            >
              {isSubmitting ? t('আবেদন জমা হচ্ছে...', 'Submitting Application...') : t('বিশেষজ্ঞ আবেদন জমা দিন', 'Submit Expert Application')}
            </Button>
          </div>

        </form>

        {/* Existing account link */}
        <div className="text-center text-xs text-slate-600 pt-2 border-t border-slate-100">
          <p>
            {t('ইতোমধ্যে অ্যাকাউন্ট আছে?', 'Already have an account?')}{' '}
            <Link to="/login" className="font-bold text-blue-700 hover:underline">
              {t('লগইন করুন', 'Sign In here')}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};
