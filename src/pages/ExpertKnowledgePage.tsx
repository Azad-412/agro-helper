/**
 * AgroHelper — Expert Agricultural Knowledge Base & IPM (Module 5)
 * Route: /dashboard/expert/knowledge/*
 */

import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import {
  BookOpen,
  Search,
  Bug,
  Sprout,
  ShieldCheck,
  Sparkles,
  Bookmark,
  Layers,
  ChevronRight,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';

interface DiseaseItem {
  id: string;
  nameBn: string;
  nameEn: string;
  pathogen: string;
  crop: string;
  category: 'fungal' | 'bacterial' | 'viral' | 'pest';
  symptomsBn: string;
  biologicalControlBn: string;
  chemicalControlBn: string;
  preventionBn: string;
}

const KNOWLEDGE_DISEASES: DiseaseItem[] = [
  {
    id: 'dis-01',
    nameBn: 'ধানের ব্লাস্ট রোগ',
    nameEn: 'Rice Blast',
    pathogen: 'Magnaporthe oryzae (Pyricularia grisea)',
    crop: 'ধান',
    category: 'fungal',
    symptomsBn: 'পাতায় ছোট চোখের আকৃতির ধূসর দাগ যার কিনারা বাদামি। পরবর্তীতে গিট ও শীষ আক্রান্ত হয়ে চিটা হয়ে যায়।',
    biologicalControlBn: 'ট্রাইকোডার্মা দিয়ে বীজ শোধন এবং সুষম পটাশ সার ব্যবহার। জমিতে পরিমিত পানি সংরক্ষণ।',
    chemicalControlBn: 'ট্রাইসাইক্লাজল ৭৫ ডব্লিউপি (০.৭৫ গ্রাম/লি.) অথবা আইসোপ্রোথিওলেন ৪০ ইসি (১.৫ মিলি/লি.) স্প্রে।',
    preventionBn: 'সহনশীল জাত (যেমন: ব্রি ধান২৮ এড়িয়ে ব্রি ধান৮৯/৯২) চাষ এবং অতিরিক্ত ইউরিয়া সার পরিহার।'
  },
  {
    id: 'dis-02',
    nameBn: 'আলুর নাবি ধসা (লেট ব্লাইট)',
    nameEn: 'Late Blight of Potato',
    pathogen: 'Phytophthora infestans',
    crop: 'আলু',
    category: 'fungal',
    symptomsBn: 'পাতার কিনারায় ভেজা বাদামি-কালো দাগ। মেঘলা ও কুয়াশাচ্ছন্ন আবহাওয়ায় পুরো পাতা দ্রুত পচে দুর্গন্ধ ছড়ায়।',
    biologicalControlBn: 'আক্রান্ত পাতা তুলে ধ্বংস করা এবং স্প্রিংকলার সেচ বন্ধ রাখা। গোড়ার মাটি শুকনো রাখা।',
    chemicalControlBn: 'ম্যানকোজেব + মেটাল্যাক্সিল (২ গ্রাম/লি.) অথবা সাইমোক্সানিল + ম্যানকোজেব (২.৫ গ্রাম/লি.) স্প্রে।',
    preventionBn: 'রোগমুক্ত কোল্ডস্টোরেজ বীজ ব্যবহার ও ট্রাইকোডার্মা দিয়ে বীজ আলু শোধন।'
  },
  {
    id: 'dis-03',
    nameBn: 'বেগুনের ডগা ও ফল ছিদ্রকারী পোকা',
    nameEn: 'Brinjal Shoot and Fruit Borer',
    pathogen: 'Leucinodes orbonalis',
    crop: 'বেগুন',
    category: 'pest',
    symptomsBn: 'কচি ডগা ছিদ্র করে ভেতরে প্রবেশ করায় ডগা নুয়ে পড়ে শুকিয়ে যায়। পরে ফলে ছিদ্র করে বিষ্ঠা ত্যাগ করে।',
    biologicalControlBn: 'ফেরোমোন ফাঁদ স্থাপন (বিঘা প্রতি ৮-১০টি), পরজীবী বোলতা ট্রাইকোগ্রামা অবমুক্তকরণ। আক্রান্ত ডগা কাটা।',
    chemicalControlBn: 'স্পিনোস্যাড ৪৫ এসসি (০.৪ মিলি/লি.) অথবা ফ্লুবেনডিয়ামাইড (০.৫ মিলি/লি.) ৭ দিন অন্তর স্প্রে।',
    preventionBn: 'বিটি বেগুন জাত চাষ এবং ক্ষেতের আশপাশ আগাছামুক্ত রাখা।'
  },
  {
    id: 'dis-04',
    nameBn: 'ধানের বাদামি ঘাসফড়িং (বিপিএইচ)',
    nameEn: 'Brown Planthopper (BPH)',
    pathogen: 'Nilaparvata lugens',
    crop: 'ধান',
    category: 'pest',
    symptomsBn: 'গাছের গোড়ায় দলবদ্ধভাবে রস চুষে খায়। জমি দ্রুত শুকিয়ে খড়ের মতো হয়ে যায় ("হপার বার্ন")।',
    biologicalControlBn: 'জমির পানি ৪-৫ দিন শুকিয়ে রাখা (বিকল্প ভিজানো ও শুকানো - AWD)। মাকড়সা ও ড্যামসেলফ্লাই সংরক্ষণ।',
    chemicalControlBn: 'পাইমেট্রোজিন ৫০ ডব্লিউডিজি (০.৬ গ্রাম/লি.) অথবা ডাইনোটেফিউরান ২০ এসজি (০.৭৫ গ্রাম/লি.) গোড়ায় স্প্রে।',
    preventionBn: 'ইউরিয়া সারের অতিরিক্ত মাত্রা পরিহার এবং ১০ হাত পর পর ১ হাত আলো চলাচলের পথ (বিলি কাটার নিয়ম) রাখা।'
  },
  {
    id: 'dis-05',
    nameBn: 'টমেটোর ব্যাকটেরিয়াজনিত ঢলে পড়া',
    nameEn: 'Bacterial Wilt of Tomato',
    pathogen: 'Ralstonia solanacearum',
    crop: 'টমেটো',
    category: 'bacterial',
    symptomsBn: 'গাছ সবুজ অবস্থাতেই হঠাৎ নেতিয়ে পড়ে এবং দ্রুত মারা যায়। কাণ্ড কাটলে পানিতে ঘোলাটে ব্যাকটেরিয়াল উজিং দেখা যায়।',
    biologicalControlBn: 'জমি সৌরকরণ (Soil solarization), ব্লিচিং পাউডার প্রয়োগ এবং চুন দিয়ে মাটির অম্লতা সংশোধন।',
    chemicalControlBn: 'কপার হাইড্রোক্সাইড (২ গ্রাম/লি.) গাছের গোড়ায় স্প্রে/ড্রেনচিং করা।',
    preventionBn: 'বন্য বেগুন (Solanum torvum) এর সাথে গ্রাফটিং করা চারা রোপণ ও ফসল পর্যায় অবলম্বন।'
  }
];

export const ExpertKnowledgePage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') || 'diseases';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [inspectedDisease, setInspectedDisease] = useState<DiseaseItem | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('agrohelper_expert_kb_bookmarks');
      return saved ? JSON.parse(saved) : ['dis-01'];
    } catch {
      return ['dis-01'];
    }
  });

  const toggleBookmark = (id: string) => {
    setBookmarkedIds(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      localStorage.setItem('agrohelper_expert_kb_bookmarks', JSON.stringify(next));
      showToast(next.includes(id) ? t('বুকমার্কে যুক্ত করা হয়েছে।', 'Bookmarked.') : t('বুকমার্ক থেকে অপসারিত।', 'Removed from bookmarks.'), 'info');
      return next;
    });
  };

  const filteredDiseases = useMemo(() => {
    return KNOWLEDGE_DISEASES.filter(d => {
      if (activeTab === 'bookmarks' && !bookmarkedIds.includes(d.id)) return false;
      if (selectedCategory !== 'all' && d.category !== selectedCategory) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const nameMatch = d.nameBn.toLowerCase().includes(q) || d.nameEn.toLowerCase().includes(q);
        const cropMatch = d.crop.toLowerCase().includes(q);
        const pathMatch = d.pathogen.toLowerCase().includes(q);
        if (!nameMatch && !cropMatch && !pathMatch) return false;
      }
      return true;
    });
  }, [activeTab, bookmarkedIds, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t('মডিউল ৫: কৃষি জ্ঞানভান্ডার ও IPM নির্দেশিকা', 'Module 5: Agricultural Knowledge Base')}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {t('কৃষি জ্ঞানভান্ডার ও বালাই দমন নির্দেশিকা', 'Agricultural Knowledge & IPM Library')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t('ফসলের রোগবালাই, জীবাণু শনাক্তকরণ, সমন্বিত বালাই ব্যবস্থাপনা (IPM) ও অনুমোদিত বালাইনাশক রেফারেন্স।', 'Scientific diagnostic profiles, causal pathogens, biological IPM tactics, and chemical control doses.')}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <button
          onClick={() => setSearchParams({ tab: 'diseases' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'diseases'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Bug className="w-3.5 h-3.5" />
          <span>{t('রোগ ও বালাই লাইব্রেরি', 'Disease & Pest Library')}</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'crops' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'crops'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Sprout className="w-3.5 h-3.5" />
          <span>{t('ফসল এগ্রোনমি গাইড', 'Crop Agronomy Guide')}</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'diagnosis' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'diagnosis'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{t('রোগ নির্ণয় ও IPM পদ্ধতি', 'Diagnosis & IPM Tactics')}</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'treatment' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'treatment'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t('কীটনাশক ও সার নির্দেশিকা', 'Pesticide & Fertilizer')}</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'bookmarks' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'bookmarks'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>{t('সংরক্ষিত বুকমার্কস', 'Bookmarks')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'bookmarks' ? 'bg-rose-800 text-rose-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {bookmarkedIds.length}
          </span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={t('রোগের নাম, জীবাণু বা ফসল দিয়ে সার্চ করুন...', 'Search disease, causal agent or crop...')}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          className="px-3 py-2 text-xs rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 outline-none cursor-pointer w-full md:w-auto"
        >
          <option value="all">{t('সকল ক্যাটাগরি', 'All Pathogens')}</option>
          <option value="fungal">{t('ছত্রাকজনিত (Fungal)', 'Fungal')}</option>
          <option value="bacterial">{t('ব্যাকটেরিয়াজনিত (Bacterial)', 'Bacterial')}</option>
          <option value="viral">{t('ভাইরাসজনিত (Viral)', 'Viral')}</option>
          <option value="pest">{t('পোকামাকড় (Insect Pest)', 'Insect Pests')}</option>
        </select>
      </div>

      {/* Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDiseases.map(dis => {
          const isSaved = bookmarkedIds.includes(dis.id);

          return (
            <div
              key={dis.id}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-all shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                    {dis.crop}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(dis.id)}
                    className="text-slate-400 hover:text-rose-500 cursor-pointer p-1"
                    title={isSaved ? 'বুকমার্ক মুছুন' : 'বুকমার্ক করুন'}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                  </button>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-0.5">{dis.nameBn}</h3>
                <p className="text-[11px] text-slate-400 italic mb-2">{dis.nameEn} ({dis.pathogen})</p>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs space-y-1.5 mb-3">
                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-300">লক্ষণ: </span>
                    <span className="text-slate-600 dark:text-slate-400 line-clamp-2 text-[11px]">{dis.symptomsBn}</span>
                  </div>
                  <div>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">জৈবিক দমন: </span>
                    <span className="text-slate-600 dark:text-slate-400 line-clamp-2 text-[11px]">{dis.biologicalControlBn}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Button
                  size="sm"
                  onClick={() => setInspectedDisease(dis)}
                  className="w-full text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white py-1.5"
                >
                  <Eye className="w-3.5 h-3.5 mr-1" />
                  {t('সম্পূর্ণ নির্দেশিকা পড়ুন', 'Read IPM Guide')}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: FULL DISEASE PROFILE */}
      {inspectedDisease && (
        <Modal
          isOpen={!!inspectedDisease}
          onClose={() => setInspectedDisease(null)}
          title={`${inspectedDisease.nameBn} — সমন্বিত বালাই ব্যবস্থাপনা নির্দেশিকা`}
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
              <h3 className="text-base font-black text-blue-900 dark:text-blue-100">{inspectedDisease.nameBn}</h3>
              <p className="text-xs text-blue-700 dark:text-blue-300 font-mono italic mt-0.5">
                {inspectedDisease.nameEn} • {inspectedDisease.pathogen}
              </p>
              <span className="inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border">
                আক্রান্ত ফসল: {inspectedDisease.crop}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-1">
                  <Info className="w-4 h-4 text-blue-600" />
                  <span>মাঠের প্রধান লক্ষণসমূহ (Symptoms):</span>
                </h4>
                <p className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed">
                  {inspectedDisease.symptomsBn}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 mb-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>জৈবিক ও প্রাকৃতিক দমন কৌশল (Biological IPM):</span>
                </h4>
                <p className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 leading-relaxed border border-emerald-200 dark:border-emerald-800">
                  {inspectedDisease.biologicalControlBn}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>অনুমোদিত রাসায়নিক প্রতিকার ও মাত্রা (Chemical Control):</span>
                </h4>
                <p className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 leading-relaxed border border-rose-200 dark:border-rose-800 font-medium">
                  {inspectedDisease.chemicalControlBn}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  <span>ভবিষ্যৎ প্রতিরোধমূলক সতর্কতা (Preventive Cultural Practices):</span>
                </h4>
                <p className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed">
                  {inspectedDisease.preventionBn}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t">
              <Button size="sm" onClick={() => setInspectedDisease(null)}>
                {t('বন্ধ করুন', 'Close')}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ExpertKnowledgePage;
