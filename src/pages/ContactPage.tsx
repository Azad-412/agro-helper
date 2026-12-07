import React, { useState } from 'react';
import { 
  PhoneCall, 
  Mail, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  ShieldCheck,
  Building,
  HelpCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Button } from '../components/common/Button';
import { PageHeader } from '../components/common/PageHeader';
import { useToast } from '../components/common/Toast';

export const ContactPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    subject: 'crop_advice',
    message: ''
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const errs: { [key: string]: string } = {};
    if (!formData.name.trim()) errs.name = t('আপনার নাম লিখুন', 'Name is required');
    if (!formData.phone.trim()) errs.phone = t('মোবাইল নম্বর লিখুন', 'Phone number is required');
    if (!formData.message.trim()) errs.message = t('বার্তা বা সমস্যার বিবরণ লিখুন', 'Message is required');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    showToast(t('আপনার বার্তা সফলভাবে গ্রহণ করা হয়েছে। শীঘ্রই একজন প্রতিনিধি যোগাযোগ করবেন।', 'Message received successfully! An agronomist representative will contact you.'), 'success');
    setFormData({ name: '', phone: '', subject: 'crop_advice', message: '' });
  };

  const offices = [
    {
      titleBn: 'প্রধান সমন্বয় কেন্দ্র (ঢাকা)',
      titleEn: 'Main Coordination Center (Dhaka)',
      addressBn: 'খামারবাড়ি রোড, ফার্মগেট, তেজগাঁও, ঢাকা-১২১৫',
      addressEn: 'Khamarbari Road, Farmgate, Tejgaon, Dhaka-1215',
      phone: '+৮৮০২-৯১১২৩৪৫',
      email: 'contact@agrohelper.bd'
    },
    {
      titleBn: 'উত্তরবঙ্গ আঞ্চলিক ফিল্ড হাব (বগুড়া)',
      titleEn: 'Northern Field Hub (Bogura)',
      addressBn: 'কৃষি ভবন রোড, মাটিডালী, বগুড়া সদর, বগুড়া-৫৮০০',
      addressEn: 'Krishi Bhaban Road, Matidali, Bogura-5800',
      phone: '+৮৮০৫১-৬৭৮৯০',
      email: 'bogura@agrohelper.bd'
    },
    {
      titleBn: 'কৃষি গবেষণা নেটওয়ার্ক ডেস্ক (ময়মনসিংহ)',
      titleEn: 'Agri Research Desk (Mymensingh)',
      addressBn: 'বিশ্ববিদ্যালয় রোড, ময়মনসিংহ সদর, ময়মনসিংহ-২২০২',
      addressEn: 'University Road, Mymensingh-2202',
      phone: '+৮৮০৯১-৫৫৬৭৮',
      email: 'mymensingh@agrohelper.bd'
    }
  ];

  return (
    <div className="bg-[#fcfdfa] dark:bg-[#0a1114] text-slate-800 dark:text-slate-100 min-h-screen transition-colors duration-200">
      
      {/* Unified Page Header */}
      <PageHeader
        badge={t('যোগাযোগ ও কৃষক সহায়তা', 'Contact & Farmer Support')}
        badgeIcon={<PhoneCall className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
        title={t('আমরা কৃষকের পাশে আছি সার্বক্ষণিক', "We Are Here For Bangladesh's Farmers")}
        description={t(
          'যেকোনো ফসলি সমস্যা, প্রযুক্তিগত সহায়তা বা অংশীদারিত্বের জন্য আমাদের সাথে যোগাযোগ করুন।',
          'Reach out for immediate crop diagnosis inquiries, platform onboarding, or institutional partnerships.'
        )}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-12 space-y-8 sm:space-y-10">
        
        {/* Emergency Callout Banner */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-900 to-slate-900 dark:from-emerald-950 dark:via-slate-900 dark:to-slate-950 rounded-2xl sm:rounded-3xl p-5 sm:p-7 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 border border-emerald-700/30">
          <div className="flex items-center gap-3.5 sm:gap-4 text-center md:text-left">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <PhoneCall className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold">
                {t('জরুরি জাতীয় কৃষি কল সেন্টার: ১৬১২৩', 'National Agricultural Helpline: 16123')}
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm mt-0.5">
                {t('যে কোনো মোবাইল অপারেটর থেকে সরাসরি কৃষি কর্মকর্তার সাথে কথা বলুন (টোল-ফ্রি)', 'Dial directly from any mobile network to talk to an on-duty agronomist (Toll-Free).')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 tracking-wider">১৬১২৩</span>
          </div>
        </div>

        {/* Contact Form + Regional Offices Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Form (7 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900/80 p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-2xs border border-slate-200/90 dark:border-slate-800 space-y-5">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {t('সরাসরি বার্তা পাঠান', 'Send Us a Direct Message')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                {t('নিচের ফর্মটি পূরণ করুন, আমাদের প্রতিনিধি দ্রুততম সময়ে যোগাযোগ করবেন।', 'Fill out the form below and an agronomist will respond promptly.')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('আপনার নাম', 'Your Name')} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t('উদা: মো. আব্দুল করিম', 'e.g. Md. Abdul Karim')}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all dark:bg-slate-800 dark:text-white ${
                      errors.name 
                        ? 'border-rose-300 dark:border-rose-500 bg-rose-50/50 dark:bg-rose-950/20' 
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-500'
                    }`}
                  />
                  {errors.name && <p className="text-[11px] text-rose-500 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('মোবাইল নম্বর', 'Phone Number')} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="01XXXXXXXXX"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all dark:bg-slate-800 dark:text-white ${
                      errors.phone 
                        ? 'border-rose-300 dark:border-rose-500 bg-rose-50/50 dark:bg-rose-950/20' 
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-500'
                    }`}
                  />
                  {errors.phone && <p className="text-[11px] text-rose-500 mt-1">{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('যোগাযোগের বিষয়', 'Inquiry Topic')}
                </label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-500"
                >
                  <option value="crop_advice">{t('ফসলের রোগ বা সমস্যা সংক্রান্ত', 'Crop Disease & Care Inquiries')}</option>
                  <option value="expert_join">{t('বিশেষজ্ঞ হিসেবে যোগদান বা নিবন্ধন', 'Specialist Application Inquiry')}</option>
                  <option value="tech_support">{t('প্ল্যাটফর্ম ব্যবহার বা কারিগরি সহায়তা', 'Platform Technical Support')}</option>
                  <option value="partnership">{t('প্রাতিষ্ঠানিক বা গবেষণা অংশীদারিত্ব', 'Institutional / Research Partnership')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('আপনার বার্তা বা সমস্যার বিবরণ', 'Detailed Message')} <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={t('আপনার এলাকা, আক্রান্ত ফসল এবং সমস্যার বিস্তারিত বিবরণ লিখুন...', 'Describe your crop symptoms, farm location, or general questions...')}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all dark:bg-slate-800 dark:text-white ${
                    errors.message 
                      ? 'border-rose-300 dark:border-rose-500 bg-rose-50/50 dark:bg-rose-950/20' 
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-500'
                  }`}
                />
                {errors.message && <p className="text-[11px] text-rose-500 mt-1">{errors.message}</p>}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                icon={<Send className="w-4 h-4" />}
                iconPosition="right"
              >
                {t('বার্তা পাঠান', 'Send Message')}
              </Button>
            </form>
          </div>

          {/* Regional Information (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t('আঞ্চলিক সমন্বয় কেন্দ্রসমূহ', 'Regional Coordination Hubs')}
            </h3>

            {offices.map((office, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900/80 p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                    <Building className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                    {t(office.titleBn, office.titleEn)}
                  </h4>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2 leading-relaxed">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{t(office.addressBn, office.addressEn)}</span>
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  <span>{office.phone}</span>
                  <span>{office.email}</span>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
};
