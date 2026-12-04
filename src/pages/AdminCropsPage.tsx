import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import { AdminCrop, CropCategory, CropStatus } from '../types/crop';
import {
  getCrops,
  saveCrops,
  addCrop,
  updateCrop,
  deleteCrop,
  toggleCropStatus,
  incrementCropViews,
  getCropCategories,
  addCropCategory,
  updateCropCategory,
  deleteCropCategory,
  toggleCropCategoryStatus
} from '../services/cropStorage';
import { getProblems } from '../services/problemStorage';
import {
  Sprout,
  CheckCircle2,
  AlertCircle,
  Eye,
  Plus,
  Search,
  Filter,
  RotateCcw,
  Edit,
  Trash2,
  Layers,
  Calendar,
  Clock,
  Sparkles,
  TrendingUp,
  X,
  Check,
  ChevronRight,
  Droplets,
  Bug,
  Shield,
  FileText,
  AlertTriangle,
  ArrowLeft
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

export const AdminCropsPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const { id: paramCropId } = useParams<{ id?: string }>();

  // Determine current active sub-view from URL
  const isAddView = location.pathname.endsWith('/add');
  const isCategoriesView = location.pathname.endsWith('/categories');
  const isEditView = location.pathname.endsWith('/edit');
  const isDetailView = !isAddView && !isCategoriesView && !isEditView && Boolean(paramCropId);

  // Storage states
  const [crops, setCrops] = useState<AdminCrop[]>([]);
  const [categories, setCategories] = useState<CropCategory[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | CropStatus>('all');
  const [seasonFilter, setSeasonFilter] = useState('all');

  // Modals & Action States
  const [selectedCrop, setSelectedCrop] = useState<AdminCrop | null>(null);
  const [deleteConfirmCrop, setDeleteConfirmCrop] = useState<AdminCrop | null>(null);
  const [statusConfirmCrop, setStatusConfirmCrop] = useState<AdminCrop | null>(null);

  // Category Modal State
  const [categoryModalMode, setCategoryModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingCategory, setEditingCategory] = useState<CropCategory | null>(null);
  const [catNameBn, setCatNameBn] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catDescBn, setCatDescBn] = useState('');
  const [deleteConfirmCat, setDeleteConfirmCat] = useState<CropCategory | null>(null);

  // Add / Edit Form State
  const [cropFormId, setCropFormId] = useState<string | null>(null);
  const [formNameBn, setFormNameBn] = useState('');
  const [formNameEn, setFormNameEn] = useState('');
  const [formBotanical, setFormBotanical] = useState('');
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formSeasonBn, setFormSeasonBn] = useState('');
  const [formSeasonEn, setFormSeasonEn] = useState('');
  const [formPeriodBn, setFormPeriodBn] = useState('');
  const [formSoilBn, setFormSoilBn] = useState('');
  const [formShortDescBn, setFormShortDescBn] = useState('');
  const [formFullDescBn, setFormFullDescBn] = useState('');
  const [formFertilizerBn, setFormFertilizerBn] = useState('');
  const [formDiseasesBn, setFormDiseasesBn] = useState('');
  const [formStatus, setFormStatus] = useState<CropStatus>('active');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load Crops & Categories
  useEffect(() => {
    const loadedCrops = getCrops();
    const loadedCats = getCropCategories();
    setCrops(loadedCrops);
    setCategories(loadedCats);
  }, [refreshTrigger]);

  // Handle URL param selection for Detail or Edit view
  useEffect(() => {
    if (paramCropId) {
      const match = crops.find(c => c.id === paramCropId);
      if (match) {
        setSelectedCrop(match);
        incrementCropViews(match.id);
        if (isEditView) {
          populateFormWithCrop(match);
        }
      }
    } else {
      setSelectedCrop(null);
    }
  }, [paramCropId, crops, isEditView]);

  const populateFormWithCrop = (c: AdminCrop) => {
    setCropFormId(c.id);
    setFormNameBn(c.nameBn);
    setFormNameEn(c.nameEn);
    setFormBotanical(c.botanicalName || '');
    setFormCategoryId(c.categoryId);
    setFormImage(c.image);
    setFormSeasonBn(c.seasonBn);
    setFormSeasonEn(c.seasonEn || '');
    setFormPeriodBn(c.cultivationPeriodBn);
    setFormSoilBn(c.soilTypeBn);
    setFormShortDescBn(c.shortDescBn);
    setFormFullDescBn(c.fullDescBn);
    setFormFertilizerBn(c.fertilizerAndIrrigationBn);
    setFormDiseasesBn(c.commonDiseasesBn.join(', '));
    setFormStatus(c.status);
  };

  const resetCropForm = () => {
    setCropFormId(null);
    setFormNameBn('');
    setFormNameEn('');
    setFormBotanical('');
    setFormCategoryId(categories[0]?.id || 'cat-cereal');
    setFormImage('https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=800&q=80');
    setFormSeasonBn('রবি মৌসুম (কার্তিক – চৈত্র)');
    setFormSeasonEn('Rabi Season');
    setFormPeriodBn('৯০ - ১২০ দিন');
    setFormSoilBn('উর্বর দোআঁশ ও এঁটেল দোআঁশ মাটি');
    setFormShortDescBn('');
    setFormFullDescBn('');
    setFormFertilizerBn('');
    setFormDiseasesBn('');
    setFormStatus('active');
  };

  // Switch to Add View
  const handleOpenAddCrop = () => {
    resetCropForm();
    navigate('/admin/crops/add');
  };

  // Submit Add / Edit Crop
  const handleSubmitCropForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNameBn.trim()) {
      showToast('ফসলের বাংলা নাম প্রদান করা আবশ্যক।', 'error');
      return;
    }
    if (!formCategoryId) {
      showToast('ফসলের ক্যাটাগরি নির্বাচন করুন।', 'error');
      return;
    }

    setIsSubmitting(true);
    const selectedCat = categories.find(c => c.id === formCategoryId);
    const diseasesArray = formDiseasesBn
      .split(',')
      .map(d => d.trim())
      .filter(Boolean);

    try {
      if (cropFormId) {
        // Edit existing
        updateCrop(cropFormId, {
          nameBn: formNameBn.trim(),
          nameEn: formNameEn.trim(),
          botanicalName: formBotanical.trim(),
          categoryId: formCategoryId,
          categoryBn: selectedCat?.nameBn || 'অন্যান্য',
          categoryEn: selectedCat?.nameEn || 'Others',
          image: formImage.trim() || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
          seasonBn: formSeasonBn.trim(),
          seasonEn: formSeasonEn.trim(),
          cultivationPeriodBn: formPeriodBn.trim(),
          soilTypeBn: formSoilBn.trim(),
          shortDescBn: formShortDescBn.trim(),
          fullDescBn: formFullDescBn.trim(),
          fertilizerAndIrrigationBn: formFertilizerBn.trim(),
          commonDiseasesBn: diseasesArray.length > 0 ? diseasesArray : ['সাধারণ রোগবালাই'],
          status: formStatus
        });
        showToast('ফসলের তথ্য সফলভাবে আপডেট করা হয়েছে।', 'success');
      } else {
        // Add new
        addCrop({
          nameBn: formNameBn.trim(),
          nameEn: formNameEn.trim(),
          botanicalName: formBotanical.trim(),
          categoryId: formCategoryId,
          categoryBn: selectedCat?.nameBn || 'অন্যান্য',
          categoryEn: selectedCat?.nameEn || 'Others',
          image: formImage.trim() || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
          seasonBn: formSeasonBn.trim(),
          seasonEn: formSeasonEn.trim(),
          cultivationPeriodBn: formPeriodBn.trim(),
          soilTypeBn: formSoilBn.trim(),
          shortDescBn: formShortDescBn.trim(),
          fullDescBn: formFullDescBn.trim(),
          fertilizerAndIrrigationBn: formFertilizerBn.trim(),
          commonDiseasesBn: diseasesArray.length > 0 ? diseasesArray : ['সাধারণ রোগবালাই'],
          status: formStatus
        });
        showToast('নতুন ফসল সফলভাবে যুক্ত করা হয়েছে।', 'success');
      }

      setRefreshTrigger(prev => prev + 1);
      navigate('/admin/crops');
    } catch (err: any) {
      showToast(err?.message || 'সংরক্ষণ ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle Crop Status
  const handleToggleCropStatus = (c: AdminCrop) => {
    try {
      const updated = toggleCropStatus(c.id);
      showToast(`"${updated.nameBn}" ফসল ${updated.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'} করা হয়েছে।`, 'success');
      setRefreshTrigger(prev => prev + 1);
      setStatusConfirmCrop(null);
    } catch (err: any) {
      showToast(err?.message || 'স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Delete Crop
  const handleDeleteCrop = (c: AdminCrop) => {
    try {
      deleteCrop(c.id);
      showToast(`"${c.nameBn}" ফসল সফলভাবে মুছে ফেলা হয়েছে।`, 'success');
      setRefreshTrigger(prev => prev + 1);
      setDeleteConfirmCrop(null);
      if (selectedCrop?.id === c.id) {
        navigate('/admin/crops');
      }
    } catch (err: any) {
      showToast(err?.message || 'মুছে ফেলা ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Category Operations
  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catNameBn.trim()) {
      showToast('ক্যাটাগরির বাংলা নাম প্রদান করুন।', 'error');
      return;
    }

    try {
      if (categoryModalMode === 'edit' && editingCategory) {
        updateCropCategory(editingCategory.id, {
          nameBn: catNameBn.trim(),
          nameEn: catNameEn.trim(),
          descriptionBn: catDescBn.trim()
        });
        showToast('ক্যাটাগরি আপডেট সফল হয়েছে।', 'success');
      } else {
        addCropCategory({
          nameBn: catNameBn.trim(),
          nameEn: catNameEn.trim(),
          descriptionBn: catDescBn.trim(),
          status: 'active'
        });
        showToast('নতুন ক্যাটাগরি তৈরি সফল হয়েছে।', 'success');
      }
      setRefreshTrigger(prev => prev + 1);
      setCategoryModalMode(null);
      setEditingCategory(null);
    } catch (err: any) {
      showToast(err?.message || 'ক্যাটাগরি সংরক্ষণ ব্যর্থ হয়েছে।', 'error');
    }
  };

  const handleDeleteCategory = (cat: CropCategory) => {
    try {
      deleteCropCategory(cat.id);
      showToast(`"${cat.nameBn}" ক্যাটাগরি মুছে ফেলা হয়েছে।`, 'success');
      setRefreshTrigger(prev => prev + 1);
      setDeleteConfirmCat(null);
    } catch (err: any) {
      showToast(err?.message || 'ক্যাটাগরি মোছা সম্ভব হয়নি।', 'error');
    }
  };

  const handleToggleCatStatus = (cat: CropCategory) => {
    try {
      const updated = toggleCropCategoryStatus(cat.id);
      showToast(`"${updated.nameBn}" ক্যাটাগরি ${updated.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'} করা হয়েছে।`, 'success');
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Overview Statistics
  const totalCropsCount = crops.length;
  const activeCropsCount = crops.filter(c => c.status === 'active').length;
  const totalCategoriesCount = categories.length;
  const topViewedCrop = useMemo(() => {
    if (crops.length === 0) return null;
    return [...crops].sort((a, b) => (b.views || 0) - (a.views || 0))[0];
  }, [crops]);

  // Filtered crops list
  const filteredCrops = useMemo(() => {
    return crops.filter(crop => {
      // Search
      const search = searchTerm.trim().toLowerCase();
      if (search) {
        const matchBn = crop.nameBn.toLowerCase().includes(search);
        const matchEn = crop.nameEn.toLowerCase().includes(search);
        const matchCat = crop.categoryBn.toLowerCase().includes(search);
        const matchBotanical = (crop.botanicalName || '').toLowerCase().includes(search);
        if (!matchBn && !matchEn && !matchCat && !matchBotanical) return false;
      }
      // Category filter
      if (categoryFilter !== 'all' && crop.categoryId !== categoryFilter) {
        return false;
      }
      // Status filter
      if (statusFilter !== 'all' && crop.status !== statusFilter) {
        return false;
      }
      // Season filter
      if (seasonFilter !== 'all') {
        if (!crop.seasonBn.includes(seasonFilter)) return false;
      }
      return true;
    });
  }, [crops, searchTerm, categoryFilter, statusFilter, seasonFilter]);

  // Related Problems for Selected Crop
  const relatedProblems = useMemo(() => {
    if (!selectedCrop) return [];
    const allProblems = getProblems();
    return allProblems.filter(p => p.cropName.toLowerCase().includes(selectedCrop.nameBn.toLowerCase()));
  }, [selectedCrop]);

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6 pb-12">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
              <Link to="/admin/dashboard" className="hover:text-emerald-600 transition-colors">
                {t('অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {t('ফসল ব্যবস্থাপনা', 'Crop Management')}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Sprout className="w-8 h-8 text-emerald-600" />
              {t('ফসল ব্যবস্থাপনা কনসোল', 'Crop Management Console')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t(
                'বাংলাদেশের প্রধান খাদ্যশস্য, অর্থকরী ফসল, চাষাবাদ নির্দেশিকা ও রোগবালাই ডেটাবেজ নিয়ন্ত্রণ ও পরিচালনা।',
                'Manage national crops database, agricultural cultivation guidelines, and common pests/diseases.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/admin/crops/categories"
              className={`px-3.5 py-2 rounded-lg text-sm font-medium border flex items-center gap-2 transition-colors ${
                isCategoriesView
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              <Layers className="w-4 h-4 text-emerald-600" />
              {t('ক্যাটাগরি ব্যবস্থাপনা', 'Manage Categories')}
            </Link>

            <Link
              to="/admin/crops/add"
              onClick={handleOpenAddCrop}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm shadow-emerald-600/20 transition-all hover:shadow"
            >
              <Plus className="w-4 h-4" />
              {t('নতুন ফসল যুক্ত করুন', 'Add New Crop')}
            </Link>
          </div>
        </div>

        {/* 1. Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('মোট ফসল', 'Total Crops')}
                </p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {toBnDigits(totalCropsCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
                <Sprout className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              {t('জাতীয় ও আঞ্চলিক সব জাত অন্তর্ভুক্ত', 'Includes national and regional crops')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('সক্রিয় ফসল', 'Active Crops')}
                </p>
                <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {toBnDigits(activeCropsCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('কৃষক ও বিশেষজ্ঞরা সরাসরি ব্যবহার করতে পারছেন', 'Directly accessible in advisory catalog')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('ফসলের ক্যাটাগরি', 'Crop Categories')}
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
              {t('শস্য, সবজি, ফল, মসলা ও ডাল জাতীয় শ্রেণি', 'Grains, vegetables, fruits, spices')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('জনপ্রিয় / সর্বাধিক দেখা', 'Most Popular Crop')}
                </p>
                <h3 className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-1 truncate max-w-[140px]">
                  {topViewedCrop?.nameBn || 'ধান'}
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-amber-500" />
              {toBnDigits(topViewedCrop?.views || 0)} {t('বার পরিদর্শন করা হয়েছে', 'views recorded')}
            </p>
          </div>
        </div>

        {/* View Switcher: Add / Edit Form vs Categories vs Main List */}
        {isAddView || isEditView ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/admin/crops')}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-600 dark:text-slate-300"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {isEditView ? t('ফসলের তথ্য সম্পাদনা করুন', 'Edit Crop Details') : t('নতুন ফসলের তথ্য অন্তর্ভুক্তি', 'Add New Crop')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('ফসলের চাষাবাদ নির্দেশিকা, সারের মাত্রা ও রোগবালাইয়ের বিবরণ সতর্কতার সাথে পূরণ করুন।', 'Provide accurate cultivation guidelines, fertilizer details, and disease profiles.')}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitCropForm} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('ফসলের বাংলা নাম *', 'Crop Name (Bangla) *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formNameBn}
                    onChange={e => setFormNameBn(e.target.value)}
                    placeholder="যেমন: আলু, টমেটো, বোরো ধান"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('ইংরেজি নাম', 'Crop Name (English)')}
                  </label>
                  <input
                    type="text"
                    value={formNameEn}
                    onChange={e => setFormNameEn(e.target.value)}
                    placeholder="e.g. Potato, Tomato, Rice"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('উদ্ভিদতাত্ত্বিক বা বৈজ্ঞানিক নাম', 'Botanical / Scientific Name')}
                  </label>
                  <input
                    type="text"
                    value={formBotanical}
                    onChange={e => setFormBotanical(e.target.value)}
                    placeholder="e.g. Solanum tuberosum"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 italic"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('ফসলের ক্যাটাগরি *', 'Crop Category *')}
                  </label>
                  <select
                    value={formCategoryId}
                    onChange={e => setFormCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nameBn} ({cat.nameEn})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('উপযুক্ত মৌসুম', 'Cultivation Season')}
                  </label>
                  <input
                    type="text"
                    value={formSeasonBn}
                    onChange={e => setFormSeasonBn(e.target.value)}
                    placeholder="যেমন: কার্তিক – ফাল্গুন (রবি মৌসুম)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('চাষের সময়কাল / পরিপক্বতা', 'Maturity / Growth Period')}
                  </label>
                  <input
                    type="text"
                    value={formPeriodBn}
                    onChange={e => setFormPeriodBn(e.target.value)}
                    placeholder="যেমন: ৮৫ - ১০০ দিন"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('ফসলের ছবি (URL)', 'Cover Image URL')}
                  </label>
                  <input
                    type="url"
                    value={formImage}
                    onChange={e => setFormImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 font-mono text-xs"
                  />
                  {formImage && (
                    <div className="mt-2 w-32 h-20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                      <img src={formImage} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('মাটির উপযোগী ধরন', 'Suitable Soil Type')}
                  </label>
                  <input
                    type="text"
                    value={formSoilBn}
                    onChange={e => setFormSoilBn(e.target.value)}
                    placeholder="যেমন: উর্বর দোআঁশ, পলি দোআঁশ বা এঁটেল মাটি"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />

                  <div className="mt-4">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t('প্রাথমিক স্ট্যাটাস', 'Initial Status')}
                    </label>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 cursor-pointer text-sm">
                        <input
                          type="radio"
                          name="statusRadio"
                          checked={formStatus === 'active'}
                          onChange={() => setFormStatus('active')}
                          className="text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">সক্রিয় (Active)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-sm">
                        <input
                          type="radio"
                          name="statusRadio"
                          checked={formStatus === 'inactive'}
                          onChange={() => setFormStatus('inactive')}
                          className="text-slate-600 focus:ring-slate-500"
                        />
                        <span className="text-slate-500">নিষ্ক্রিয় (Inactive)</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('সংক্ষিপ্ত বিবরণ', 'Short Summary')}
                </label>
                <textarea
                  rows={2}
                  value={formShortDescBn}
                  onChange={e => setFormShortDescBn(e.target.value)}
                  placeholder="ফসলের সংক্ষিপ্ত পরিচয় ও প্রধান উপকারিতা..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('বিস্তারিত চাষাবাদ ও পরিচর্যা নির্দেশিকা', 'Comprehensive Cultivation Guidelines')}
                </label>
                <textarea
                  rows={4}
                  value={formFullDescBn}
                  onChange={e => setFormFullDescBn(e.target.value)}
                  placeholder="জমি তৈরি, বীজ বপন, চারা রোপণ ও আগাছা দমন সংক্রান্ত পূর্ণাঙ্গ তথ্য..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('সার প্রয়োগ ও সেচ ব্যবস্থাপনা', 'Fertilizer & Irrigation Schedule')}
                  </label>
                  <textarea
                    rows={3}
                    value={formFertilizerBn}
                    onChange={e => setFormFertilizerBn(e.target.value)}
                    placeholder="ইউরিয়া, টিএসপি, পটাশ সার প্রয়োগের কিস্তি ও সেচের সঠিক সময়..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('সাধারণ রোগ ও বালাই (কমা দিয়ে আলাদা করুন)', 'Common Pests & Diseases (Comma separated)')}
                  </label>
                  <textarea
                    rows={3}
                    value={formDiseasesBn}
                    onChange={e => setFormDiseasesBn(e.target.value)}
                    placeholder="যেমন: নাবি ধসা, পাতা কোঁকড়ানো রোগ, জাবপোকা, ফল ছিদ্রকারী পোকা"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/admin/crops')}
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
                  {isEditView ? t('তথ্য সংরক্ষণ করুন', 'Save Changes') : t('ফসল যোগ করুন', 'Add Crop')}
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
                  onClick={() => navigate('/admin/crops')}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-600 dark:text-slate-300"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-purple-600" />
                    {t('ফসলের ক্যাটাগরি ব্যবস্থাপনা', 'Crop Category Management')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('ফসলের শ্রেণিবিভাগ তৈরি, সম্পাদনা ও স্ট্যাটাস নিয়ন্ত্রণ।', 'Organize crops into systematic agricultural categories.')}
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
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                {t('নতুন ক্যাটাগরি তৈরি', 'Create Category')}
              </Button>
            </div>

            {/* Categories Table */}
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">{t('ক্যাটাগরির নাম', 'Category Name')}</th>
                    <th className="py-3 px-4">{t('ইংরেজি নাম', 'English Name')}</th>
                    <th className="py-3 px-4">{t('বিবরণ', 'Description')}</th>
                    <th className="py-3 px-4 text-center">{t('মোট ফসল', 'Crops Count')}</th>
                    <th className="py-3 px-4 text-center">{t('স্ট্যাটাস', 'Status')}</th>
                    <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {categories.map(cat => {
                    const assignedCount = crops.filter(c => c.categoryId === cat.id).length;
                    return (
                      <tr key={cat.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                          {cat.nameBn}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-mono text-xs">
                          {cat.nameEn}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 text-xs max-w-xs truncate">
                          {cat.descriptionBn || '—'}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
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
                            {cat.status === 'active' ? t('সক্রিয়', 'Active') : t('নিষ্ক্রিয়', 'Inactive')}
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
                              className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
                <div className="md:col-span-4 relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder={t('ফসলের নাম বা বৈজ্ঞানিক নাম খুঁজুন...', 'Search crop name or scientific name...')}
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
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">{t('সকল ক্যাটাগরি', 'All Categories')}</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nameBn}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Season Filter */}
                <div className="md:col-span-2">
                  <select
                    value={seasonFilter}
                    onChange={e => setSeasonFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">{t('সকল মৌসুম', 'All Seasons')}</option>
                    <option value="রবি">রবি মৌসুম (শীতকাল)</option>
                    <option value="খরিফ">খরিফ মৌসুম (গ্রীষ্ম/বর্ষা)</option>
                    <option value="বছরব্যাপী">বছরব্যাপী</option>
                  </select>
                </div>

                {/* Status Filter */}
                <div className="md:col-span-2">
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">{t('সকল স্ট্যাটাস', 'All Status')}</option>
                    <option value="active">{t('সক্রিয় ফসল', 'Active Crops')}</option>
                    <option value="inactive">{t('নিষ্ক্রিয় ফসল', 'Inactive Crops')}</option>
                  </select>
                </div>

                {/* Reset */}
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setCategoryFilter('all');
                      setSeasonFilter('all');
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

            {/* Crops Table (Desktop) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  {t('ফসলের তালিকা', 'Crops Directory')} ({toBnDigits(filteredCrops.length)} {t('টি ফসল প্রদর্শিত', 'crops displayed')})
                </p>
                <Link
                  to="/admin/crops/all"
                  className="text-xs font-medium text-emerald-600 hover:underline"
                >
                  {t('তালিকা রিফ্রেশ', 'Refresh Directory')}
                </Link>
              </div>

              {filteredCrops.length === 0 ? (
                <div className="py-16 text-center">
                  <Sprout className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                  <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                    {t('কোনো ফসল খুঁজে পাওয়া যায়নি', 'No Crops Found')}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                    {t('আপনার ফিল্টার বা সার্চ শব্দের সাথে মিল রেখে কোনো ফসল নেই। পুনরায় চেষ্টা করুন বা নতুন ফসল যোগ করুন।', 'Try adjusting your search criteria or add a new crop.')}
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
                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs uppercase font-semibold">
                        <tr>
                          <th className="py-3 px-4">{t('ছবি ও ফসলের নাম', 'Crop & Name')}</th>
                          <th className="py-3 px-4">{t('ক্যাটাগরি', 'Category')}</th>
                          <th className="py-3 px-4">{t('মৌসুম ও সময়কাল', 'Season & Duration')}</th>
                          <th className="py-3 px-4 text-center">{t('ভিউস', 'Views')}</th>
                          <th className="py-3 px-4 text-center">{t('স্ট্যাটাস', 'Status')}</th>
                          <th className="py-3 px-4 text-center">{t('সর্বশেষ আপডেট', 'Last Updated')}</th>
                          <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {filteredCrops.map(crop => (
                          <tr
                            key={crop.id}
                            className="hover:bg-emerald-50/40 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={crop.image}
                                  alt={crop.nameBn}
                                  className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                                />
                                <div>
                                  <Link
                                    to={`/admin/crops/${crop.id}`}
                                    className="font-bold text-slate-900 dark:text-white hover:text-emerald-600 transition-colors"
                                  >
                                    {crop.nameBn}
                                  </Link>
                                  <p className="text-xs text-slate-500 font-mono">
                                    {crop.nameEn}
                                  </p>
                                  {crop.botanicalName && (
                                    <p className="text-[11px] text-slate-400 italic">
                                      {crop.botanicalName}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-4">
                              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                                {crop.categoryBn}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-xs">
                              <p className="text-slate-800 dark:text-slate-200 font-medium flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                                {crop.seasonBn}
                              </p>
                              <p className="text-slate-500 mt-0.5 flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                {crop.cultivationPeriodBn}
                              </p>
                            </td>

                            <td className="py-3 px-4 text-center font-mono text-xs text-slate-600 dark:text-slate-300">
                              {toBnDigits(crop.views || 0)}
                            </td>

                            <td className="py-3 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => setStatusConfirmCrop(crop)}
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                                  crop.status === 'active'
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300'
                                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border-slate-300'
                                }`}
                              >
                                {crop.status === 'active' ? t('সক্রিয়', 'Active') : t('নিষ্ক্রিয়', 'Inactive')}
                              </button>
                            </td>

                            <td className="py-3 px-4 text-center text-xs text-slate-500 font-mono">
                              {formatBanglaDate(crop.updatedAt)}
                            </td>

                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Link
                                  to={`/admin/crops/${crop.id}`}
                                  className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('বিস্তারিত দেখুন', 'View Details')}
                                >
                                  <Eye className="w-4 h-4" />
                                </Link>
                                <Link
                                  to={`/admin/crops/${crop.id}/edit`}
                                  className="p-1.5 text-slate-500 hover:text-blue-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('সম্পাদনা', 'Edit')}
                                >
                                  <Edit className="w-4 h-4" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmCrop(crop)}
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
                    {filteredCrops.map(crop => (
                      <div key={crop.id} className="p-4 space-y-3">
                        <div className="flex items-start gap-3">
                          <img
                            src={crop.image}
                            alt={crop.nameBn}
                            className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-bold text-slate-900 dark:text-white truncate">
                                {crop.nameBn}
                              </h4>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  crop.status === 'active'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : 'bg-slate-100 text-slate-700 border border-slate-300'
                                }`}
                              >
                                {crop.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-mono">{crop.nameEn}</p>
                            <span className="inline-block mt-1 px-2 py-0.5 rounded text-[11px] font-medium bg-purple-50 text-purple-700 border border-purple-200">
                              {crop.categoryBn}
                            </span>
                          </div>
                        </div>

                        <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-lg">
                          <p className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                            <span>মৌসুম:</span> {crop.seasonBn}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>মেয়াদ:</span> {crop.cultivationPeriodBn}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5 text-amber-500" />
                            <span>ভিউস:</span> {toBnDigits(crop.views || 0)} বার
                          </p>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <Link
                            to={`/admin/crops/${crop.id}`}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {t('বিস্তারিত', 'Details')}
                          </Link>
                          <Link
                            to={`/admin/crops/${crop.id}/edit`}
                            className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium flex items-center gap-1"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            {t('এডিট', 'Edit')}
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmCrop(crop)}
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
        {/* CROP DETAILS MODAL (When viewing /admin/crops/:id)       */}
        {/* ======================================================== */}
        {selectedCrop && !isEditView && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              {/* Header with image */}
              <div className="relative h-48 md:h-60 w-full overflow-hidden">
                <img
                  src={selectedCrop.image}
                  alt={selectedCrop.nameBn}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent flex items-end p-6">
                  <div className="text-white">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-600 text-white mb-2 inline-block">
                      {selectedCrop.categoryBn}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold">{selectedCrop.nameBn}</h2>
                    <p className="text-sm text-slate-200 font-mono">
                      {selectedCrop.nameEn} {selectedCrop.botanicalName && `• ${selectedCrop.botanicalName}`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/admin/crops')}
                  className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/60 text-white hover:bg-slate-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6">
                {/* Meta details */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl text-xs">
                  <div>
                    <span className="text-slate-500 block">উপযুক্ত মৌসুম</span>
                    <strong className="text-slate-900 dark:text-white mt-0.5 block">{selectedCrop.seasonBn}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">পরিপক্বতার সময়</span>
                    <strong className="text-slate-900 dark:text-white mt-0.5 block">{selectedCrop.cultivationPeriodBn}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">মাটির ধরন</span>
                    <strong className="text-slate-900 dark:text-white mt-0.5 block">{selectedCrop.soilTypeBn}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">স্ট্যাটাস</span>
                    <strong className={selectedCrop.status === 'active' ? 'text-emerald-600 mt-0.5 block' : 'text-slate-500 mt-0.5 block'}>
                      {selectedCrop.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                    </strong>
                  </div>
                </div>

                {/* Cultivation guide */}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
                    <Sprout className="w-4 h-4 text-emerald-600" />
                    চাষাবাদ ও পরিচর্যা নির্দেশিকা
                  </h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-emerald-50/40 dark:bg-slate-800/40 p-4 rounded-xl border border-emerald-100 dark:border-slate-700">
                    {selectedCrop.fullDescBn || selectedCrop.shortDescBn}
                  </p>
                </div>

                {/* Fertilizer and Irrigation */}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
                    <Droplets className="w-4 h-4 text-blue-600" />
                    সার প্রয়োগ ও সেচ ব্যবস্থাপনা
                  </h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-blue-50/40 dark:bg-slate-800/40 p-4 rounded-xl border border-blue-100 dark:border-slate-700">
                    {selectedCrop.fertilizerAndIrrigationBn || 'তথ্য পাওয়া যায়নি।'}
                  </p>
                </div>

                {/* Common diseases */}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
                    <Bug className="w-4 h-4 text-rose-600" />
                    সাধারণ রোগ ও ক্ষতিকর বালাই
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCrop.commonDiseasesBn.map((d, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1.5"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Related Problems in system */}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    সম্পর্কিত কৃষি সমস্যা ({toBnDigits(relatedProblems.length)} টি নথিভুক্ত)
                  </h4>
                  {relatedProblems.length === 0 ? (
                    <p className="text-xs text-slate-500 italic bg-slate-50 p-3 rounded-lg">
                      বর্তমানে এই ফসলের কোনো অপেক্ষমাণ অভিযোগ বা সমস্যা নথিভুক্ত নেই।
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {relatedProblems.map(p => (
                        <div key={p.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">{p.title}</p>
                            <p className="text-slate-500 mt-0.5">কৃষক: {p.farmerName} • {p.farmerLocation}</p>
                          </div>
                          <Link
                            to={`/admin/problems/${p.id}`}
                            className="text-emerald-600 font-medium hover:underline flex items-center gap-1"
                          >
                            দেখুন <ChevronRight className="w-3 h-3" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleToggleCropStatus(selectedCrop)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border ${
                      selectedCrop.status === 'active'
                        ? 'border-amber-300 text-amber-700 hover:bg-amber-50'
                        : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    {selectedCrop.status === 'active' ? 'ফসলটি নিষ্ক্রিয় করুন' : 'ফসলটি সক্রিয় করুন'}
                  </button>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/admin/crops/${selectedCrop.id}/edit`}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      তথ্য এডিট করুন
                    </Link>
                    <Button
                      variant="outline"
                      onClick={() => navigate('/admin/crops')}
                    >
                      বন্ধ করুন
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Category Add/Edit Modal */}
        {categoryModalMode && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                {categoryModalMode === 'edit' ? 'ক্যাটাগরি সম্পাদনা' : 'নতুন ফসলের ক্যাটাগরি তৈরি'}
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                ক্যাটাগরির বিবরণ কৃষক ও বিজ্ঞানীদের ফসল শনাক্তকরণে সহায়তা করবে।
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
                    placeholder="যেমন: ডাল, তেলবীজ, মসলা"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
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
                    placeholder="e.g. Pulses, Spices"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ক্যাটাগরি পরিচিতি / সংক্ষিপ্ত বিবরণ
                  </label>
                  <textarea
                    rows={2}
                    value={catDescBn}
                    onChange={e => setCatDescBn(e.target.value)}
                    placeholder="এই ক্যাটাগরিতে অন্তর্ভুক্ত প্রধান ফসলের উদাহরণ..."
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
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
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    সংরক্ষণ করুন
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal for Crop */}
        {deleteConfirmCrop && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                আপনি কি নিশ্চিত?
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                "{deleteConfirmCrop.nameBn}" ফসলটি সম্পূর্ণভাবে ডেটাবেজ থেকে মুছে ফেলা হবে। এই কাজটি পূর্বাবস্থায় ফিরিয়ে আনা সম্ভব নয়।
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setDeleteConfirmCrop(null)}
                >
                  না, বাতিল
                </Button>
                <Button
                  variant="primary"
                  className="bg-rose-600 hover:bg-rose-700 text-white"
                  onClick={() => handleDeleteCrop(deleteConfirmCrop)}
                >
                  হ্যাঁ, মুছে ফেলুন
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal for Category */}
        {deleteConfirmCat && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                ক্যাটাগরি মুছে ফেলা নিশ্চিত করুন
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                "{deleteConfirmCat.nameBn}" ক্যাটাগরি মুছে ফেলার আগে নিশ্চিত করুন এতে কোনো ফসল যুক্ত নেই।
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

        {/* Status Confirmation Modal */}
        {statusConfirmCrop && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                ফসলের স্ট্যাটাস পরিবর্তন
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                আপনি কি "{statusConfirmCrop.nameBn}" ফসলটি{' '}
                <strong className={statusConfirmCrop.status === 'active' ? 'text-rose-600' : 'text-emerald-600'}>
                  {statusConfirmCrop.status === 'active' ? 'নিষ্ক্রিয়' : 'সক্রিয়'}
                </strong>{' '}
                করতে চান?
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStatusConfirmCrop(null)}
                >
                  বাতিল
                </Button>
                <Button
                  variant="primary"
                  className={statusConfirmCrop.status === 'active' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'}
                  onClick={() => handleToggleCropStatus(statusConfirmCrop)}
                >
                  নিশ্চিত করুন
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

