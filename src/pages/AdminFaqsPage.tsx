import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import { AdminFaq, FaqCategory, FaqStatus } from '../types/faq';
import {
  getFaqs,
  saveFaqs,
  getFaqById,
  addFaq,
  updateFaq,
  updateFaqStatus,
  deleteFaq,
  getFaqCategories,
  addFaqCategory,
  updateFaqCategory,
  toggleFaqCategoryStatus,
  deleteFaqCategory
} from '../services/faqStorage';
import {
  HelpCircle,
  Plus,
  Search,
  Filter,
  RotateCcw,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
  ArrowLeft,
  X,
  Check,
  Calendar,
  Sparkles,
  AlertTriangle,
  FolderPlus,
  ArrowUpDown
} from 'lucide-react';
import { Button } from '../components/common/Button';

// Convert English digits to Bengali numerals
const toBnDigits = (num: number | string): string => {
  return num.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

// Format date into human-readable Bengali
const formatBanglaDate = (isoString?: string): string => {
  if (!isoString) return 'অনির্দিষ্ট';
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

export const AdminFaqsPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const { id: paramFaqId } = useParams<{ id?: string }>();

  // Determine sub-views
  const isAddView = location.pathname.endsWith('/add');
  const isCategoriesView = location.pathname.endsWith('/categories');
  const isEditView = location.pathname.endsWith('/edit');
  const isDetailView = !isAddView && !isCategoriesView && !isEditView && Boolean(paramFaqId);

  // Storage states
  const [faqs, setFaqs] = useState<AdminFaq[]>([]);
  const [categories, setCategories] = useState<FaqCategory[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | FaqStatus>('all');

  // Modals & Active Selections
  const [selectedFaq, setSelectedFaq] = useState<AdminFaq | null>(null);
  const [deleteConfirmFaq, setDeleteConfirmFaq] = useState<AdminFaq | null>(null);
  const [statusConfirmFaq, setStatusConfirmFaq] = useState<AdminFaq | null>(null);

  // Category Modal State
  const [categoryModalMode, setCategoryModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingCategory, setEditingCategory] = useState<FaqCategory | null>(null);
  const [catNameBn, setCatNameBn] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catDescBn, setCatDescBn] = useState('');
  const [deleteConfirmCat, setDeleteConfirmCat] = useState<FaqCategory | null>(null);

  // Add / Edit FAQ Form State
  const [faqFormId, setFaqFormId] = useState<string | null>(null);
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formStatus, setFormStatus] = useState<FaqStatus>('published');
  const [formDisplayOrder, setFormDisplayOrder] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load FAQs and Categories
  useEffect(() => {
    const loadedFaqs = getFaqs();
    const loadedCats = getFaqCategories();
    setFaqs(loadedFaqs);
    setCategories(loadedCats);
  }, [refreshTrigger]);

  // Handle URL param selection
  useEffect(() => {
    if (paramFaqId) {
      const match = faqs.find(f => f.id === paramFaqId);
      if (match) {
        setSelectedFaq(match);
        if (isEditView) {
          populateForm(match);
        }
      }
    } else {
      setSelectedFaq(null);
    }
  }, [paramFaqId, faqs, isEditView]);

  const populateForm = (faq: AdminFaq) => {
    setFaqFormId(faq.id);
    setFormQuestion(faq.question);
    setFormAnswer(faq.answer);
    setFormCategoryId(faq.categoryId);
    setFormStatus(faq.status);
    setFormDisplayOrder(faq.displayOrder);
  };

  const resetForm = () => {
    setFaqFormId(null);
    setFormQuestion('');
    setFormAnswer('');
    setFormCategoryId(categories[0]?.id || 'faq-cat-account');
    setFormStatus('published');
    setFormDisplayOrder(faqs.length + 1);
  };

  const handleOpenAdd = () => {
    resetForm();
    navigate('/admin/faqs/add');
  };

  // Submit FAQ Form
  const handleSubmitFaqForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formQuestion.trim()) {
      showToast('প্রশ্নের বিবরণ লিখুন।', 'error');
      return;
    }
    if (!formAnswer.trim()) {
      showToast('প্রশ্নের বিস্তারিত উত্তর প্রদান করুন।', 'error');
      return;
    }

    setIsSubmitting(true);
    const cat = categories.find(c => c.id === formCategoryId);

    try {
      if (faqFormId) {
        updateFaq(faqFormId, {
          question: formQuestion.trim(),
          answer: formAnswer.trim(),
          categoryId: formCategoryId,
          categoryName: cat?.nameBn || 'অন্যান্য',
          status: formStatus,
          displayOrder: Number(formDisplayOrder) || 1
        });
        showToast('FAQ সফলভাবে আপডেট করা হয়েছে।', 'success');
      } else {
        addFaq({
          question: formQuestion.trim(),
          answer: formAnswer.trim(),
          categoryId: formCategoryId,
          categoryName: cat?.nameBn || 'অন্যান্য',
          status: formStatus,
          displayOrder: Number(formDisplayOrder) || 1
        });
        showToast('নতুন সাধারণ জিজ্ঞাসা যুক্ত করা হয়েছে।', 'success');
      }

      setRefreshTrigger(prev => prev + 1);
      navigate('/admin/faqs');
    } catch (err: any) {
      showToast(err?.message || 'সংরক্ষণ ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Status toggle
  const handleToggleStatus = (faq: AdminFaq) => {
    try {
      const nextStatus: FaqStatus = faq.status === 'published' ? 'draft' : 'published';
      const updated = updateFaqStatus(faq.id, nextStatus);
      showToast(`FAQ স্ট্যাটাস "${nextStatus === 'published' ? 'প্রকাশিত' : 'খসড়া'}" করা হয়েছে।`, 'success');
      setRefreshTrigger(prev => prev + 1);
      setStatusConfirmFaq(null);
      if (selectedFaq?.id === faq.id) {
        setSelectedFaq(updated);
      }
    } catch (err: any) {
      showToast(err?.message || 'স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Delete FAQ
  const handleDeleteFaq = (faq: AdminFaq) => {
    try {
      deleteFaq(faq.id);
      showToast('FAQ মুছে ফেলা হয়েছে।', 'success');
      setRefreshTrigger(prev => prev + 1);
      setDeleteConfirmFaq(null);
      if (selectedFaq?.id === faq.id) {
        navigate('/admin/faqs');
      }
    } catch (err: any) {
      showToast(err?.message || 'মুছে ফেলা ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Category Actions
  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catNameBn.trim()) {
      showToast('ক্যাটাগরির বাংলা নাম দিন।', 'error');
      return;
    }

    try {
      if (categoryModalMode === 'edit' && editingCategory) {
        updateFaqCategory(editingCategory.id, {
          nameBn: catNameBn.trim(),
          nameEn: catNameEn.trim(),
          descriptionBn: catDescBn.trim()
        });
        showToast('ক্যাটাগরি আপডেট হয়েছে।', 'success');
      } else {
        addFaqCategory({
          nameBn: catNameBn.trim(),
          nameEn: catNameEn.trim(),
          descriptionBn: catDescBn.trim(),
          status: 'active',
          displayOrder: categories.length + 1
        });
        showToast('নতুন FAQ ক্যাটাগরি তৈরি হয়েছে।', 'success');
      }
      setRefreshTrigger(prev => prev + 1);
      setCategoryModalMode(null);
      setEditingCategory(null);
    } catch (err: any) {
      showToast(err?.message || 'ক্যাটাগরি সংরক্ষণ ব্যর্থ হয়েছে।', 'error');
    }
  };

  const handleToggleCatStatus = (cat: FaqCategory) => {
    try {
      const updated = toggleFaqCategoryStatus(cat.id);
      showToast(`ক্যাটাগরি "${updated.nameBn}" ${updated.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'} করা হয়েছে।`, 'success');
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'ব্যর্থ হয়েছে।', 'error');
    }
  };

  const handleDeleteCategory = (cat: FaqCategory) => {
    try {
      deleteFaqCategory(cat.id);
      showToast(`"${cat.nameBn}" ক্যাটাগরি মুছে ফেলা হয়েছে।`, 'success');
      setRefreshTrigger(prev => prev + 1);
      setDeleteConfirmCat(null);
    } catch (err: any) {
      showToast(err?.message || 'ক্যাটাগরি মোছা সম্ভব হয়নি।', 'error');
    }
  };

  // Overview Counts
  const totalFaqsCount = faqs.length;
  const publishedFaqsCount = faqs.filter(f => f.status === 'published').length;
  const draftFaqsCount = faqs.filter(f => f.status === 'draft').length;
  const totalCategoriesCount = categories.length;

  // Filtered FAQs
  const filteredFaqs = useMemo(() => {
    return faqs.filter(f => {
      // Search
      const search = searchTerm.trim().toLowerCase();
      if (search) {
        const matchQ = f.question.toLowerCase().includes(search);
        const matchA = f.answer.toLowerCase().includes(search);
        const matchCat = f.categoryName.toLowerCase().includes(search);
        if (!matchQ && !matchA && !matchCat) return false;
      }
      // Category
      if (categoryFilter !== 'all' && f.categoryId !== categoryFilter) {
        return false;
      }
      // Status
      if (statusFilter !== 'all' && f.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [faqs, searchTerm, categoryFilter, statusFilter]);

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
                {t('সাধারণ জিজ্ঞাসা ব্যবস্থাপনা', 'FAQ Management')}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <HelpCircle className="w-8 h-8 text-cyan-600" />
              {t('সাধারণ জিজ্ঞাসা ব্যবস্থাপনা', 'FAQ Management Console')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t(
                'ব্যবহারকারীদের সাধারণ প্রশ্ন ও উত্তর সহজভাবে পরিচালনা করুন।',
                'Manage frequently asked questions, answers, and help knowledgebase.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/admin/faqs/categories"
              className={`px-3.5 py-2 rounded-lg text-sm font-medium border flex items-center gap-2 transition-colors ${
                isCategoriesView
                  ? 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-300 dark:border-cyan-700 text-cyan-700 dark:text-cyan-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              <Layers className="w-4 h-4 text-cyan-600" />
              {t('ক্যাটাগরি কনসোল', 'FAQ Categories')}
            </Link>

            <Link
              to="/admin/faqs/add"
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm shadow-emerald-600/20 transition-all hover:shadow"
            >
              <Plus className="w-4 h-4" />
              {t('নতুন FAQ যুক্ত করুন', 'Add FAQ')}
            </Link>
          </div>
        </div>

        {/* 1. Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-cyan-200 dark:hover:border-cyan-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('মোট FAQ', 'Total FAQs')}
                </p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {toBnDigits(totalFaqsCount)} <span className="text-xs font-normal text-slate-500">টি প্রশ্ন</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-cyan-50 dark:bg-cyan-950/50 flex items-center justify-center text-cyan-600">
                <HelpCircle className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('প্ল্যাটফর্মের সকল প্রস্তুতকৃত প্রশ্নোত্তর', 'All questions in help repository')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('প্রকাশিত FAQ', 'Published FAQs')}
                </p>
                <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {toBnDigits(publishedFaqsCount)} <span className="text-xs font-normal text-slate-500">টি লাইভ</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('পাবলিক FAQ পেজে দৃশ্যমান প্রশ্নোত্তর', 'Active on public FAQ portal')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-amber-200 dark:hover:border-amber-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('খসড়া / Draft FAQ', 'Draft FAQs')}
                </p>
                <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                  {toBnDigits(draftFaqsCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600">
                <Clock className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('অপ্রকাশিত ও পরিমার্জনাধীন প্রশ্ন', 'Drafts pending review')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-purple-200 dark:hover:border-purple-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('মোট Category', 'FAQ Categories')}
                </p>
                <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
                  {toBnDigits(totalCategoriesCount)} <span className="text-xs font-normal text-slate-500">টি শ্রেণি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/50 flex items-center justify-center text-purple-600">
                <Layers className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('কৃষি, অ্যাকাউন্ট ও পরামর্শ বিষয়ক ক্যাটাগরি', 'Structured topical divisions')}
            </p>
          </div>
        </div>

        {/* View Switcher: Add / Edit vs Categories vs List */}
        {isAddView || isEditView ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/admin/faqs')}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-600 dark:text-slate-300"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {isEditView ? t('সাধারণ জিজ্ঞাসা সম্পাদনা', 'Edit FAQ') : t('নতুন সাধারণ জিজ্ঞাসা অন্তর্ভুক্তি', 'Add New FAQ')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('কৃষক ও দর্শনার্থীদের জন্য সহজ ও স্পষ্ট প্রশ্নোত্তর রচনা করুন।', 'Create clear, helpful questions and answers for platform users.')}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitFaqForm} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('প্রশ্নটির শিরোনাম / মূল প্রশ্ন *', 'FAQ Question *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formQuestion}
                    onChange={e => setFormQuestion(e.target.value)}
                    placeholder="যেমন: এগ্রোহেল্পারে কীভাবে বিনামূল্যে কৃষক নিবন্ধন করব?"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('ক্যাটাগরি *', 'Category *')}
                  </label>
                  <select
                    value={formCategoryId}
                    onChange={e => setFormCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nameBn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('প্রশ্নের বিস্তারিত উত্তর *', 'Detailed Answer *')}
                </label>
                <textarea
                  rows={5}
                  required
                  value={formAnswer}
                  onChange={e => setFormAnswer(e.target.value)}
                  placeholder="ধাপে ধাপে করণীয় বা বিস্তারিত সমাধান লিখুন..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('প্রদর্শনের ক্রম (Display Order)', 'Display Order')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formDisplayOrder}
                    onChange={e => setFormDisplayOrder(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('স্ট্যাটাস (Status)', 'Status')}
                  </label>
                  <div className="flex items-center gap-4 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer text-sm">
                      <input
                        type="radio"
                        name="faqStatusRadio"
                        checked={formStatus === 'published'}
                        onChange={() => setFormStatus('published')}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">প্রকাশিত (Published)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-sm">
                      <input
                        type="radio"
                        name="faqStatusRadio"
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
                  onClick={() => navigate('/admin/faqs')}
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
                  {isEditView ? t('আপডেট সংরক্ষণ করুন', 'Save Updates') : t('FAQ যোগ করুন', 'Add FAQ')}
                </Button>
              </div>
            </form>
          </div>
        ) : isCategoriesView ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/admin/faqs')}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-600 dark:text-slate-300"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-cyan-600" />
                    {t('FAQ ক্যাটাগরি কনসোল', 'FAQ Category Management')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('প্রশ্নোত্তর বিষয়ভিত্তিক শ্রেণিবিভাগ ও ক্রমবিন্যাস নিয়ন্ত্রণ।', 'Manage topical grouping for help questions.')}
                  </p>
                </div>
              </div>

              <Button
                variant="primary"
                onClick={() => {
                  setCategoryModalMode('add');
                  setEditingCategory(null);
                  setCatNameBn('');
                  setCatNameEn('');
                  setCatDescBn('');
                }}
                className="bg-cyan-600 hover:bg-cyan-700 text-white"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                {t('নতুন ক্যাটাগরি তৈরি', 'Create Category')}
              </Button>
            </div>

            {/* Categories Table */}
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">{t('ক্যাটাগরি নাম', 'Category Name')}</th>
                    <th className="py-3 px-4">{t('ইংরেজি নাম', 'English Name')}</th>
                    <th className="py-3 px-4">{t('বিবরণ', 'Description')}</th>
                    <th className="py-3 px-4 text-center">{t('মোট FAQ', 'Questions')}</th>
                    <th className="py-3 px-4 text-center">{t('স্ট্যাটাস', 'Status')}</th>
                    <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {categories.map(cat => {
                    const assignedCount = faqs.filter(f => f.categoryId === cat.id).length;
                    return (
                      <tr key={cat.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                          {cat.nameBn}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-mono text-xs">
                          {cat.nameEn}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 text-xs max-w-xs truncate">
                          {cat.descriptionBn || '—'}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                            {toBnDigits(assignedCount)} টি
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleCatStatus(cat)}
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                              cat.status === 'active'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border border-slate-300'
                            }`}
                          >
                            {cat.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategory(cat);
                                setCategoryModalMode('edit');
                                setCatNameBn(cat.nameBn);
                                setCatNameEn(cat.nameEn);
                                setCatDescBn(cat.descriptionBn || '');
                              }}
                              className="p-1.5 text-slate-500 hover:text-cyan-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              title={t('সম্পাদনা', 'Edit')}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmCat(cat)}
                              className="p-1.5 text-slate-500 hover:text-rose-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              title={t('মুছে ফেলুন', 'Delete')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                {/* Search */}
                <div className="md:col-span-6 relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder={t('প্রশ্ন বা উত্তরের শব্দ খুঁজুন...', 'Search question or answer keywords...')}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500"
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
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="all">{t('সকল ক্যাটাগরি', 'All Categories')}</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.nameBn}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status Filter */}
                <div className="md:col-span-2">
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="all">{t('সকল স্ট্যাটাস', 'All Status')}</option>
                    <option value="published">{t('প্রকাশিত (Published)', 'Published')}</option>
                    <option value="draft">{t('খসড়া (Draft)', 'Draft')}</option>
                  </select>
                </div>

                {/* Reset */}
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setCategoryFilter('all');
                      setStatusFilter('all');
                    }}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 transition-colors"
                    title={t('ফিল্টার রিসেট', 'Reset Filter')}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* FAQs Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  {t('প্রশ্নোত্তর তালিকা', 'FAQ Repository')} ({toBnDigits(filteredFaqs.length)} {t('টি আইটেম প্রদর্শিত', 'items displayed')})
                </p>
                <Link
                  to="/admin/faqs/all"
                  className="text-xs font-medium text-cyan-600 hover:underline"
                >
                  {t('তালিকা রিফ্রেশ', 'Refresh FAQ List')}
                </Link>
              </div>

              {filteredFaqs.length === 0 ? (
                <div className="py-16 text-center">
                  <HelpCircle className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                  <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                    {t('কোনো FAQ পাওয়া যায়নি', 'No FAQs Found')}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                    {t('আপনার ফিল্টার বা সার্চ শব্দের সাথে মিল রেখে কোনো প্রশ্ন মেলেনি।', 'No FAQs match your search or filter.')}
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop Table View */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs uppercase font-semibold">
                        <tr>
                          <th className="py-3 px-4">{t('প্রশ্ন ও সারসংক্ষেপ', 'Question & Preview')}</th>
                          <th className="py-3 px-4">{t('ক্যাটাগরি', 'Category')}</th>
                          <th className="py-3 px-4 text-center">{t('ভিউস', 'Views')}</th>
                          <th className="py-3 px-4 text-center">{t('স্ট্যাটাস', 'Status')}</th>
                          <th className="py-3 px-4 text-center">{t('সর্বশেষ আপডেট', 'Last Updated')}</th>
                          <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {filteredFaqs.map(faq => (
                          <tr
                            key={faq.id}
                            className="hover:bg-cyan-50/40 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="py-3.5 px-4 max-w-lg">
                              <Link
                                to={`/admin/faqs/${faq.id}`}
                                className="font-bold text-slate-900 dark:text-white hover:text-cyan-600 transition-colors line-clamp-1"
                              >
                                {faq.question}
                              </Link>
                              <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                                {faq.answer}
                              </p>
                            </td>

                            <td className="py-3.5 px-4">
                              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
                                {faq.categoryName}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 text-center font-mono text-xs text-slate-600 dark:text-slate-300">
                              {toBnDigits(faq.views || 0)}
                            </td>

                            <td className="py-3.5 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => setStatusConfirmFaq(faq)}
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                                  faq.status === 'published'
                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-400'
                                }`}
                              >
                                {faq.status === 'published' ? 'প্রকাশিত' : 'খসড়া'}
                              </button>
                            </td>

                            <td className="py-3.5 px-4 text-center text-xs text-slate-500 font-mono">
                              {formatBanglaDate(faq.updatedAt)}
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Link
                                  to={`/admin/faqs/${faq.id}`}
                                  className="p-1.5 text-slate-500 hover:text-cyan-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('প্রিভিউ দেখুন', 'View Details')}
                                >
                                  <Eye className="w-4 h-4" />
                                </Link>
                                <Link
                                  to={`/admin/faqs/${faq.id}/edit`}
                                  className="p-1.5 text-slate-500 hover:text-blue-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('সম্পাদনা', 'Edit FAQ')}
                                >
                                  <Edit className="w-4 h-4" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmFaq(faq)}
                                  className="p-1.5 text-slate-500 hover:text-rose-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('মুছে ফেলুন', 'Delete')}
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
                    {filteredFaqs.map(faq => (
                      <div key={faq.id} className="p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200">
                            {faq.categoryName}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              faq.status === 'published'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-slate-100 text-slate-700 border border-slate-300'
                            }`}
                          >
                            {faq.status === 'published' ? 'প্রকাশিত' : 'খসড়া'}
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                          {faq.question}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                          {faq.answer}
                        </p>

                        <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                          <span>আপডেট: {formatBanglaDate(faq.updatedAt)}</span>
                          <div className="flex items-center gap-1.5">
                            <Link
                              to={`/admin/faqs/${faq.id}`}
                              className="p-1 text-slate-600 hover:text-cyan-600"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link
                              to={`/admin/faqs/${faq.id}/edit`}
                              className="p-1 text-blue-600 hover:text-blue-700"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmFaq(faq)}
                              className="p-1 text-rose-600 hover:text-rose-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* FAQ Details Preview Modal (/admin/faqs/:id) */}
        {selectedFaq && !isEditView && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
              <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-600 flex items-center justify-center">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      {selectedFaq.categoryName}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {selectedFaq.question}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/admin/faqs')}
                  className="p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Answer Body */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 leading-relaxed text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line">
                {selectedFaq.answer}
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl text-center">
                <div>
                  <span className="text-slate-500 block">স্ট্যাটাস:</span>
                  <strong className={selectedFaq.status === 'published' ? 'text-emerald-600 mt-0.5 block' : 'text-slate-500 mt-0.5 block'}>
                    {selectedFaq.status === 'published' ? 'প্রকাশিত' : 'খসড়া'}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">ভিউস:</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block font-mono">
                    {toBnDigits(selectedFaq.views || 0)} বার
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">সর্বশেষ আপডেট:</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block font-mono">
                    {formatBanglaDate(selectedFaq.updatedAt)}
                  </strong>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(selectedFaq)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    selectedFaq.status === 'published'
                      ? 'border-amber-300 text-amber-700 hover:bg-amber-50'
                      : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  {selectedFaq.status === 'published' ? 'খসড়া করুন' : 'প্রকাশ করুন'}
                </button>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/admin/faqs/${selectedFaq.id}/edit`}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    এডিট করুন
                  </Link>
                  <Button
                    variant="outline"
                    onClick={() => navigate('/admin/faqs')}
                  >
                    বন্ধ করুন
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Category Modal (Add / Edit) */}
        {categoryModalMode && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                {categoryModalMode === 'edit' ? 'FAQ ক্যাটাগরি সম্পাদনা' : 'নতুন FAQ ক্যাটাগরি'}
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                ব্যবহারকারীদের প্রশ্নের সহজ শ্রেণিবিন্যাসের জন্য ক্যাটাগরি প্রস্তুত করুন।
              </p>

              <form onSubmit={handleSaveCategory} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ক্যাটাগরির বাংলা নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={catNameBn}
                    onChange={e => setCatNameBn(e.target.value)}
                    placeholder="যেমন: নোটিফিকেশন ও অ্যালার্ট"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ইংরেজি নাম
                  </label>
                  <input
                    type="text"
                    value={catNameEn}
                    onChange={e => setCatNameEn(e.target.value)}
                    placeholder="e.g. Notifications & Alerts"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    সংক্ষিপ্ত পরিচিতি
                  </label>
                  <textarea
                    rows={2}
                    value={catDescBn}
                    onChange={e => setCatDescBn(e.target.value)}
                    placeholder="এই ক্যাটাগরির অন্তর্ভুক্ত প্রশ্নের ধরন..."
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setCategoryModalMode(null);
                      setEditingCategory(null);
                    }}
                  >
                    বাতিল
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="bg-cyan-600 hover:bg-cyan-700 text-white"
                  >
                    সংরক্ষণ করুন
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal for FAQ */}
        {deleteConfirmFaq && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                আপনি কি নিশ্চিত?
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                "{deleteConfirmFaq.question}" সাধারণ জিজ্ঞাসাটি তালিকা থেকে মুছে ফেলা হবে।
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setDeleteConfirmFaq(null)}
                >
                  বাতিল
                </Button>
                <Button
                  variant="primary"
                  className="bg-rose-600 hover:bg-rose-700 text-white"
                  onClick={() => handleDeleteFaq(deleteConfirmFaq)}
                >
                  মুছে ফেলুন
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Status Confirmation Modal for FAQ */}
        {statusConfirmFaq && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                FAQ স্ট্যাটাস পরিবর্তন
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                আপনি কি প্রশ্নটি{' '}
                <strong className={statusConfirmFaq.status === 'published' ? 'text-amber-600' : 'text-emerald-600'}>
                  {statusConfirmFaq.status === 'published' ? 'খসড়া (Draft)' : 'প্রকাশিত (Published)'}
                </strong>{' '}
                করতে চান?
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStatusConfirmFaq(null)}
                >
                  বাতিল
                </Button>
                <Button
                  variant="primary"
                  className={statusConfirmFaq.status === 'published' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'}
                  onClick={() => handleToggleStatus(statusConfirmFaq)}
                >
                  নিশ্চিত করুন
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Category Confirmation Modal */}
        {deleteConfirmCat && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                ক্যাটাগরি মুছে ফেলা
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                "{deleteConfirmCat.nameBn}" ক্যাটাগরি মুছে ফেলার আগে নিশ্চিত করুন এতে কোনো প্রশ্ন যুক্ত নেই।
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setDeleteConfirmCat(null)}
                >
                  বাতিল
                </Button>
                <Button
                  variant="primary"
                  className="bg-rose-600 hover:bg-rose-700 text-white"
                  onClick={() => handleDeleteCategory(deleteConfirmCat)}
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

