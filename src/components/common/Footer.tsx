import React from 'react';
import { Link } from 'react-router-dom';
import {
  PhoneCall,
  Mail,
  MapPin,
  Shield,
  Heart
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  const socialLinks = [
    {
      name: 'Facebook',
      href: 'https://facebook.com',
      ariaLabel: t('ফেসবুক পেজ (Facebook)', 'AgroHelper Facebook Page'),
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      )
    },
    {
      name: 'YouTube',
      href: 'https://youtube.com',
      ariaLabel: t('ইউটিউব চ্যানেল (YouTube)', 'AgroHelper YouTube Channel'),
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      )
    },
    {
      name: 'LinkedIn',
      href: 'https://linkedin.com',
      ariaLabel: t('লিঙ্কডইন প্রোফাইল (LinkedIn)', 'AgroHelper LinkedIn Profile'),
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      )
    },
    {
      name: 'WhatsApp',
      href: 'https://wa.me/8801700000001',
      ariaLabel: t('হোয়াটসঅ্যাপ সহায়তা (WhatsApp)', 'AgroHelper WhatsApp Support'),
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
        </svg>
      )
    }
  ];

  return (
    <footer className="bg-slate-900 text-slate-300 pt-8 sm:pt-10 md:pt-12 pb-8 sm:pb-10 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Info Banner - Sleek & Integrated Helpline */}
        <div className="bg-gradient-to-r from-emerald-900/60 via-slate-800/80 to-emerald-950/60 rounded-2xl p-4 sm:p-5 md:p-6 mb-8 sm:mb-9 border border-emerald-500/20 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
          <div className="flex items-center gap-3.5 sm:gap-4 text-center md:text-left">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <PhoneCall className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-base sm:text-lg">
                {t('জরুরি কৃষি হেল্পলাইন ও সহায়তা কেন্দ্র', 'Emergency Agricultural Helpline & Support')}
              </h4>
              <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
                {t('সরাসরি জাতীয় কৃষি কল সেন্টারে কথা বলুন (টোল-ফ্রি)', 'National agricultural extension call center (Toll-free)')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tracking-wider font-mono">
              ১৬১২৩
            </span>
            <span className="text-xs bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/30 font-medium">
              {t('সকাল ৭টা - রাত ৮টা', '7 AM - 8 PM')}
            </span>
          </div>
        </div>

        {/* Main Columns Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-8 sm:pb-9 border-b border-slate-800">

          {/* Brand Col (2 cols on lg) */}
          <div className="sm:col-span-2 lg:col-span-2 space-y-3.5">
            <div className="flex items-center">
              <Logo size="md" showText={true} linkTo="/" className="text-white" />
            </div>

            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-sm font-normal">
              {t(
                'AgroHelper হলো বাংলাদেশের কৃষকদের জন্য আধুনিক স্মার্ট কৃষি পরামর্শক। ছবি ও উপসর্গের প্রাথমিক এআই বিশ্লেষণ এবং যাচাইকৃত কৃষি বিজ্ঞানীদের সরাসরি তত্ত্বাবধানে সঠিক সময়ে সঠিক সমাধান।',
                'AgroHelper is a smart agricultural consultation platform tailored for Bangladeshi farmers, fusing rapid preliminary AI symptom checks with verified agronomic scientist care plans.'
              )}
            </p>

            {/* Real Social Media Brand Icons */}
            <div className="pt-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                {t('আমাদের সাথে যুক্ত থাকুন:', 'Follow Our Community:')}
              </span>
              <div className="flex items-center gap-2.5">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.ariaLabel}
                    title={social.name}
                    className="w-9 h-9 rounded-xl bg-slate-800/90 hover:bg-emerald-600 text-slate-300 hover:text-white border border-slate-700/80 hover:border-emerald-500 flex items-center justify-center transition-all duration-200 shadow-2xs hover:shadow-emerald-900/40 hover:-translate-y-0.5 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-emerald-400/50"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="text-white font-bold text-xs tracking-wider uppercase mb-3.5">
              {t('দ্রুত লিঙ্ক', 'Quick Links')}
            </h5>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to="/" className="text-slate-400 hover:text-emerald-400 transition-colors">
                  {t('হোম পেজ', 'Home')}
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-slate-400 hover:text-emerald-400 transition-colors">
                  {t('আমাদের সেবা', 'Our Services')}
                </Link>
              </li>
              <li>
                <Link to="/crops" className="text-slate-400 hover:text-emerald-400 transition-colors">
                  {t('ফসলের তালিকা', 'Supported Crops')}
                </Link>
              </li>
              <li>
                <Link to="/experts" className="text-slate-400 hover:text-emerald-400 transition-colors">
                  {t('বিশেষজ্ঞদের তালিকা', 'Verified Experts')}
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="text-slate-400 hover:text-emerald-400 transition-colors">
                  {t('কীভাবে কাজ করে', 'How It Works')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-400 hover:text-emerald-400 transition-colors">
                  {t('যোগাযোগ', 'Contact')}
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-400 hover:text-emerald-400 transition-colors">
                  {t('আমাদের পরিচিতি', 'About AgroHelper')}
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-slate-400 hover:text-emerald-400 transition-colors">
                  {t('প্রশ্নোত্তর ও সহায়তা', 'FAQ & Support')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h5 className="text-white font-bold text-xs tracking-wider uppercase mb-3.5">
              {t('সেবাসমূহ', 'Services')}
            </h5>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to="/services" className="flex items-center gap-1.5 text-slate-400 hover:text-emerald-400 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>{t('ছবি দেখে এআই বিশ্লেষণ', 'Preliminary AI Scan')}</span>
                </Link>
              </li>
              <li>
                <Link to="/services" className="flex items-center gap-1.5 text-slate-400 hover:text-emerald-400 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>{t('ফসল পরিচর্যা পরিকল্পনা', 'Crop Care Plan')}</span>
                </Link>
              </li>
              <li>
                <Link to="/crops" className="flex items-center gap-1.5 text-slate-400 hover:text-emerald-400 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>{t('ধান, টমেটো, আলু সহ ৮+ ফসল', 'Rice, Tomato & 8+ Crops')}</span>
                </Link>
              </li>
              <li>
                <Link to="/services" className="flex items-center gap-1.5 text-slate-400 hover:text-emerald-400 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>{t('বালাইনাশক নির্দেশিকা', 'Safe Pesticide Guide')}</span>
                </Link>
              </li>
              <li>
                <Link to="/services" className="flex items-center gap-1.5 text-slate-400 hover:text-emerald-400 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>{t('আবহাওয়া ও রোগ সতর্কতা', 'Weather Alerts')}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h5 className="text-white font-bold text-xs tracking-wider uppercase mb-3.5">
              {t('যোগাযোগ ও সহায়তা', 'Contact & Help')}
            </h5>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li className="flex items-start gap-2 text-slate-400">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{t('ফার্মগেট, খামারবাড়ি রোড, ঢাকা-১২১৫', 'Khamarbari Road, Farmgate, Dhaka')}</span>
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-mono text-xs">support@agrohelper.bd</span>
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs text-slate-400">{t('নিরাপদ কৃষি তথ্য', 'Verified Agri Data')}</span>
              </li>
              <li className="pt-1.5">
                <Link
                  to="/contact"
                  className="inline-flex items-center text-xs font-bold text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                >
                  {t('যোগাযোগ ফর্ম পূরণ করুন →', 'Fill Contact Form →')}
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 sm:pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <span>© 2026 AgroHelper.</span>
            <span>{t('সর্বস্বত্ব সংরক্ষিত।', 'All rights reserved.')}</span>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <Link to="/about" className="hover:text-slate-400 transition-colors">
              {t('গোপনীয়তা নীতি', 'Privacy Policy')}
            </Link>
            <Link to="/about" className="hover:text-slate-400 transition-colors">
              {t('ব্যবহারের শর্তাবলী', 'Terms of Service')}
            </Link>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <span>{t('বাংলাদেশ', 'Bangladesh')}</span>
              <Heart className="w-3 h-3 text-rose-500 fill-rose-500 inline" />
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
};
