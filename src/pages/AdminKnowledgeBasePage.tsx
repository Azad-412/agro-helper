import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import { contentApi, faqsApi } from '../services/api';
import {
  Compass,
  BookOpen,
  Search,
  Filter,
  FileText,
  HelpCircle,
  ExternalLink,
  Plus,
  Eye,
  Calendar,
  Sparkles,
  Download,
  Share2,
  Bookmark,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { Button } from '../components/common/Button';

interface KnowledgeItem {
  id: string;
  titleBn: string;
  categoryBn: string;
  summaryBn: string;
  source: string;
  readTimeMin: number;
  tags: string[];
  viewsCount: number;
  date: string;
}

const DEFAULT_KNOWLEDGE_DOCS: KnowledgeItem[] = [
  {
    id: 'kb-1',
    titleBn: 'বোরো মৌসুমে ধানের রোগ ও পোকা দমনে আধুনিক আইপিএম (IPM) নির্দেশিকা',
    categoryBn: 'বালাই ব্যবস্থাপনা',
    summaryBn: 'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট (BRRI) প্রণীত সমন্বিত বালাই ব্যবস্থাপনা পদ্ধতি: পার্চিং, আলোক ফাঁদ এবং সুষম ইউরিয়া প্রয়োগের মাধ্যমে রাসায়নিক কীটনাশক নির্ভরতা হ্রাস।',
    source: 'BRRI ও DAE এগ্রোনমি উইং',
    readTimeMin: 6,
    tags: ['ধান', 'আইপিএম', 'বোরো', 'BRRI'],
    viewsCount: 1420,
    date: '২০২৬-১১-১০'
  },
  {
    id: 'kb-2',
    titleBn: 'আলু চাষে নাবি ধসা (Late Blight) আগাম সতর্কবার্তা ও প্রতিরোধ বিজ্ঞান',
    categoryBn: 'ফসল সুরক্ষা',
    summaryBn: 'বারির (BARI) কন্দাল ফসল গবেষণা কেন্দ্র কর্তৃক উদ্ভাবিত আধুনিক আবহাওয়া পূর্বাভাসভিত্তিক পূর্বাভাস মডেল ও প্রতিরোধমূলক স্প্রে শিডিউল।',
    source: 'BARI কন্দাল ফসল গবেষণা কেন্দ্র',
    readTimeMin: 8,
    tags: ['আলু', 'নাবি ধসা', 'ছত্রাকনাশক', 'BARI'],
    viewsCount: 2310,
    date: '২০২৬-১১-০৮'
  },
  {
    id: 'kb-3',
    titleBn: 'টমেটো চাষে গ্রিনহাউস ও উন্মুক্ত মাঠে মালচিং প্রযুক্তির ব্যবহার',
    categoryBn: 'উৎপাদন প্রযুক্তি',
    summaryBn: 'প্লাস্টিক মালচিংয়ের মাধ্যমে মাটির আর্দ্রতা সংরক্ষণ, আগাছা দমন ও ফলন ৩০% বৃদ্ধি করার মাঠপর্যায়ের নির্দেশিকা।',
    source: 'হর্টিকালচার উইং, ডিএই',
    readTimeMin: 5,
    tags: ['টমেটো', 'মালচিং', 'সেচ ব্যবস্থাপনা'],
    viewsCount: 890,
    date: '২০২৬-১১-০২'
  },
  {
    id: 'kb-4',
    titleBn: 'মাটির অম্লত্ব (pH) নিয়ন্ত্রণ ও সুষম চুন প্রয়োগ নির্দেশিকা',
    categoryBn: 'মৃত্তিকা পুষ্টি',
    summaryBn: 'উত্তর ও দক্ষিণাঞ্চলের দোআঁশ ও এঁটেল মাটিতে চুন ও জৈব সার প্রয়োগের অনুপাত নির্ধারণ এবং অণুজীব সারের কার্যকারিতা।',
    source: 'মৃত্তিকা সম্পদ উন্নয়ন ইনস্টিটিউট (SRDI)',
    readTimeMin: 7,
    tags: ['মাটি পরীক্ষা', 'pH', 'চুন', 'SRDI'],
    viewsCount: 1150,
    date: '২০২৬-১০-২৮'
  },
  {
    id: 'kb-5',
    titleBn: 'জলবায়ু সহনশীল লবণাক্ততা প্রতিরোধী ধানের জাত ব্যবস্থাপনা (ব্রি ধান ৬৭ ও ৯৭)',
    categoryBn: 'জলবায়ু সহনশীল কৃষি',
    summaryBn: 'উপকূলীয় অঞ্চলে লবণাক্ত পানির আধিক্য সত্ত্বেও হেক্টরপ্রতি ৬-৭ টন ফলন নিশ্চিত করার সেচ ও বীজতলা কৌশল।',
    source: 'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট (BRRI)',
    readTimeMin: 9,
    tags: ['উপকূল', 'লবণাক্ততা', 'ব্রি ধান ৯৭', 'BRRI'],
    viewsCount: 1780,
    date: '২০২৬-১০-১৫'
  }
];

export const AdminKnowledgeBasePage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [items, setItems] = useState<KnowledgeItem[]>(DEFAULT_KNOWLEDGE_DOCS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeItem, setActiveItem] = useState<KnowledgeItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Sync with real backend articles if available
  const loadContentData = async () => {
    setIsLoading(true);
    try {
      const articles = await contentApi.getContents().catch(() => []);
      if (articles && articles.length > 0) {
        const mapped: KnowledgeItem[] = articles.map((a: any) => ({
          id: a.id,
          titleBn: a.titleBn || a.title,
          categoryBn: a.category || 'কৃষি প্রযুক্তি',
          summaryBn: a.summaryBn || a.excerpt || a.content?.substring(0, 160),
          source: a.author || 'AgroHelper কৃষি বিশেষজ্ঞ প্যানেল',
          readTimeMin: 5,
          tags: a.tags || ['কৃষি', 'গবেষণা'],
          viewsCount: a.viewsCount || 100,
          date: a.createdAt?.split('T')[0] || '২০২৬-১১-১৯'
        }));
        setItems([...mapped, ...DEFAULT_KNOWLEDGE_DOCS]);
      }
    } catch {
      // Keep defaults
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadContentData();
  }, []);

  const categories = [
    { id: 'all', nameBn: 'সকল বিষয়', nameEn: 'All Categories' },
    { id: 'বালাই ব্যবস্থাপনা', nameBn: 'বালাই ব্যবস্থাপনা', nameEn: 'Pest Management' },
    { id: 'ফসল সুরক্ষা', nameBn: 'ফসল সুরক্ষা', nameEn: 'Crop Protection' },
    { id: 'উৎপাদন প্রযুক্তি', nameBn: 'উৎপাদন প্রযুক্তি', nameEn: 'Production Technology' },
    { id: 'মৃত্তিকা পুষ্টি', nameBn: 'মৃত্তিকা পুষ্টি', nameEn: 'Soil Nutrition' },
    { id: 'জলবায়ু সহনশীল কৃষি', nameBn: 'জলবায়ু সহনশীল কৃষি', nameEn: 'Climate Resilience' }
  ];

  const filtered = items.filter(it => {
    const matchesSearch = 
      it.titleBn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      it.summaryBn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      it.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
      it.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCat = selectedCategory === 'all' || it.categoryBn === selectedCategory;

    return matchesSearch && matchesCat;
  });

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">

        {/* Header Banner */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <Compass className="w-5 h-5 text-emerald-600" />
              <span>{t('কৃষি গবেষণা ও ডিজিটাল রিপোজিটরি', 'Agricultural Research & Repository')}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">
              {t('নলেজ বেস ও গবেষণা নির্দেশিকা (Knowledge Base)', 'Agricultural Knowledge Base')}
            </h1>
            <p className="text-slate-500 text-xs mt-1">
              {t(
                'BARI, BRRI, DAE এবং কৃষি বিশ্ববিদ্যালয়ের পরীক্ষিত বৈজ্ঞানিক ম্যানুয়াল, রোগ নির্ণয় নির্দেশিকা ও মাঠপরামর্শ।',
                'Verified agronomical manuals, diagnostic field guidelines, and verified scientific literature from BARI, BRRI, and DAE.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadContentData}
              disabled={isLoading}
              icon={<RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
            >
              {t('রিফ্রেশ', 'Refresh')}
            </Button>
            <Link to="/admin/content/new">
              <Button
                variant="primary"
                size="sm"
                icon={<Plus className="w-4 h-4" />}
              >
                {t('নতুন গাইড প্রকাশ করুন', 'Publish Guide')}
              </Button>
            </Link>
          </div>
        </div>

        {/* Search & Topic Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t('কীওয়ার্ড, ফসল বা গবেষণার উৎস লিখে নলেজ বেসে খুঁজুন...', 'Search knowledge base by crop, topic, or institution...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === c.id
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {t(c.nameBn, c.nameEn)}
              </button>
            ))}
          </div>

        </div>

        {/* Articles List / Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    {doc.categoryBn}
                  </span>
                  <div className="flex items-center gap-2">
                    <span>{doc.readTimeMin} {t('মিনিট পড়া', 'min read')}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-mono">
                      <Eye className="w-3 h-3" />
                      {doc.viewsCount}
                    </span>
                  </div>
                </div>

                <h3 className="font-bold text-slate-900 text-base mt-2 leading-snug hover:text-emerald-700 transition-colors">
                  {doc.titleBn}
                </h3>

                <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                  {doc.summaryBn}
                </p>

                <div className="flex flex-wrap gap-1 mt-3">
                  {doc.tags.map((tag, i) => (
                    <span key={i} className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-500 font-medium truncate max-w-[200px]">
                  🏛️ {doc.source}
                </span>

                <button
                  type="button"
                  onClick={() => setActiveItem(doc)}
                  className="font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                >
                  <span>{t('সম্পূর্ণ পড়ুন', 'Read Guide')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-600 font-bold text-sm">{t('কোনো গবেষণা বা গাইড পাওয়া যায়নি।', 'No knowledge guides found.')}</p>
          </div>
        )}

      </div>

      {/* Reader Modal */}
      {activeItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto space-y-4 shadow-xl">
            <div className="border-b border-slate-100 pb-3 flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  {activeItem.categoryBn}
                </span>
                <h2 className="text-xl font-black text-slate-900 mt-2 leading-snug">
                  {activeItem.titleBn}
                </h2>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                  <span>🏛️ {activeItem.source}</span>
                  <span>•</span>
                  <span>{activeItem.date}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="prose prose-sm text-slate-700 text-xs leading-relaxed space-y-3">
              <p className="font-semibold text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-200">
                {activeItem.summaryBn}
              </p>
              <p>
                বাংলাদেশের কৃষি সম্প্রসারণ অধিদপ্তর (DAE) ও সংশ্লিষ্ট গবেষণা প্রতিষ্ঠানসমূহের যৌথ নির্দেশিকায় বলা হয়েছে, মাঠপর্যায়ে রোগ দমনে সঠিক সময়ে সঠিক মাত্রা প্রয়োগ করাই ফসলের স্বাস্থ্য সুরক্ষার মূল চাবিকাঠি। কৃষকদের অপ্রয়োজনীয় রাসায়নিক ব্যবহার পরিহার করে ট্রাইকোডার্মা ও জৈব বালাইনাশকের প্রয়োগ বৃদ্ধির জন্য পরামর্শ প্রদান করা হচ্ছে।
              </p>
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900">
                <h4 className="font-bold text-xs">বিশেষজ্ঞ প্রেসক্রিপশন নোট:</h4>
                <p className="text-[11px] mt-0.5">
                  ফসলে বালাই দমনের পূর্বে নিকটস্থ উপজেলা কৃষি অফিসে অথবা AgroHelper প্ল্যাটফর্মের সার্টিফাইড বিশেষজ্ঞের সঙ্গে পরামর্শ গ্রহণ করুন।
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => showToast(t('লিংক কপি করা হয়েছে', 'Link copied to clipboard'), 'info')}>
                  <Share2 className="w-3.5 h-3.5 mr-1" />
                  {t('শেয়ার', 'Share')}
                </Button>
              </div>
              <Button size="sm" variant="primary" onClick={() => setActiveItem(null)}>
                {t('বন্ধ করুন', 'Close')}
              </Button>
            </div>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
};
