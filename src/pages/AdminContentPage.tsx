import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import { AdminContent, ContentCategory, ContentStatus } from '../types/content';
import {
  getContents,
  saveContents,
  getContentById,
  addContent,
  updateContent,
  updateContentStatus,
  deleteContent,
  incrementContentViews,
  CONTENT_CATEGORY_LABELS_BN,
  CONTENT_STATUS_LABELS_BN
} from '../services/contentStorage';
import { getCrops } from '../services/cropStorage';
import {
  FileText,
  Plus,
  Search,
  Filter,
  RotateCcw,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  ChevronRight,
  ArrowLeft,
  X,
  Check,
  Calendar,
  User,
  Tag,
  Sprout,
  Send,
  AlertTriangle,
  BookOpen,
  TrendingUp
} from 'lucide-react';
import { Button } from '../components/common/Button';

// Convert English digits to Bengali numerals
const toBnDigits = (num: number | string): string => {
  return num.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

// Format date into human-readable Bengali
const formatBanglaDate = (isoString?: string): string => {
  if (!isoString) return 'অপ্রকাশিত';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const monthsBn = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];
    const day = toBnDigits(d.getDate());
    const month = monthsBn[d.getMonth()];
    const year = toBnDigits(d.getFullYear());
    return `${day} ${month} ${year}`;
  } catch {
    return isoString;
  }
};

export const AdminContentPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const { id: paramContentId } = useParams<{ id?: string }>();

  // Determine sub-views
  const isNewView = location.pathname.endsWith('/new');
  const isEditView = location.pathname.endsWith('/edit');
  const isDetailView = !isNewView && !isEditView && Boolean(paramContentId);

  // Storage states
  const [contents, setContents] = useState<AdminContent[]>([]);
  const [cropsList, setCropsList] = useState<{ id: string; nameBn: string }[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ContentCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ContentStatus>(() => {
    if (location.pathname.endsWith('/articles')) return 'published';
    return 'all';
  });

  // Selected for Details / Actions
  const [selectedContent, setSelectedContent] = useState<AdminContent | null>(null);
  const [deleteConfirmContent, setDeleteConfirmContent] = useState<AdminContent | null>(null);
  const [statusModalContent, setStatusModalContent] = useState<AdminContent | null>(null);

  // Form State for Create / Edit
  const [formId, setFormId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<ContentCategory>('farming-guide');
  const [formShortDesc, setFormShortDesc] = useState('');
  const [formFullContent, setFormFullContent] = useState('');
  const [formCoverImage, setFormCoverImage] = useState('');
  const [formRelatedCropId, setFormRelatedCropId] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formAuthorName, setFormAuthorName] = useState('আজাদ (সিস্টেম অ্যাডমিন)');
  const [formAuthorRole, setFormAuthorRole] = useState('কৃষি কনটেন্ট সম্পাদক');
  const [formStatus, setFormStatus] = useState<ContentStatus>('published');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync with URL sub-routes
  useEffect(() => {
    if (location.pathname.endsWith('/advice')) {
      setCategoryFilter('advisory');
    } else if (location.pathname.endsWith('/articles')) {
      setCategoryFilter('farming-guide');
    }
  }, [location.pathname]);

  // Load Content & Crops
  useEffect(() => {
    const loaded = getContents();
    setContents(loaded);
    const loadedCrops = getCrops();
    setCropsList(loadedCrops.map(c => ({ id: c.id, nameBn: c.nameBn })));
  }, [refreshTrigger]);

  // Handle URL param selection
  useEffect(() => {
    if (paramContentId) {
      const match = contents.find(c => c.id === paramContentId);
      if (match) {
        setSelectedContent(match);
        incrementContentViews(match.id);
        if (isEditView) {
          populateForm(match);
        }
      }
    } else {
      setSelectedContent(null);
    }
  }, [paramContentId, contents, isEditView]);

  const populateForm = (c: AdminContent) => {
    setFormId(c.id);
    setFormTitle(c.title);
    setFormCategory(c.category);
    setFormShortDesc(c.shortDesc);
    setFormFullContent(c.fullContent);
    setFormCoverImage(c.coverImage);
    setFormRelatedCropId(c.relatedCropId || '');
    setFormTags(c.tags.join(', '));
    setFormAuthorName(c.authorName);
    setFormAuthorRole(c.authorRole);
    setFormStatus(c.status);
  };

  const resetForm = () => {
    setFormId(null);
    setFormTitle('');
    setFormCategory('farming-guide');
    setFormShortDesc('');
    setFormFullContent('');
    setFormCoverImage('https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=800&q=80');
    setFormRelatedCropId(cropsList[0]?.id || '');
    setFormTags('চাষাবাদ, কৃষি পরামর্শ, এগ্রোহেল্পার');
    setFormAuthorName('আজাদ (সিস্টেম অ্যাডমিন)');
    setFormAuthorRole('কৃষি কনটেন্ট সম্পাদক');
    setFormStatus('published');
  };

  const handleOpenCreate = () => {
    resetForm();
    navigate('/admin/content/new');
  };

  // Submit Content Form
  const handleSubmitContentForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      showToast('কনটেন্টের শিরোনাম প্রদান করুন।', 'error');
      return;
    }
    if (!formFullContent.trim()) {
      showToast('বিস্তারিত কনটেন্ট লিখুন।', 'error');
      return;
    }

    setIsSubmitting(true);
    const relatedCrop = cropsList.find(c => c.id === formRelatedCropId);
    const tagsArray = formTags.split(',').map(t => t.trim()).filter(Boolean);

    try {
      if (formId) {
        // Update
        updateContent(formId, {
          title: formTitle.trim(),
          category: formCategory,
          shortDesc: formShortDesc.trim() || formFullContent.slice(0, 120) + '...',
          fullContent: formFullContent.trim(),
          coverImage: formCoverImage.trim() || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
          relatedCropId: formRelatedCropId || undefined,
          relatedCropName: relatedCrop?.nameBn || undefined,
          tags: tagsArray.length > 0 ? tagsArray : ['কৃষি পরামর্শ'],
          authorName: formAuthorName.trim(),
          authorRole: formAuthorRole.trim(),
          status: formStatus
        });
        showToast('কনটেন্ট সফলভাবে আপডেট করা হয়েছে।', 'success');
      } else {
        // Create
        addContent({
          title: formTitle.trim(),
          category: formCategory,
          shortDesc: formShortDesc.trim() || formFullContent.slice(0, 120) + '...',
          fullContent: formFullContent.trim(),
          coverImage: formCoverImage.trim() || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
          relatedCropId: formRelatedCropId || undefined,
          relatedCropName: relatedCrop?.nameBn || undefined,
          tags: tagsArray.length > 0 ? tagsArray : ['কৃষি পরামর্শ'],
          authorName: formAuthorName.trim(),
          authorRole: formAuthorRole.trim(),
          status: formStatus
        });
        showToast('নতুন কৃষি কনটেন্ট সফলভাবে তৈরি করা হয়েছে।', 'success');
      }

      setRefreshTrigger(prev => prev + 1);
      navigate('/admin/content');
    } catch (err: any) {
      showToast(err?.message || 'সংরক্ষণ ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Change Status (Draft -> Pending -> Published)
  const handleChangeStatus = (content: AdminContent, newStatus: ContentStatus) => {
    try {
      const updated = updateContentStatus(content.id, newStatus);
      showToast(`স্ট্যাটাস "${CONTENT_STATUS_LABELS_BN[newStatus]}" নির্ধারণ করা হয়েছে।`, 'success');
      setRefreshTrigger(prev => prev + 1);
      setStatusModalContent(null);
      if (selectedContent?.id === content.id) {
        setSelectedContent(updated);
      }
    } catch (err: any) {
      showToast(err?.message || 'স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Delete Content
  const handleDeleteContent = (content: AdminContent) => {
    try {
      deleteContent(content.id);
      showToast(`"${content.title}" কনটেন্ট মুছে ফেলা হয়েছে।`, 'success');
      setRefreshTrigger(prev => prev + 1);
      setDeleteConfirmContent(null);
      if (selectedContent?.id === content.id) {
        navigate('/admin/content');
      }
    } catch (err: any) {
      showToast(err?.message || 'মুছে ফেলা ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Overview Counts
  const totalCount = contents.length;
  const publishedCount = contents.filter(c => c.status === 'published').length;
  const draftCount = contents.filter(c => c.status === 'draft').length;
  const pendingCount = contents.filter(c => c.status === 'pending').length;

  // Filtered List
  const filteredContents = useMemo(() => {
    return contents.filter(c => {
      // Search
      const search = searchTerm.trim().toLowerCase();
      if (search) {
        const matchTitle = c.title.toLowerCase().includes(search);
        const matchDesc = c.shortDesc.toLowerCase().includes(search);
        const matchAuthor = c.authorName.toLowerCase().includes(search);
        const matchTag = c.tags.some(t => t.toLowerCase().includes(search));
        if (!matchTitle && !matchDesc && !matchAuthor && !matchTag) return false;
      }
      // Category filter
      if (categoryFilter !== 'all' && c.category !== categoryFilter) {
        return false;
      }
      // Status filter
      if (statusFilter !== 'all' && c.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [contents, searchTerm, categoryFilter, statusFilter]);

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
              <Link to="/admin/dashboard" className="hover:text-emerald-600 transition-colors">
                {t('অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {t('কৃষি কনটেন্ট ও পরামর্শ', 'Content & Advisory')}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <BookOpen className="w-8 h-8 text-emerald-600" />
              {t('কৃষি কনটেন্ট ও পরামর্শ ব্যবস্থাপনা', 'Agricultural CMS & Advisory')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t(
                'চাষাবাদ গাইড, রোগবালাই প্রতিরোধ, মাটির স্বাস্থ্য ও মৌসুমি পরামর্শ প্রকাশ এবং সম্পাদনা।',
                'Publish and manage crop cultivation articles, plant disease guides, and agricultural advisory.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/admin/content/new"
              onClick={handleOpenCreate}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm shadow-emerald-600/20 transition-all hover:shadow"
            >
              <Plus className="w-4 h-4" />
              {t('নতুন কনটেন্ট লিখুন', 'Create Article')}
            </Link>
          </div>
        </div>

        {/* 1. Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('মোট কনটেন্ট', 'Total Content')}
                </p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {toBnDigits(totalCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                <FileText className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('সর্বমোট নিবন্ধিত পরামর্শ ও গাইডলাইন', 'All articles and guidelines across CMS')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('প্রকাশিত কনটেন্ট', 'Published')}
                </p>
                <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {toBnDigits(publishedCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('কৃষক ও বিশেষজ্ঞরা উন্মুক্ত দেখতে পাচ্ছেন', 'Live for farmers and visitors')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('পর্যালোচনায়', 'Pending Review')}
                </p>
                <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                  {toBnDigits(pendingCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600">
                <Clock className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('বিজ্ঞানীদের যাচাইয়ের জন্য অপেক্ষমাণ', 'Pending scientific verification')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('খসড়া / ড্রাফট', 'Drafts')}
                </p>
                <h3 className="text-2xl font-bold text-slate-600 dark:text-slate-300 mt-1">
                  {toBnDigits(draftCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                <Edit className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('সম্পাদনা চলমান অপ্রকাশিত কনটেন্ট', 'Work in progress articles')}
            </p>
          </div>
        </div>

        {/* View Switcher: Add / Edit vs List */}
        {isNewView || isEditView ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/admin/content')}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-600 dark:text-slate-300"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {isEditView ? t('কৃষি কনটেন্ট সম্পাদনা করুন', 'Edit Article') : t('নতুন কৃষি কনটেন্ট রচনা', 'Create New Article')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('নির্ভুল ও তথ্যসমৃদ্ধ পরামর্শ তৈরি করুন যা দেশের কৃষকদের উপকারে আসবে।', 'Write accurate, practical agricultural advice for Bangladeshi farmers.')}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitContentForm} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('কনটেন্ট বা আর্টিকেলের শিরোনাম *', 'Article Title *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    placeholder="যেমন: কুয়াশাচ্ছন্ন আবহাওয়ায় আলুর নাবি ধসা রোগ প্রতিরোধে জরুরি করণীয়"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('কনটেন্ট ক্যাটাগরি *', 'Category *')}
                  </label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value as ContentCategory)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="farming-guide">চাষাবাদ গাইড</option>
                    <option value="advisory">কৃষি পরামর্শ</option>
                    <option value="pest-disease">রোগ ও বালাই প্রতিরোধ</option>
                    <option value="fertilizer-soil">সার ও মাটি বিষয়ক তথ্য</option>
                    <option value="weather">আবহাওয়া পরামর্শ</option>
                    <option value="seasonal-tips">মৌসুমি কৃষি টিপস</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('সম্পর্কিত ফসল', 'Related Crop')}
                  </label>
                  <select
                    value={formRelatedCropId}
                    onChange={e => setFormRelatedCropId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">{t('নির্দিষ্ট কোনো ফসল নেই (সাধারণ)', 'General / All crops')}</option>
                    {cropsList.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.nameBn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('লেখক / পরামর্শকের নাম', 'Author Name')}
                  </label>
                  <input
                    type="text"
                    value={formAuthorName}
                    onChange={e => setFormAuthorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('লেখকের পদবি / ক্ষেত্র', 'Author Role / Credential')}
                  </label>
                  <input
                    type="text"
                    value={formAuthorRole}
                    onChange={e => setFormAuthorRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('কভার ছবির লিংক (URL)', 'Cover Image URL')}
                </label>
                <input
                  type="url"
                  value={formCoverImage}
                  onChange={e => setFormCoverImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('সংক্ষিপ্ত ভূমিকা / সারসংক্ষেপ', 'Short Summary')}
                </label>
                <textarea
                  rows={2}
                  value={formShortDesc}
                  onChange={e => setFormShortDesc(e.target.value)}
                  placeholder="কনটেন্টের মূল বার্তা যা তালিকার কার্ডে প্রদর্শিত হবে..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('সম্পূর্ণ কনটেন্ট / আর্টিকেল টেক্সট *', 'Full Article Content *')}
                </label>
                <textarea
                  rows={8}
                  required
                  value={formFullContent}
                  onChange={e => setFormFullContent(e.target.value)}
                  placeholder="ধাপে ধাপে কৃষিকাজ, সারের সঠিক পরিমাণ, রোগবালাইয়ের প্রতিকার ও সতর্কতা সংক্রান্ত পূর্ণাঙ্গ তথ্য লিখুন..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 leading-relaxed font-sans"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('ট্যাগসমূহ (কমা দিয়ে আলাদা করুন)', 'Tags (Comma separated)')}
                  </label>
                  <input
                    type="text"
                    value={formTags}
                    onChange={e => setFormTags(e.target.value)}
                    placeholder="যেমন: আলু, নাবি ধসা, বালাইনাশক, শীতকালীন ফসল"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('প্রকাশের স্ট্যাটাস', 'Publication Status')}
                  </label>
                  <div className="flex items-center gap-4 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer text-sm">
                      <input
                        type="radio"
                        name="contentStatus"
                        checked={formStatus === 'published'}
                        onChange={() => setFormStatus('published')}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">প্রকাশিত (Published)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-sm">
                      <input
                        type="radio"
                        name="contentStatus"
                        checked={formStatus === 'pending'}
                        onChange={() => setFormStatus('pending')}
                        className="text-amber-600 focus:ring-amber-500"
                      />
                      <span className="text-amber-700 dark:text-amber-400 font-medium">পর্যালোচনায় (Pending)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-sm">
                      <input
                        type="radio"
                        name="contentStatus"
                        checked={formStatus === 'draft'}
                        onChange={() => setFormStatus('draft')}
                        className="text-slate-600 focus:ring-slate-500"
                      />
                      <span className="text-slate-600 dark:text-slate-400 font-medium">খসড়া (Draft)</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/admin/content')}
                >
                  {t('বাতিল করুন', 'Cancel')}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  <Check className="w-4 h-4 mr-1.5" />
                  {isEditView ? t('আপডেট সংরক্ষণ করুন', 'Save Updates') : t('কনটেন্ট সংরক্ষণ করুন', 'Save Article')}
                </Button>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                {/* Search */}
                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder={t('শিরোনাম, লেখক বা ট্যাগ খুঁজুন...', 'Search title, author or tag...')}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-emerald-500"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Category Filter */}
                <div className="md:col-span-3">
                  <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">{t('সকল ক্যাটাগরি', 'All Categories')}</option>
                    <option value="farming-guide">চাষাবাদ গাইড</option>
                    <option value="advisory">কৃষি পরামর্শ</option>
                    <option value="pest-disease">রোগ ও বালাই প্রতিরোধ</option>
                    <option value="fertilizer-soil">সার ও মাটি বিষয়ক তথ্য</option>
                    <option value="weather">আবহাওয়া পরামর্শ</option>
                    <option value="seasonal-tips">মৌসুমি কৃষি টিপস</option>
                  </select>
                </div>

                {/* Status Filter */}
                <div className="md:col-span-3">
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">{t('সকল স্ট্যাটাস', 'All Status')}</option>
                    <option value="published">{t('প্রকাশিত (Published)', 'Published')}</option>
                    <option value="pending">{t('পর্যালোচনায় (Pending)', 'Pending Review')}</option>
                    <option value="draft">{t('খসড়া (Draft)', 'Draft')}</option>
                  </select>
                </div>

                {/* Reset Button */}
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setCategoryFilter('all');
                      setStatusFilter('all');
                    }}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 transition-colors"
                    title={t('ফিল্টার রিসেট', 'Reset Filters')}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Content Table / Cards */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  {t('কনটেন্ট তালিকা', 'Content Directory')} ({toBnDigits(filteredContents.length)} {t('টি আইটেম প্রদর্শিত', 'items displayed')})
                </p>
                <div className="flex items-center gap-2">
                  <Link
                    to="/admin/content/articles"
                    className="text-xs text-slate-500 hover:text-emerald-600 font-medium"
                  >
                    {t('শুধুমাত্র প্রকাশিত', 'Only Published')}
                  </Link>
                </div>
              </div>

              {filteredContents.length === 0 ? (
                <div className="py-16 text-center">
                  <FileText className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                  <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                    {t('কোনো কনটেন্ট খুঁজে পাওয়া যায়নি', 'No Content Found')}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                    {t('আপনার নির্বাচন করা ক্যাটাগরি বা সার্চের সাথে মিল রেখে কোনো আর্টিকেল নেই।', 'No articles match your search or filter criteria.')}
                  </p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      setSearchTerm('');
                      setCategoryFilter('all');
                      setStatusFilter('all');
                    }}
                  >
                    {t('সকল ফিল্টার রিসেট করুন', 'Reset All Filters')}
                  </Button>
                </div>
              ) : (
                <>
                  {/* Desktop Table View */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs uppercase font-semibold">
                        <tr>
                          <th className="py-3 px-4">{t('থাম্বনেইল ও শিরোনাম', 'Article Title')}</th>
                          <th className="py-3 px-4">{t('ক্যাটাগরি', 'Category')}</th>
                          <th className="py-3 px-4">{t('লেখক ও পদবি', 'Author')}</th>
                          <th className="py-3 px-4 text-center">{t('ভিউস', 'Views')}</th>
                          <th className="py-3 px-4 text-center">{t('স্ট্যাটাস', 'Status')}</th>
                          <th className="py-3 px-4 text-center">{t('প্রকাশের তারিখ', 'Publish Date')}</th>
                          <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {filteredContents.map(c => (
                          <tr
                            key={c.id}
                            className="hover:bg-emerald-50/40 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={c.coverImage}
                                  alt={c.title}
                                  className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                                />
                                <div className="max-w-md">
                                  <Link
                                    to={`/admin/content/${c.id}`}
                                    className="font-bold text-slate-900 dark:text-white hover:text-emerald-600 transition-colors line-clamp-1"
                                  >
                                    {c.title}
                                  </Link>
                                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                                    {c.shortDesc}
                                  </p>
                                  {c.relatedCropName && (
                                    <span className="inline-block mt-1 text-[11px] font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded">
                                      ফসল: {c.relatedCropName}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-4">
                              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                {CONTENT_CATEGORY_LABELS_BN[c.category]}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-xs">
                              <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                                <User className="w-3.5 h-3.5 text-slate-400" />
                                {c.authorName}
                              </p>
                              <p className="text-slate-500 mt-0.5">{c.authorRole}</p>
                            </td>

                            <td className="py-3 px-4 text-center font-mono text-xs text-slate-600 dark:text-slate-300">
                              {toBnDigits(c.views || 0)}
                            </td>

                            <td className="py-3 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => setStatusModalContent(c)}
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                                  c.status === 'published'
                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : c.status === 'pending'
                                    ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300'
                                    : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-400'
                                }`}
                              >
                                {CONTENT_STATUS_LABELS_BN[c.status]}
                              </button>
                            </td>

                            <td className="py-3 px-4 text-center text-xs text-slate-500 font-mono">
                              {formatBanglaDate(c.publishedAt || c.updatedAt)}
                            </td>

                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Link
                                  to={`/admin/content/${c.id}`}
                                  className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('প্রিভিউ দেখুন', 'Preview Article')}
                                >
                                  <Eye className="w-4 h-4" />
                                </Link>
                                <Link
                                  to={`/admin/content/${c.id}/edit`}
                                  className="p-1.5 text-slate-500 hover:text-blue-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('সম্পাদনা', 'Edit Article')}
                                >
                                  <Edit className="w-4 h-4" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmContent(c)}
                                  className="p-1.5 text-slate-500 hover:text-rose-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('মুছে ফেলুন', 'Delete Article')}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card View */}
                  <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredContents.map(c => (
                      <div key={c.id} className="p-4 space-y-3">
                        <div className="flex items-start gap-3">
                          <img
                            src={c.coverImage}
                            alt={c.title}
                            className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                                {CONTENT_CATEGORY_LABELS_BN[c.category]}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  c.status === 'published'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : c.status === 'pending'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {CONTENT_STATUS_LABELS_BN[c.status]}
                              </span>
                            </div>
                            <h4 className="font-bold text-slate-900 dark:text-white mt-1 line-clamp-2 text-sm">
                              {c.title}
                            </h4>
                          </div>
                        </div>

                        <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-lg">
                          <p className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span>লেখক:</span> {c.authorName} ({c.authorRole})
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                            <span>তারিখ:</span> {formatBanglaDate(c.publishedAt || c.updatedAt)}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5 text-amber-500" />
                            <span>ভিউস:</span> {toBnDigits(c.views || 0)} বার
                          </p>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <Link
                            to={`/admin/content/${c.id}`}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {t('প্রিভিউ', 'Preview')}
                          </Link>
                          <Link
                            to={`/admin/content/${c.id}/edit`}
                            className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium flex items-center gap-1"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            {t('এডিট', 'Edit')}
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmContent(c)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {t('মুছুন', 'Delete')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* FULL ARTICLE PREVIEW MODAL (/admin/content/:id)         */}
        {/* ======================================================== */}
        {selectedContent && !isEditView && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              {/* Cover Header */}
              <div className="relative h-56 w-full overflow-hidden">
                <img
                  src={selectedContent.coverImage}
                  alt={selectedContent.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent flex items-end p-6">
                  <div className="text-white">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-600 text-white">
                        {CONTENT_CATEGORY_LABELS_BN[selectedContent.category]}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800/80 text-slate-200 border border-slate-700">
                        {CONTENT_STATUS_LABELS_BN[selectedContent.status]}
                      </span>
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold">{selectedContent.title}</h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/admin/content')}
                  className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/60 text-white hover:bg-slate-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6">
                {/* Author and Date Meta */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                      {selectedContent.authorName.charAt(0)}
                    </div>
                    <div>
                      <strong className="text-slate-900 dark:text-white block">{selectedContent.authorName}</strong>
                      <span className="text-[11px]">{selectedContent.authorRole}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span>প্রকাশ: {formatBanglaDate(selectedContent.publishedAt || selectedContent.updatedAt)}</span>
                    <span>ভিউস: {toBnDigits(selectedContent.views || 0)} বার</span>
                  </div>
                </div>

                {/* Short Intro */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border-l-4 border-emerald-500">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed italic">
                    "{selectedContent.shortDesc}"
                  </p>
                </div>

                {/* Full Article Text */}
                <div className="prose dark:prose-invert max-w-none text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {selectedContent.fullContent}
                </div>

                {/* Tags */}
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    ট্যাগসমূহ:
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedContent.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-md text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                  {/* Status Workflow Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-medium">স্ট্যাটাস পরিবর্তন:</span>
                    <button
                      type="button"
                      onClick={() => handleChangeStatus(selectedContent, 'published')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                        selectedContent.status === 'published'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      প্রকাশিত
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChangeStatus(selectedContent, 'pending')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                        selectedContent.status === 'pending'
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      পর্যালোচনায়
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChangeStatus(selectedContent, 'draft')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                        selectedContent.status === 'draft'
                          ? 'bg-slate-700 text-white border-slate-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      খসড়া
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/admin/content/${selectedContent.id}/edit`}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      সম্পাদনা করুন
                    </Link>
                    <Button
                      variant="outline"
                      onClick={() => navigate('/admin/content')}
                    >
                      বন্ধ করুন
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Status Change Modal */}
        {statusModalContent && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                কনটেন্টের স্ট্যাটাস পরিবর্তন
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                "{statusModalContent.title}"-এর জন্য নতুন স্ট্যাটাস নির্বাচন করুন:
              </p>

              <div className="space-y-2 mb-6">
                <button
                  type="button"
                  onClick={() => handleChangeStatus(statusModalContent, 'published')}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300 flex items-center justify-between"
                >
                  <span>প্রকাশিত করুন (Published)</span>
                  <Check className="w-4 h-4 text-emerald-600" />
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeStatus(statusModalContent, 'pending')}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-300 flex items-center justify-between"
                >
                  <span>পর্যালোচনায় রাখুন (Pending Review)</span>
                  <Clock className="w-4 h-4 text-amber-600" />
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeStatus(statusModalContent, 'draft')}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-300 flex items-center justify-between"
                >
                  <span>খসড়া করুন (Draft)</span>
                  <Edit className="w-4 h-4 text-slate-600" />
                </button>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => setStatusModalContent(null)}
              >
                বাতিল করুন
              </Button>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirmContent && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                কনটেন্ট মুছে ফেলা
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                "{deleteConfirmContent.title}" কনটেন্টটি মুছে ফেলতে চান?
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setDeleteConfirmContent(null)}
                >
                  বাতিল
                </Button>
                <Button
                  variant="primary"
                  className="bg-rose-600 hover:bg-rose-700 text-white"
                  onClick={() => handleDeleteContent(deleteConfirmContent)}
                >
                  মুছে ফেলুন
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

