import React, { useState } from 'react';
import {
  HelpCircle,
  Search,
  ChevronDown,
  Camera,
  Sparkles,
  ShieldCheck,
  FileText,
  PhoneCall
} from 'lucide-react';
import { FAQ_DATA, FaqItem } from '../data/faqData';
import { useLanguage } from '../context/LanguageContext';
import { PageHeader } from '../components/common/PageHeader';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';

export const FaqPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');

  const categories = [
    { id: 'all', labelBn: 'সকল প্রশ্ন', labelEn: 'All Questions' },
    { id: 'general', labelBn: 'সাধারণ তথ্য', labelEn: 'General' },
    { id: 'ai', labelBn: 'এআই বিশ্লেষণ', labelEn: 'AI Analysis' },
    { id: 'photo', labelBn: 'ছবি তোলার নিয়ম', labelEn: 'Photography' },
    { id: 'expert', labelBn: 'বিশেষজ্ঞ প্যানেল', labelEn: 'Expert Panel' },
    { id: 'cost', labelBn: 'খরচ ও সেবা', labelEn: 'Pricing' }
  ];

  const filteredFaqs = FAQ_DATA.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      item.questionBn.toLowerCase().includes(query) ||
      item.questionEn.toLowerCase().includes(query) ||
      item.answerBn.toLowerCase().includes(query) ||
      item.answerEn.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  const toggleAccordion = (id: string) => {
    setOpenFaqId(openFaqId === id ? null : id);
  };

  return (
    <div className="bg-[#fcfdfa] dark:bg-[#0a1114] min-h-screen transition-colors duration-200">
      
      {/* Unified Page Header */}
      <PageHeader
        badge={t('সহায়তা ও প্রশ্নোত্তর কেন্দ্র', 'Help Center & FAQ')}
        badgeIcon={<HelpCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
        title={t('আপনার সকল প্রশ্নের উত্তর', 'Frequently Asked Questions')}
        description={t(
          'AgroHelper প্ল্যাটফর্ম ব্যবহার, ছবির সঠিক নিয়ম, এআই বিশ্লেষণ ও বিশেষজ্ঞ পরামর্শ সংক্রান্ত বহুল জিজ্ঞাসিত প্রশ্নসমূহ।',
          'Find detailed answers on photography guidelines, preliminary AI screening, care plans, and verified expert consultations.'
        )}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16 space-y-8 sm:space-y-10">

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('যেকোনো প্রশ্ন বা বিষয় লিখে খুঁজুন...', 'Search by question or keywords...')}
            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs sm:text-sm text-slate-900 dark:text-white shadow-2xs placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-emerald-600 text-white shadow-2xs font-bold'
                  : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {t(cat.labelBn, cat.labelEn)}
            </button>
          ))}
        </div>

        {/* Accordions */}
        <div className="space-y-3">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;

              return (
                <div
                  key={faq.id}
                  className={`bg-white dark:bg-slate-900/90 rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen 
                      ? 'border-emerald-500 dark:border-emerald-500 shadow-2xs' 
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleAccordion(faq.id)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-snug">
                      {t(faq.questionBn, faq.questionEn)}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-emerald-600 dark:text-emerald-400' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                      {t(faq.answerBn, faq.answerEn)}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
              <HelpCircle className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('কোনো উত্তর পাওয়া যায়নি। অনুগ্রহ করে অন্য শব্দ দিয়ে খুঁজুন।', 'No questions matched your search query.')}
              </p>
            </div>
          )}
        </div>

        {/* Need More Help Contact Banner */}
        <div className="p-6 sm:p-7 rounded-2xl sm:rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
              {t('আপনার প্রশ্নের উত্তর খুঁজে পাননি?', 'Still have questions?')}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {t('আমাদের সাথে সরাসরি যোগাযোগ করুন বা জাতীয় কৃষি কল সেন্টারে ফোন দিন।', 'Reach out to our agronomist support desk directly.')}
            </p>
          </div>
          <Link to="/contact">
            <Button variant="primary" size="sm" className="whitespace-nowrap">
              {t('যোগাযোগ ফর্ম →', 'Contact Form →')}
            </Button>
          </Link>
        </div>

      </div>

    </div>
  );
};
