import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { contentApi, cropsApi, faqsApi } from '../services/api';
import {
  BookOpen,
  Search,
  Bookmark,
  BookmarkCheck,
  Layers,
  Bug,
  Compass,
  Droplets,
  Sparkles,
  Calendar,
  Eye,
  Share2,
  Printer,
  ChevronRight,
  RefreshCw,
  X,
  Tag,
  CheckCircle2,
  Clock,
  HelpCircle,
  ExternalLink,
  Info,
  ShieldCheck,
  Sprout
} from 'lucide-react';

export const FarmerKnowledgeBasePage: React.FC = () => {
  const { language } = useLanguage();
  const { isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isBn = language === 'bn';

  // Navigation tab from query/hash
  const [activeTab, setActiveTab] = useState<'home' | 'crops' | 'diseases' | 'pests' | 'soil' | 'storage' | 'bookmarks' | 'faqs'>('home');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'crops') setActiveTab('crops');
    else if (tabParam === 'diseases') setActiveTab('diseases');
    else if (tabParam === 'pests') setActiveTab('pests');
    else if (tabParam === 'soil') setActiveTab('soil');
    else if (tabParam === 'storage') setActiveTab('storage');
    else if (tabParam === 'bookmarks') setActiveTab('bookmarks');
    else if (tabParam === 'faqs') setActiveTab('faqs');
  }, [location]);

  // Data states
  const [articles, setArticles] = useState<any[]>([]);
  const [crops, setCrops] = useState<any[]>([]);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [bookmarkedArticles, setBookmarkedArticles] = useState<any[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<boolean>(true);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Selected Article for Reading Modal
  const [selectedArticle, setSelectedArticle] = useState<any | null>(null);
  const [selectedCrop, setSelectedCrop] = useState<any | null>(null);

  // Fetch published articles, crops, and bookmarks
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [articlesRes, cropsRes, bookmarksRes, faqsRes] = await Promise.all([
        contentApi.getContents({ status: 'published' }),
        cropsApi.getCrops(),
        contentApi.getMyBookmarks().catch(() => []),
        faqsApi.getFaqs({ targetRole: 'farmer' }).catch(() => [])
      ]);

      const artList = Array.isArray(articlesRes) ? articlesRes : [];
      const cropList = Array.isArray(cropsRes) ? cropsRes : [];
      const bmList = Array.isArray(bookmarksRes) ? bookmarksRes : [];
      const faqList = Array.isArray(faqsRes) ? faqsRes : [];

      setArticles(artList);
      setCrops(cropList);
      setBookmarkedArticles(bmList);
      setFaqs(faqList);

      const bmSet = new Set<string>(bmList.map((b: any) => b.id));
      setBookmarkedIds(bmSet);
    } catch (err) {
      console.error('Failed to load knowledge base data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle Toggle Bookmark
  const handleToggleBookmark = async (articleId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const res = await contentApi.toggleBookmark(articleId);
      if (res.bookmarked) {
        setBookmarkedIds(prev => new Set(prev).add(articleId));
        // Add to bookmarkedArticles if found in articles
        const art = articles.find(a => a.id === articleId);
        if (art) setBookmarkedArticles(prev => [art, ...prev]);
      } else {
        setBookmarkedIds(prev => {
          const next = new Set(prev);
          next.delete(articleId);
          return next;
        });
        setBookmarkedArticles(prev => prev.filter(b => b.id !== articleId));
      }
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    }
  };

  // Filtered Articles for Knowledge Base Home
  const filteredArticles = useMemo(() => {
    return articles.filter(art => {
      if (categoryFilter !== 'all' && art.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = art.title?.toLowerCase().includes(q) || art.titleBn?.toLowerCase().includes(q);
        const excerptMatch = art.excerpt?.toLowerCase().includes(q) || art.summaryBn?.toLowerCase().includes(q);
        const authorMatch = art.author?.toLowerCase().includes(q);
        if (!titleMatch && !excerptMatch && !authorMatch) return false;
      }
      return true;
    });
  }, [articles, categoryFilter, searchQuery]);

  // Filtered Crops for Crop Library
  const filteredCrops = useMemo(() => {
    return crops.filter(c => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const bnMatch = c.name_bn?.toLowerCase().includes(q) || c.nameBn?.toLowerCase().includes(q);
        const enMatch = c.name_en?.toLowerCase().includes(q) || c.nameEn?.toLowerCase().includes(q);
        const seasonMatch = c.season?.toLowerCase().includes(q);
        if (!bnMatch && !enMatch && !seasonMatch) return false;
      }
      return true;
    });
  }, [crops, searchQuery]);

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
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <BookOpen className="w-3.5 h-3.5" />
                {isBn ? 'কৃষি জ্ঞানকোষ ও তথ্যভাণ্ডার' : 'Agricultural Knowledge Base'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <Sprout className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              {isBn ? 'কৃষি প্রযুক্তি, রোগবালাই ও ফসল পরিচর্যা গাইড' : 'Crop Guides, Pest Management & Modern Tech'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {isBn 
                ? 'অনুমোদিত ফসল নির্দেশিকা, রোগ নির্ণয় সহায়িকা এবং আধুনিক কৃষি সেবা প্রযুক্তি।'
                : 'Approved agricultural guides, disease diagnostics, and modern farm management practices.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('bookmarks')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 shadow-sm transition-all"
            >
              <Bookmark className="w-4 h-4 text-emerald-600" />
              <span>{isBn ? 'সংরক্ষিত আর্টিকেল' : 'Saved Articles'}</span>
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">
                {bookmarkedArticles.length}
              </span>
            </button>
            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-600 transition-all"
              title={isBn ? 'রিফ্রেশ' : 'Refresh'}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 scrollbar-none border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('home')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'home'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isBn ? 'জ্ঞানভান্ডার হোম' : 'Knowledge Home'}
          </button>
          <button
            onClick={() => setActiveTab('crops')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'crops'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-500" />
              {isBn ? 'ফসল লাইব্রেরি' : 'Crop Library'}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('diseases')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'diseases'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Bug className="w-4 h-4 text-rose-500" />
              {isBn ? 'রোগ ও বালাই গাইড' : 'Disease Guide'}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('soil')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'soil'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-amber-500" />
              {isBn ? 'মাটি, সার ও সেচ' : 'Soil & Irrigation'}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('storage')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'storage'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-sky-500" />
              {isBn ? 'আধুনিক প্রযুক্তি ও সংরক্ষণ' : 'Modern Farming'}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'bookmarks'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Bookmark className="w-4 h-4 text-emerald-600" />
              {isBn ? 'সংরক্ষিত আর্টিকেল' : 'Saved'}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('faqs')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'faqs'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-indigo-500" />
              {isBn ? 'সাধারণ প্রশ্নোত্তর (FAQ)' : 'FAQ'}
            </span>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* SEARCH BAR */}
      {/* ==================================================================== */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isBn ? 'ফসল, রোগবালাই, সার বা পরিচর্যা পদ্ধতি লিখে খুঁজুন...' : 'Search articles, crops, disease management...'}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
          />
        </div>

        {activeTab === 'home' && (
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none text-slate-700 dark:text-slate-300"
          >
            <option value="all">{isBn ? 'সকল ক্যাটাগরি' : 'All Categories'}</option>
            <option value="crop-guide">{isBn ? 'ফসল পরিচর্যা গাইড' : 'Crop Guide'}</option>
            <option value="pest-disease">{isBn ? 'রোগ ও পোকামাকড়' : 'Pest & Disease'}</option>
            <option value="fertilizer-soil">{isBn ? 'সার ও মাটি' : 'Soil & Fertilizer'}</option>
            <option value="modern-tech">{isBn ? 'আধুনিক প্রযুক্তি' : 'Modern Tech'}</option>
          </select>
        )}
      </div>

      {/* ==================================================================== */}
      {/* 1. KNOWLEDGE HOME & EDUCATIONAL ARTICLES */}
      {/* ==================================================================== */}
      {activeTab === 'home' && (
        <div className="space-y-6">
          {/* Quick Categories Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div
              onClick={() => setActiveTab('crops')}
              className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 cursor-pointer transition-all shadow-sm group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">{isBn ? 'ফসল সহায়িকা' : 'Crop Catalog'}</h3>
              <span className="text-[10px] text-slate-400">{crops.length} {isBn ? 'টি ফসল' : 'crops listed'}</span>
            </div>

            <div
              onClick={() => setActiveTab('diseases')}
              className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-rose-500 cursor-pointer transition-all shadow-sm group"
            >
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                <Bug className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">{isBn ? 'রোগ ও বালাই' : 'Disease & Pests'}</h3>
              <span className="text-[10px] text-slate-400">{isBn ? 'আইপিএম ও প্রতিরোধ' : 'IPM Solutions'}</span>
            </div>

            <div
              onClick={() => setActiveTab('soil')}
              className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 cursor-pointer transition-all shadow-sm group"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                <Droplets className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">{isBn ? 'সার ও সেচ নির্দেশিকা' : 'Soil & Nutrients'}</h3>
              <span className="text-[10px] text-slate-400">{isBn ? 'সঠিক মাত্রা নির্ধারণ' : 'Dosage Guides'}</span>
            </div>

            <div
              onClick={() => setActiveTab('storage')}
              className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-500 cursor-pointer transition-all shadow-sm group"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">{isBn ? 'আধুনিক প্রযুক্তি' : 'Modern Farming'}</h3>
              <span className="text-[10px] text-slate-400">{isBn ? 'সংরক্ষণ ও যন্ত্র' : 'Storage & Tech'}</span>
            </div>
          </div>

          {/* Articles Grid */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              {isBn ? `কৃষি পরামর্শ ও প্রবন্ধ (${filteredArticles.length})` : `Published Advisory Articles (${filteredArticles.length})`}
            </h2>

            {filteredArticles.length === 0 ? (
              <div className="p-12 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  {isBn ? 'কোনো প্রবন্ধ পাওয়া যায়নি' : 'No articles found'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {isBn ? 'অন্য কোনো বিষয় লিখে অনুসন্ধান করুন।' : 'Try searching for other keywords.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredArticles.map(art => {
                  const isBookmarked = bookmarkedIds.has(art.id);

                  return (
                    <div
                      key={art.id}
                      onClick={() => setSelectedArticle(art)}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        {art.imageUrl ? (
                          <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-800">
                            <img src={art.imageUrl} alt={art.title} className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" />
                            <button
                              onClick={(e) => handleToggleBookmark(art.id, e)}
                              className="absolute top-3 right-3 p-2 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm text-slate-600 dark:text-slate-300 hover:text-emerald-600 shadow-sm transition-all"
                            >
                              {isBookmarked ? <BookmarkCheck className="w-4 h-4 text-emerald-600" /> : <Bookmark className="w-4 h-4" />}
                            </button>
                          </div>
                        ) : (
                          <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                              {art.category}
                            </span>
                            <button
                              onClick={(e) => handleToggleBookmark(art.id, e)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 transition-all"
                            >
                              {isBookmarked ? <BookmarkCheck className="w-4 h-4 text-emerald-600" /> : <Bookmark className="w-4 h-4" />}
                            </button>
                          </div>
                        )}

                        <div className="p-5">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 hover:text-emerald-600 transition-colors">
                            {art.titleBn || art.title}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                            {art.summaryBn || art.excerpt || art.content?.slice(0, 120)}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 dark:border-slate-800/60 mt-auto">
                        <span className="truncate max-w-[150px]">{art.author}</span>
                        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                          <span>{isBn ? 'পড়ুন' : 'Read'}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 2. CROP LIBRARY TAB */}
      {/* ==================================================================== */}
      {activeTab === 'crops' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-600" />
            {isBn ? `বাংলাদেশের প্রধান ফসল তালিকা (${filteredCrops.length})` : `Major Agricultural Crops (${filteredCrops.length})`}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCrops.map(crop => (
              <div
                key={crop.id}
                onClick={() => setSelectedCrop(crop)}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-emerald-500 hover:shadow-sm cursor-pointer transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    {crop.image_url || crop.imageUrl ? (
                      <img src={crop.image_url || crop.imageUrl} alt="" className="w-12 h-12 rounded-xl object-cover border" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-bold">
                        <Sprout className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {crop.name_bn || crop.nameBn}
                      </h3>
                      <span className="text-xs text-slate-400 italic">
                        {crop.scientific_name || crop.scientificName || crop.name_en}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <div>
                      <span className="text-slate-400">{isBn ? 'উৎপাদন মৌসুম: ' : 'Season: '}</span>
                      <span className="font-semibold">{crop.season || (isBn ? 'রবি / খরিফ' : 'Rabi / Kharif')}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">{isBn ? 'উপযোগী মাটি: ' : 'Soil: '}</span>
                      <span>{crop.ideal_soil || crop.idealSoil || (isBn ? 'দোআঁশ ও বেলে দোআঁশ' : 'Loamy')}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                    {isBn ? 'সম্পূর্ণ পরিচর্যা নির্দেশিকা' : 'View Full Guide'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 3. DISEASE & PEST GUIDES TAB */}
      {/* ==================================================================== */}
      {(activeTab === 'diseases' || activeTab === 'pests') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Bug className="w-4 h-4 text-rose-500" />
            {isBn ? 'ফসলের প্রধান রোগবালাই ও বালাই দমন নির্দেশিকা' : 'Crop Disease & Pest Management Guide'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl border border-rose-100 dark:border-rose-900/40 bg-rose-50/30 dark:bg-rose-950/20">
              <span className="text-xs font-bold text-rose-700 dark:text-rose-400 block mb-1">
                🥔 {isBn ? 'আলুর লেট ব্লাইট (Late Blight) বা মড়ক রোগ' : 'Potato Late Blight Disease'}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isBn 
                  ? 'লক্ষণ: পাতার প্রান্তে জলছাপের মতো দাগ ও ভেজা কুয়াশায় সাদা তুলার মতো ছত্রাক। প্রতিকার: কুয়াশাচ্ছন্ন আবহাওয়ায় আগাম ম্যানকোজেব জাতীয় ছত্রাকনাশক স্প্রে করুন। জমিতে পানি জমতে দেবেন না।'
                  : 'Symptoms: Water-soaked spots on leaves with white fungal growth in fog. Control: Preventive spray of Mancozeb and improve drainage.'}
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-amber-100 dark:border-amber-900/40 bg-amber-50/30 dark:bg-amber-950/20">
              <span className="text-xs font-bold text-amber-700 dark:text-amber-400 block mb-1">
                🌾 {isBn ? 'ধানের মাজরা পোকা ও পাতা মোড়ানো পোকা' : 'Paddy Stem Borer & Leaf Folder'}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isBn 
                  ? 'লক্ষণ: কুশি অবস্থায় মরা ডিগ ও শীষ বের হলে সাদা শীষ। প্রতিকার: জমিতে ডালপালা বা বাঁশের কঞ্চি পুঁতে পার্চিং করুন। আলোর ফাঁদ ব্যবহার করে পোকা দমন করুন।'
                  : 'Symptoms: Dead heart in vegetative stage and white head in heading stage. Control: Perching with bamboo branches and light traps.'}
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/30 dark:bg-blue-950/20">
              <span className="text-xs font-bold text-blue-700 dark:text-blue-400 block mb-1">
                🍅 {isBn ? 'টমেটোর ডাল পোড়া ও ব্যাক্টেরিয়াল উইল্ট' : 'Tomato Early Blight & Bacterial Wilt'}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isBn 
                  ? 'লক্ষণ: সম্পূর্ণ তাজা গাছ হঠাৎ ঢলে পড়ে মারা যায়। প্রতিকার: রোগমুক্ত বীজতলার চারা রোপণ ও কপার অক্সিক্লোরাইড স্প্রে।'
                  : 'Symptoms: Sudden wilting of green plants. Control: Use disease-free seedlings and Copper Oxychloride application.'}
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/30 dark:bg-emerald-950/20">
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 block mb-1">
                🌽 {isBn ? 'ভুট্টার ফল আর্মিওয়ার্ম (Fall Armyworm)' : 'Maize Fall Armyworm'}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isBn 
                  ? 'লক্ষণ: কচি পাতার মাঝখানে করাত দিয়ে কাটার মতো দাগ ও মল। প্রতিকার: ফেরোমন ফাঁদ স্থাপন ও ভোরবেলায় অনুমোদিত বায়োপেস্টিসাইড প্রয়োগ।'
                  : 'Symptoms: Window-pane feeding marks in whorl. Control: Pheromone traps and targeted biological sprays.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 4. SOIL, IRRIGATION & MODERN FARMING TABS */}
      {/* ==================================================================== */}
      {(activeTab === 'soil' || activeTab === 'storage') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-600" />
            {isBn ? 'আধুনিক কৃষি সেবা, সার প্রয়োগ ও ফসল সংরক্ষণ প্রযুক্তি' : 'Modern Agriculture, Fertilizer & Post-Harvest Storage'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span className="font-bold text-xs text-emerald-600 block mb-1">
                🌱 {isBn ? 'সুষম সার প্রয়োগের নিয়ম' : 'Balanced Fertilizer Dosing'}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isBn 
                  ? 'মাটি পরীক্ষা করে নাইট্রোজেন, ফসফরাস, পটাশ ও সালফার সঠিক মাত্রায় প্রয়োগ করুন। ইউরিয়া সার কিস্তিতে উপরিপ্রয়োগ করুন।'
                  : 'Apply NPK and Zinc based on soil test results. Broadcast Urea in split applications.'}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span className="font-bold text-xs text-sky-600 block mb-1">
                💧 {isBn ? 'পানি সাশ্রয়ী এডব্লিউডি (AWD) সেচ' : 'Alternate Wetting & Drying (AWD)'}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isBn 
                  ? 'ধানের জমিতে প্লাস্টিক পাইপ বসিয়ে পর্যবেক্ষণ করুন। পাইপের পানি মাটির ৫-৭ সেমি নিচে নামলে পুনরায় সেচ দিন।'
                  : 'Use perforated PVC pipes in paddy fields. Irrigate only when water level drops 5-7 cm below surface.'}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span className="font-bold text-xs text-amber-600 block mb-1">
                🌾 {isBn ? 'হারমেটিক ব্যাগে খাদ্যশস্য সংরক্ষণ' : 'Hermetic Storage Bags'}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isBn 
                  ? 'বীজ ও খাদ্যশস্য ১২% এর কম আর্দ্রতায় শুকিয়ে বায়ুরোধী হারমেটিক বা কোকুন ব্যাগে রাখুন। পোকা ও আর্দ্রতা থেকে সুরক্ষিত থাকে।'
                  : 'Dry grains to below 12% moisture. Store in airtight hermetic bags to prevent mold and insect attack.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 5. SAVED ARTICLES (BOOKMARKS) TAB */}
      {/* ==================================================================== */}
      {activeTab === 'bookmarks' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-emerald-600" />
            {isBn ? `আমার সংরক্ষিত আর্টিকেল (${bookmarkedArticles.length})` : `My Saved Articles (${bookmarkedArticles.length})`}
          </h2>

          {bookmarkedArticles.length === 0 ? (
            <div className="p-12 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl">
              <Bookmark className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                {isBn ? 'কোনো আর্টিকেল বুকমার্ক করা হয়নি' : 'No saved articles'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {isBn ? 'পছন্দের আর্টিকেলে বুকমার্ক আইকনে ক্লিক করে সংরক্ষণ করুন।' : 'Click the bookmark icon on any article to save it for quick reference.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookmarkedArticles.map(art => (
                <div
                  key={art.id}
                  onClick={() => setSelectedArticle(art)}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500 cursor-pointer transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-[10px] font-bold text-emerald-600 uppercase">
                        {art.category}
                      </span>
                      <button
                        onClick={(e) => handleToggleBookmark(art.id, e)}
                        className="p-1 text-emerald-600 hover:text-rose-500"
                        title={isBn ? 'বুকমার্ক সরান' : 'Remove bookmark'}
                      >
                        <BookmarkCheck className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                      {art.titleBn || art.title}
                    </h3>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                      {art.summaryBn || art.excerpt}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                    <span>{art.author}</span>
                    <span className="text-emerald-600 font-semibold">{isBn ? 'পড়ুন' : 'Read'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* 6. FAQS TAB */}
      {/* ==================================================================== */}
      {activeTab === 'faqs' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-emerald-600" />
            {isBn ? 'কৃষকদের সাধারণ প্রশ্নোত্তর (FAQ)' : 'Frequently Asked Questions (FAQ)'}
          </h2>

          <div className="space-y-3">
            {faqs.map(faq => (
              <div
                key={faq.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-xs"
              >
                <h3 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center font-bold text-[10px]">Q</span>
                  {faq.question_bn || faq.questionBn || faq.question_en}
                </h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-7">
                  {faq.answer_bn || faq.answerBn || faq.answer_en}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ARTICLE READER MODAL */}
      {/* ==================================================================== */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {selectedArticle.category}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleBookmark(selectedArticle.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600"
                  title={isBn ? 'বুকমার্ক' : 'Bookmark'}
                >
                  {bookmarkedIds.has(selectedArticle.id) ? <BookmarkCheck className="w-5 h-5 text-emerald-600" /> : <Bookmark className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="py-4 space-y-4">
              {selectedArticle.imageUrl && (
                <img
                  src={selectedArticle.imageUrl}
                  alt=""
                  className="w-full h-64 rounded-2xl object-cover border border-slate-100 dark:border-slate-800"
                />
              )}

              <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                {selectedArticle.titleBn || selectedArticle.title}
              </h2>

              <div className="flex items-center gap-4 text-xs text-slate-400 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span>{isBn ? 'লেখক: ' : 'Author: '} {selectedArticle.author}</span>
                <span>{new Date(selectedArticle.createdAt).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                {selectedArticle.viewsCount !== undefined && (
                  <span>{selectedArticle.viewsCount} {isBn ? 'বার পঠিত' : 'views'}</span>
                )}
              </div>

              <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line space-y-3">
                {selectedArticle.contentBn || selectedArticle.content}
              </div>

              {selectedArticle.tags && selectedArticle.tags.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 flex-wrap">
                  <Tag className="w-3.5 h-3.5 text-slate-400" />
                  {selectedArticle.tags.map((t: string) => (
                    <span key={t} className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setSelectedArticle(null)}
                className="px-4 py-2 text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 rounded-xl transition-all"
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CROP DETAILS MODAL */}
      {selectedCrop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sprout className="w-5 h-5 text-emerald-600" />
                {selectedCrop.name_bn || selectedCrop.nameBn} ({selectedCrop.name_en || selectedCrop.nameEn})
              </h2>
              <button
                onClick={() => setSelectedCrop(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs text-slate-700 dark:text-slate-300">
              {selectedCrop.scientific_name && (
                <div className="italic text-slate-400">
                  {isBn ? 'বৈজ্ঞানিক নাম:' : 'Scientific Name:'} {selectedCrop.scientific_name}
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                <span className="font-bold block mb-1 text-slate-800 dark:text-slate-200">
                  {isBn ? 'উপযোগী মৌসুম ও আবহাওয়া:' : 'Season & Weather:'}
                </span>
                <p>{selectedCrop.season || (isBn ? 'সাধারণ কৃষি মৌসুম' : 'General Season')}</p>
              </div>

              {selectedCrop.ideal_soil && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="font-bold block mb-1 text-slate-800 dark:text-slate-200">
                    {isBn ? 'মাটি ও জমি তৈরি:' : 'Soil & Land Prep:'}
                  </span>
                  <p>{selectedCrop.ideal_soil}</p>
                </div>
              )}

              {selectedCrop.irrigation && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="font-bold block mb-1 text-slate-800 dark:text-slate-200">
                    {isBn ? 'সেচ ব্যবস্থাপনা:' : 'Irrigation Advice:'}
                  </span>
                  <p>{selectedCrop.irrigation}</p>
                </div>
              )}

              {selectedCrop.fertilizer && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="font-bold block mb-1 text-slate-800 dark:text-slate-200">
                    {isBn ? 'সার প্রয়োগ নির্দেশিকা:' : 'Fertilizer Application:'}
                  </span>
                  <p>{selectedCrop.fertilizer}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setSelectedCrop(null)}
                className="px-4 py-2 text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 rounded-xl transition-all"
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerKnowledgeBasePage;
