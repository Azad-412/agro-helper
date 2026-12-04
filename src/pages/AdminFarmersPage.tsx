import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { User } from '../types/auth';
import { usersApi } from '../services/api';
import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  Sparkles,
  Search,
  Filter,
  Eye,
  Check,
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Sprout,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  ChevronRight,
  Building,
  Layers,
  Power,
  Trash2,
  Loader2
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { UserDetailsModal } from '../components/admin/UserDetailsModal';
import { RemoveUserModal } from '../components/admin/RemoveUserModal';
import { PermanentDeleteUserModal } from '../components/admin/PermanentDeleteUserModal';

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

// Division names in Bangla mapping
const DIVISION_NAMES: Record<string, string> = {
  Rajshahi: 'রাজশাহী',
  Rangpur: 'রংপুর',
  Dhaka: 'ঢাকা',
  Chittagong: 'চট্টগ্রাম',
  Khulna: 'খুলনা',
  Barishal: 'বরিশাল',
  Sylhet: 'সিলেট',
  Mymensingh: 'ময়মনসিংহ'
};

export const AdminFarmersPage: React.FC = () => {
  const { t } = useLanguage();
  const { getAllUsers, getArchivedUsers, updateFarmerStatus, permanentlyDeleteFarmer } = useAuth();
  const { showToast } = useToast();

  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'archived'>('all');
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedCrop, setSelectedCrop] = useState<string>('all');
  const [selectedFarmer, setSelectedFarmer] = useState<User | null>(null);
  const [actionConfirm, setActionConfirm] = useState<{
    targetStatus: 'active' | 'inactive';
    farmer: User;
  } | null>(null);
  const [removeTargetFarmer, setRemoveTargetFarmer] = useState<User | null>(null);
  const [permDeleteFarmer, setPermDeleteFarmer] = useState<User | null>(null);
  const [deletingFarmerId, setDeletingFarmerId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Authoritative database farmer state
  const [farmersList, setFarmersList] = useState<User[]>([]);
  const [archivedFarmersList, setArchivedFarmersList] = useState<User[]>([]);
  const [isLoadingFarmers, setIsLoadingFarmers] = useState(true);

  // Fetch real, canonical farmers directly from the backend SQLite database
  useEffect(() => {
    let isMounted = true;
    async function loadFarmersFromDb() {
      setIsLoadingFarmers(true);
      try {
        const [activeData, archivedData] = await Promise.all([
          usersApi.getFarmers(),
          usersApi.getFarmers({ status: 'archived' })
        ]);
        if (isMounted) {
          if (Array.isArray(activeData)) {
            setFarmersList(activeData);
          }
          if (Array.isArray(archivedData)) {
            setArchivedFarmersList(archivedData);
          }
        }
      } catch (err) {
        console.warn('Backend getFarmers fallback notice:', err);
        if (isMounted) {
          const fallback = getAllUsers().filter(u => u.role === 'farmer');
          setFarmersList(fallback);
          const fallbackArchived = (getArchivedUsers ? getArchivedUsers() : []).filter(u => u.role === 'farmer');
          setArchivedFarmersList(fallbackArchived);
        }
      } finally {
        if (isMounted) {
          setIsLoadingFarmers(false);
        }
      }
    }

    loadFarmersFromDb();
    return () => {
      isMounted = false;
    };
  }, [refreshTrigger, getAllUsers, getArchivedUsers]);

  // Direct one-click permanent farmer account deletion
  const handleDeleteFarmerDirectly = async (farmer: User) => {
    if (deletingFarmerId) return; // Prevent concurrent clicks
    setDeletingFarmerId(farmer.id);
    try {
      await permanentlyDeleteFarmer(farmer.id);
      showToast(t('কৃষক অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা হয়েছে।', 'Farmer account permanently deleted.'), 'success');
      // Optimistically remove from state immediately
      setFarmersList(prev => prev.filter(f => f.id !== farmer.id));
      setArchivedFarmersList(prev => prev.filter(f => f.id !== farmer.id));
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      const errorMsg = err?.message || t('কৃষক অ্যাকাউন্ট মুছে ফেলা সম্ভব হয়নি।', 'Failed to delete farmer account.');
      showToast(errorMsg, 'error');
    } finally {
      setDeletingFarmerId(null);
    }
  };

  // Canonical farmer pools
  const allFarmers = farmersList;
  const archivedFarmers = archivedFarmersList;

  const currentFarmersPool = useMemo(() => {
    if (statusFilter === 'archived') {
      return archivedFarmers;
    }
    return allFarmers;
  }, [statusFilter, archivedFarmers, allFarmers]);

  // Active and Inactive counts
  const activeFarmers = useMemo(() => {
    return allFarmers.filter(f => f.accountStatus !== 'inactive');
  }, [allFarmers]);

  const inactiveFarmers = useMemo(() => {
    return allFarmers.filter(f => f.accountStatus === 'inactive');
  }, [allFarmers]);

  // New registrations (registered within last 30 days)
  const newRegistrations = useMemo(() => {
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    return allFarmers.filter(f => {
      if (!f.createdAt) return false;
      const createdTime = new Date(f.createdAt).getTime();
      return !isNaN(createdTime) && createdTime >= thirtyDaysAgo;
    });
  }, [allFarmers]);

  // Farmers cultivating major crops (Rice, Potato, Maize, Wheat, Vegetables)
  const majorCropFarmers = useMemo(() => {
    const majorCropKeywords = ['ধান', 'আলু', 'ভুট্টা', 'গম', 'পাট', 'টমেটো', 'সবজি', 'মরিচ', 'সরিষা', 'বেগুন'];
    return allFarmers.filter(f => {
      const details = (f.farmDetails || '').toLowerCase();
      const crops = (f.mainCrops || []).join(' ').toLowerCase();
      return majorCropKeywords.some(keyword => details.includes(keyword) || crops.includes(keyword));
    });
  }, [allFarmers]);

  // Extract unique available divisions, districts and crops for filter dropdowns
  const availableDivisions = useMemo(() => {
    const set = new Set<string>();
    allFarmers.forEach(f => {
      if (f.division) set.add(f.division);
    });
    return Array.from(set);
  }, [allFarmers]);

  const availableDistricts = useMemo(() => {
    const set = new Set<string>();
    allFarmers.forEach(f => {
      if (selectedDivision === 'all' || f.division === selectedDivision) {
        if (f.district) set.add(f.district);
      }
    });
    return Array.from(set);
  }, [allFarmers, selectedDivision]);

  const availableCrops = useMemo(() => {
    const set = new Set<string>();
    allFarmers.forEach(f => {
      if (f.mainCrops) {
        f.mainCrops.forEach(c => set.add(c));
      }
      // Also extract common crop words from farmDetails
      const details = f.farmDetails || '';
      ['ধান', 'আলু', 'ভুট্টা', 'গম', 'পাট', 'টমেটো', 'সবজি', 'সরিষা', 'মরিচ', 'বেগুন'].forEach(c => {
        if (details.includes(c)) set.add(c);
      });
    });
    return Array.from(set);
  }, [allFarmers]);

  // Filtered farmers list
  const filteredFarmers = useMemo(() => {
    return currentFarmersPool.filter(farmer => {
      const isFarmerActive = farmer.accountStatus !== 'inactive' && farmer.accountStatus !== 'deleted' && (farmer as any).accountStatus !== 'archived';

      // 1. Status Filter
      if (statusFilter === 'active' && !isFarmerActive) return false;
      if (statusFilter === 'inactive' && (isFarmerActive || farmer.accountStatus === 'deleted' || (farmer as any).accountStatus === 'archived')) return false;

      // 2. Division Filter
      if (selectedDivision !== 'all' && farmer.division !== selectedDivision) return false;

      // 3. District Filter
      if (selectedDistrict !== 'all' && farmer.district !== selectedDistrict) return false;

      // 4. Crop Filter
      if (selectedCrop !== 'all') {
        const cropsList = farmer.mainCrops || [];
        const details = farmer.farmDetails || '';
        const hasCrop = cropsList.includes(selectedCrop) || details.includes(selectedCrop);
        if (!hasCrop) return false;
      }

      // 5. Search Term Filter
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();

      const nameMatch = farmer.name?.toLowerCase().includes(term);
      const phoneMatch = farmer.phone?.toLowerCase().includes(term);
      const emailMatch = farmer.email?.toLowerCase().includes(term);
      const districtMatch = farmer.district?.toLowerCase().includes(term);
      const upazilaMatch = farmer.upazila?.toLowerCase().includes(term);
      const unionMatch = farmer.unionVillage?.toLowerCase().includes(term);
      const farmMatch = farmer.farmDetails?.toLowerCase().includes(term);
      const cropsMatch = farmer.mainCrops?.some(c => c.toLowerCase().includes(term));

      return (
        nameMatch ||
        phoneMatch ||
        emailMatch ||
        districtMatch ||
        upazilaMatch ||
        unionMatch ||
        farmMatch ||
        cropsMatch
      );
    });
  }, [allFarmers, statusFilter, selectedDivision, selectedDistrict, selectedCrop, searchTerm]);

  // Status Toggle Handler
  const handleConfirmStatusChange = async () => {
    if (!actionConfirm) return;
    setIsProcessing(true);

    try {
      const { targetStatus, farmer } = actionConfirm;
      await updateFarmerStatus(farmer.id, targetStatus);

      showToast(
        targetStatus === 'active'
          ? t(`কৃষক "${farmer.name}"-এর অ্যাকাউন্ট সক্রিয় করা হয়েছে।`, `Farmer "${farmer.name}" account activated.`)
          : t(`কৃষক "${farmer.name}"-এর অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে।`, `Farmer "${farmer.name}" account deactivated.`),
        targetStatus === 'active' ? 'success' : 'info'
      );

      // Refresh list
      setRefreshTrigger(prev => prev + 1);

      // If details modal was open for this farmer, update it
      if (selectedFarmer && selectedFarmer.id === farmer.id) {
        setSelectedFarmer(prev => (prev ? { ...prev, accountStatus: targetStatus } : null));
      }

      // Close confirmation dialog
      setActionConfirm(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'অপারেশন ব্যর্থ হয়েছে';
      showToast(msg, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Helper for Status Badge
  const renderAccountBadge = (status?: string) => {
    const isActive = status !== 'inactive';
    if (isActive) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>{t('সক্রিয়', 'Active')}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
        <XCircle className="w-3.5 h-3.5 text-slate-500" />
        <span>{t('নিষ্ক্রিয়', 'Inactive')}</span>
      </span>
    );
  };

  // Generate initial letters for avatar
  const getInitials = (name?: string) => {
    if (!name) return 'কৃ';
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) {
      return words[0][0] + words[1][0];
    }
    return words[0].slice(0, 2);
  };

  // Extract or list crops for a farmer
  const getFarmerCrops = (farmer: User): string[] => {
    if (farmer.mainCrops && farmer.mainCrops.length > 0) {
      return farmer.mainCrops;
    }
    const detected: string[] = [];
    const details = farmer.farmDetails || '';
    ['ধান', 'আলু', 'ভুট্টা', 'গম', 'পাট', 'টমেটো', 'সবজি', 'সরিষা', 'মরিচ', 'বেগুন'].forEach(c => {
      if (details.includes(c)) detected.push(c);
    });
    return detected.length > 0 ? detected : ['ধান ও মৌসুমি ফসল'];
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-7 pb-10">

        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/admin/dashboard" className="hover:text-emerald-700 transition-colors">
            {t('অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-800 font-semibold">{t('নিবন্ধিত কৃষক তালিকা', 'Registered Farmers')}</span>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
              <Users className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t('Phase 3 • কৃষক ডাটাবেস ও ব্যবস্থাপনা', 'Phase 3 • Farmer Directory & Management')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('নিবন্ধিত কৃষক তালিকা', 'Registered Farmers Directory')}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(
                'AgroHelper প্ল্যাটফর্মে নিবন্ধিত কৃষকদের তথ্য, অবস্থান এবং চাষাবাদের বিবরণ এক জায়গা থেকে পরিচালনা করুন।',
                'Manage registered farmer profiles, land details, cultivated crops and access status.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setRefreshTrigger(prev => prev + 1);
                showToast(t('কৃষক তালিকা রিফ্রেশ করা হয়েছে।', 'Farmer list refreshed.'), 'success');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-slate-700 text-xs font-semibold shadow-xs hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>{t('রিফ্রেশ', 'Refresh')}</span>
            </button>
            <Link to="/admin/dashboard">
              <Button variant="outline" size="sm">
                {t('ওভারভিউ ড্যাশবোর্ড', 'Overview')}
              </Button>
            </Link>
          </div>
        </div>

        {/* Statistics Summary Cards (4 Cards Required) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Total Registered Farmers */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-emerald-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('মোট নিবন্ধিত কৃষক', 'Total Registered Farmers')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 font-mono">
              {toBnDigits(allFarmers.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('প্ল্যাটফর্মে নিবন্ধিত সর্বমোট কৃষক একাউন্ট', 'All registered farmers on AgroHelper')}
            </p>
          </div>

          {/* Card 2: Active Farmers */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-emerald-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('সক্রিয় কৃষক', 'Active Farmers')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-emerald-600 font-mono">
              {toBnDigits(activeFarmers.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('সক্রিয় ও সেবা গ্রহণকারী কৃষক', 'Farmers with active portal access')}
            </p>
          </div>

          {/* Card 3: New Registrations */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-purple-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('নতুন নিবন্ধন', 'New Registrations')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-purple-700 font-mono">
              {toBnDigits(newRegistrations.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('সাম্প্রতিক ৩০ দিনে যুক্ত হওয়া কৃষক', 'New farmers enrolled recently')}
            </p>
          </div>

          {/* Card 4: Major Crop Cultivators */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-2 hover:border-amber-200 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t('প্রধান ফসল চাষী', 'Major Crop Cultivators')}
              </span>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
                <Sprout className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-amber-600 font-mono">
              {toBnDigits(majorCropFarmers.length)} <span className="text-sm font-normal text-slate-500">{t('জন', '')}</span>
            </div>
            <p className="text-xs text-slate-500">
              {t('ধান, আলু, ভুট্টা ও অর্থকরী ফসল', 'Rice, potato & staple cash crops')}
            </p>
          </div>
        </div>

        {/* Farmer List and Filters Section */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          
          {/* Controls: Search, Tabs & Dropdowns */}
          <div className="p-5 sm:p-6 border-b border-slate-100 space-y-4">
            
            {/* Top row: Search Box & Status Filter Tabs */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              
              {/* Search Box */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t(
                    'নাম, মোবাইল, জেলা, উপজেলা বা ফসল খুঁজুন...',
                    'Search by name, phone, district, upazila or crop...'
                  )}
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all bg-slate-50/60"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Status Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-semibold self-start lg:self-auto">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('সকল কৃষক', 'All')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700">
                    {toBnDigits(allFarmers.length)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter('active')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'active'
                      ? 'bg-white text-emerald-800 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('সক্রিয়', 'Active')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    {toBnDigits(activeFarmers.length)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter('inactive')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'inactive'
                      ? 'bg-white text-slate-800 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('নিষ্ক্রিয়', 'Inactive')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 font-bold">
                    {toBnDigits(inactiveFarmers.length)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter('archived')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 ${
                    statusFilter === 'archived'
                      ? 'bg-white text-rose-700 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{t('আর্কাইভকৃত', 'Archived')}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700 font-bold">
                    {toBnDigits(archivedFarmers.length)}
                  </span>
                </button>
              </div>

            </div>

            {/* Bottom Row: Location & Crop Dropdown Filters */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
              
              {/* Division Dropdown */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-semibold">{t('বিভাগ:', 'Division:')}</span>
                <select
                  value={selectedDivision}
                  onChange={(e) => {
                    setSelectedDivision(e.target.value);
                    setSelectedDistrict('all'); // reset district on division change
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs font-medium cursor-pointer"
                >
                  <option value="all">{t('সকল বিভাগ', 'All Divisions')}</option>
                  {availableDivisions.map(div => (
                    <option key={div} value={div}>
                      {DIVISION_NAMES[div] || div}
                    </option>
                  ))}
                </select>
              </div>

              {/* District Dropdown */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-semibold">{t('জেলা:', 'District:')}</span>
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs font-medium cursor-pointer"
                >
                  <option value="all">{t('সকল জেলা', 'All Districts')}</option>
                  {availableDistricts.map(dist => (
                    <option key={dist} value={dist}>{dist}</option>
                  ))}
                </select>
              </div>

              {/* Crop Filter Dropdown */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-semibold">{t('ফসল:', 'Crop:')}</span>
                <select
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs font-medium cursor-pointer"
                >
                  <option value="all">{t('সকল ফসল', 'All Crops')}</option>
                  {availableCrops.map(crop => (
                    <option key={crop} value={crop}>{crop}</option>
                  ))}
                </select>
              </div>

              {/* Reset Filters button if any active */}
              {(searchTerm || statusFilter !== 'all' || selectedDivision !== 'all' || selectedDistrict !== 'all' || selectedCrop !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                    setSelectedDivision('all');
                    setSelectedDistrict('all');
                    setSelectedCrop('all');
                  }}
                  className="ml-auto text-emerald-700 hover:text-emerald-800 font-semibold text-xs cursor-pointer hover:underline"
                >
                  {t('সকল ফিল্টার রিসেট করুন', 'Reset All Filters')}
                </button>
              )}

            </div>

            {/* Results count feedback */}
            <div className="text-xs text-slate-500">
              {t('মোট', 'Showing')}{' '}
              <span className="font-bold text-slate-800">{toBnDigits(filteredFarmers.length)}</span>{' '}
              {t('জন কৃষকের তথ্য প্রদর্শিত হচ্ছে', 'farmers matching criteria')}
            </div>

          </div>

          {/* Farmer Directory Table / Cards */}
          {isLoadingFarmers && filteredFarmers.length === 0 ? (
            <div className="text-center py-16 px-4 space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mx-auto" />
              <p className="text-sm text-slate-500 font-medium">
                {t('কৃষক তালিকা লোড হচ্ছে...', 'Loading farmers list...')}
              </p>
            </div>
          ) : filteredFarmers.length === 0 ? (
            <div className="text-center py-16 px-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {t('কোনো কৃষকের তথ্য পাওয়া যায়নি', 'No farmers found')}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchTerm || statusFilter !== 'all' || selectedDivision !== 'all' || selectedDistrict !== 'all' || selectedCrop !== 'all'
                  ? t('আপনার বর্তমান অনুসন্ধান বা ফিল্টারের সঙ্গে কোনো কৃষকের তথ্য মেলেনি। ফিল্টার পরিবর্তন করে পুনরায় চেষ্টা করুন।', 'No farmers match current search/filter settings.')
                  : t('বর্তমানে সিস্টেমে কোনো নিবন্ধিত কৃষক নেই।', 'No farmers currently registered.')}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop View Table (Visible on lg screens and up) */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-200/80 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                      <th className="py-3 px-3">{t('কৃষকের পরিচিতি', 'Farmer')}</th>
                      <th className="py-3 px-2.5">{t('যোগাযোগ নম্বর', 'Contact')}</th>
                      <th className="py-3 px-2.5">{t('বিভাগ ও জেলা', 'Location')}</th>
                      <th className="py-3 px-2.5">{t('চাষ করা প্রধান ফসল', 'Main Crops')}</th>
                      <th className="py-3 px-2 whitespace-nowrap">{t('নিবন্ধনের তারিখ', 'Registered On')}</th>
                      <th className="py-3 px-2 text-center whitespace-nowrap">{t('স্ট্যাটাস', 'Status')}</th>
                      <th className="py-3 px-3 text-right w-[128px] whitespace-nowrap">{t('অ্যাকশন', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredFarmers.map((farmer) => {
                      const isActive = farmer.accountStatus !== 'inactive';
                      const crops = getFarmerCrops(farmer);

                      return (
                        <tr
                          key={farmer.id}
                          className={`hover:bg-slate-50/60 transition-colors group ${
                            deletingFarmerId === farmer.id ? 'opacity-40 pointer-events-none bg-rose-50/50' : ''
                          }`}
                        >
                          
                          {/* 1. Name & Avatar */}
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-700 text-white font-bold flex items-center justify-center text-xs shadow-2xs shrink-0">
                                {getInitials(farmer.name)}
                              </div>
                              <div className="space-y-0.5 min-w-0">
                                <span className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors block text-xs truncate max-w-[130px]">
                                  {farmer.name}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono block">
                                  {farmer.id}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* 2. Contact Phone & Email */}
                          <td className="py-3 px-2.5 space-y-0.5 max-w-[135px]">
                            <div className="flex items-center gap-1 text-slate-800 font-mono font-semibold text-xs">
                              <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{farmer.phone}</span>
                            </div>
                            {farmer.email && (
                              <div className="flex items-center gap-1 text-slate-500 truncate max-w-[125px] text-[11px]">
                                <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                                <span className="truncate">{farmer.email}</span>
                              </div>
                            )}
                          </td>

                          {/* 3. Location */}
                          <td className="py-3 px-2.5 space-y-0.5 max-w-[135px]">
                            <div className="font-semibold text-slate-800 flex items-center gap-1 truncate text-xs">
                              <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span className="truncate">{farmer.district || 'বগুড়া'}, {DIVISION_NAMES[farmer.division || ''] || farmer.division || 'রাজশাহী'}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {farmer.upazila ? `${farmer.upazila} উপজেলা` : 'সদর'}
                              {farmer.unionVillage ? ` • ${farmer.unionVillage}` : ''}
                            </div>
                          </td>

                          {/* 4. Crops */}
                          <td className="py-3 px-2.5 space-y-1 max-w-[145px]">
                            <div className="flex flex-wrap gap-1">
                              {crops.slice(0, 2).map((crop, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium"
                                >
                                  {crop}
                                </span>
                              ))}
                              {crops.length > 2 && (
                                <span className="text-[10px] px-1 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                                  +{toBnDigits(crops.length - 2)}
                                </span>
                              )}
                            </div>
                            {farmer.farmDetails && (
                              <p className="text-[11px] text-slate-500 truncate max-w-[135px]">
                                {farmer.farmDetails}
                              </p>
                            )}
                          </td>

                          {/* 5. Date */}
                          <td className="py-3 px-2 whitespace-nowrap text-slate-600 text-xs">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{formatBanglaDate(farmer.createdAt)}</span>
                            </div>
                          </td>

                          {/* 6. Status Badge */}
                          <td className="py-3 px-2 whitespace-nowrap text-center">
                            {renderAccountBadge(farmer.accountStatus)}
                          </td>

                          {/* 7. Actions (Compact Icon-Only Buttons) */}
                          <td className="py-3 px-3 text-right whitespace-nowrap w-[128px]">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* 1. View Details (Eye icon only) */}
                              <button
                                type="button"
                                onClick={() => setSelectedFarmer(farmer)}
                                className="w-9 h-9 rounded-xl border border-slate-200 hover:border-blue-300 bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-600 flex items-center justify-center transition-colors cursor-pointer shadow-2xs shrink-0"
                                title={t('বিস্তারিত দেখুন', 'View Details')}
                                aria-label={t('বিস্তারিত দেখুন', 'View Details')}
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {/* 2. Activate / Deactivate (Power icon only) - Hidden/Disabled if archived */}
                              {farmer.accountStatus !== 'deleted' && (farmer as any).accountStatus !== 'archived' ? (
                                <button
                                  type="button"
                                  onClick={() => setActionConfirm({
                                    targetStatus: isActive ? 'inactive' : 'active',
                                    farmer
                                  })}
                                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shadow-2xs shrink-0 ${
                                    isActive
                                      ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 hover:text-rose-800'
                                      : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 hover:text-emerald-900'
                                  }`}
                                  title={isActive ? t('নিষ্ক্রিয় করুন', 'Deactivate') : t('সক্রিয় করুন', 'Activate')}
                                  aria-label={isActive ? t('নিষ্ক্রিয় করুন', 'Deactivate') : t('সক্রিয় করুন', 'Activate')}
                                >
                                  <Power className="w-4 h-4" />
                                </button>
                              ) : null}

                              {/* 3. One-Click Permanent Delete */}
                              <button
                                type="button"
                                onClick={() => handleDeleteFarmerDirectly(farmer)}
                                disabled={deletingFarmerId === farmer.id}
                                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shadow-2xs shrink-0 ${
                                  deletingFarmerId === farmer.id
                                    ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-800'
                                }`}
                                title={t('স্থায়ীভাবে মুছুন', 'Permanently Delete')}
                                aria-label={t('স্থায়ীভাবে মুছুন', 'Permanently Delete')}
                              >
                                {deletingFarmerId === farmer.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                                ) : (
                                  <Trash2 className="w-4 h-4 text-rose-600" />
                                )}
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Cards View (Visible on screens smaller than lg) */}
              <div className="lg:hidden p-4 sm:p-5 space-y-4 divide-y divide-slate-100">
                {filteredFarmers.map((farmer) => {
                  const isActive = farmer.accountStatus !== 'inactive';
                  const crops = getFarmerCrops(farmer);

                  return (
                    <div
                      key={farmer.id}
                      className={`pt-4 first:pt-0 space-y-3.5 transition-all ${
                        deletingFarmerId === farmer.id ? 'opacity-40 pointer-events-none' : ''
                      }`}
                    >
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-700 text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                            {getInitials(farmer.name)}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 text-sm">
                              {farmer.name}
                            </h4>
                            <p className="text-xs text-slate-500">
                              {farmer.district || 'বগুড়া'}, {DIVISION_NAMES[farmer.division || ''] || farmer.division || 'রাজশাহী'}
                            </p>
                          </div>
                        </div>
                        <div>
                          {renderAccountBadge(farmer.accountStatus)}
                        </div>
                      </div>

                      {/* Card Details Grid */}
                      <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/70 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {t('মোবাইল:', 'Phone:')}
                          </span>
                          <span className="font-mono font-semibold text-slate-800">{farmer.phone}</span>
                        </div>
                        {farmer.email && (
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500 flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                              {t('ইমেইল:', 'Email:')}
                            </span>
                            <span className="text-slate-700 truncate max-w-[180px]">{farmer.email}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {t('উপজেলা/গ্রাম:', 'Upazila:')}
                          </span>
                          <span className="text-slate-700 truncate max-w-[180px]">
                            {farmer.upazila || 'সদর'} {farmer.unionVillage ? `(${farmer.unionVillage})` : ''}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {t('নিবন্ধন:', 'Registered:')}
                          </span>
                          <span className="text-slate-700">{formatBanglaDate(farmer.createdAt)}</span>
                        </div>
                        {crops.length > 0 && (
                          <div className="pt-1 border-t border-slate-200/50 flex flex-wrap items-center gap-1">
                            <span className="text-slate-500 text-[11px] mr-1">{t('ফসল:', 'Crops:')}</span>
                            {crops.map((crop, i) => (
                              <span
                                key={i}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200"
                              >
                                {crop}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Card Actions */}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedFarmer(farmer)}
                          className="flex-1 py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500" />
                          <span>{t('বিস্তারিত দেখুন', 'View Details')}</span>
                        </button>

                        {farmer.accountStatus !== 'deleted' && (farmer as any).accountStatus !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => setActionConfirm({
                              targetStatus: isActive ? 'inactive' : 'active',
                              farmer
                            })}
                            className={`py-2 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                              isActive
                                ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                                : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>{isActive ? t('নিষ্ক্রিয় করুন', 'Deactivate') : t('সক্রিয় করুন', 'Activate')}</span>
                          </button>
                        )}

                        {/* 3. One-Click Permanent Delete Button (Mobile) */}
                        <button
                          type="button"
                          onClick={() => handleDeleteFarmerDirectly(farmer)}
                          disabled={deletingFarmerId === farmer.id}
                          className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                            deletingFarmerId === farmer.id
                              ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                              : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                          }`}
                          title={t('স্থায়ীভাবে মুছুন', 'Permanently Delete')}
                        >
                          {deletingFarmerId === farmer.id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-600" />
                              <span>{t('মুছে ফেলা হচ্ছে...', 'Deleting...')}</span>
                            </>
                          ) : (
                            <>
                              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                              <span>{t('স্থায়ীভাবে মুছুন', 'Delete')}</span>
                            </>
                          )}
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            </>
          )}

        </div>

      </div>

      {/* ==================================================== */}
      {/* 6. FARMER DETAILS MODAL (বিস্তারিত দেখুন)             */}
      {/* ==================================================== */}
      {selectedFarmer && (
        <UserDetailsModal
          userId={selectedFarmer.id}
          initialUser={selectedFarmer}
          onClose={() => setSelectedFarmer(null)}
          onUserUpdated={() => setRefreshTrigger(prev => prev + 1)}
        />
      )}

      {/* ==================================================== */}
      {/* 6B. REMOVE USER CONFIRMATION MODAL                   */}
      {/* ==================================================== */}
      <RemoveUserModal
        user={removeTargetFarmer}
        isOpen={!!removeTargetFarmer}
        onClose={() => setRemoveTargetFarmer(null)}
        onSuccess={() => setRefreshTrigger(prev => prev + 1)}
      />

      {/* ==================================================== */}
      {/* 6C. PERMANENT DELETE USER CONFIRMATION MODAL         */}
      {/* ==================================================== */}
      <PermanentDeleteUserModal
        user={permDeleteFarmer}
        isOpen={!!permDeleteFarmer}
        onClose={() => setPermDeleteFarmer(null)}
        onSuccess={() => setRefreshTrigger(prev => prev + 1)}
      />

      {/* ==================================================== */}
      {/* 7. STATUS CONFIRMATION MODAL (Active <-> Inactive)     */}
      {/* ==================================================== */}
      {actionConfirm && (
        <div className="fixed inset-0 z-60 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            
            {/* Header */}
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                actionConfirm.targetStatus === 'active'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-rose-100 text-rose-700'
              }`}>
                {actionConfirm.targetStatus === 'active' ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : (
                  <AlertTriangle className="w-6 h-6" />
                )}
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  {actionConfirm.targetStatus === 'active'
                    ? t('কৃষক অ্যাকাউন্ট সক্রিয়করণ নিশ্চিতকরণ', 'Confirm Farmer Activation')
                    : t('কৃষক অ্যাকাউন্ট নিষ্ক্রিয়করণ নিশ্চিতকরণ', 'Confirm Farmer Deactivation')}
                </h3>
                <p className="text-xs text-slate-500">
                  {actionConfirm.targetStatus === 'active'
                    ? t(
                        `আপনি কি নিশ্চিত যে আপনি "${actionConfirm.farmer.name}"-এর অ্যাকাউন্টটি সক্রিয় করতে চান?`,
                        `Are you sure you want to activate "${actionConfirm.farmer.name}"?`
                      )
                    : t(
                        `আপনি কি নিশ্চিত যে আপনি "${actionConfirm.farmer.name}"-এর অ্যাকাউন্টটি নিষ্ক্রিয় করতে চান?`,
                        `Are you sure you want to deactivate "${actionConfirm.farmer.name}"?`
                      )}
                </p>
              </div>
            </div>

            {/* Note */}
            <div className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
              actionConfirm.targetStatus === 'active'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}>
              <div className="font-semibold">
                {t('স্ট্যাটাস পরিবর্তনের প্রভাব:', 'Impact of Status Change:')}
              </div>
              <p className="text-[11px] leading-snug">
                {actionConfirm.targetStatus === 'active'
                  ? t(
                      'সক্রিয় করা হলে এই কৃষক প্ল্যাটফর্মে স্বাভাবিকভাবে ফসলের সমস্যা সাবমিট ও কেয়ার প্ল্যান গ্রহণ করতে পারবেন।',
                      'Active farmers can access crop doctor consultations and care plans.'
                    )
                  : t(
                      'নিষ্ক্রিয় করা হলে কৃষক সাময়িকভাবে নতুন সেবা বা পরামর্শ অনুরোধ পাঠাতে পারবেন না। যেকোনো সময় পুনরায় সক্রিয় করা যাবে।',
                      'Deactivated farmers cannot request new care plans temporarily. Can be reactivated anytime.'
                    )}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => setActionConfirm(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
              >
                {t('বাতিল', 'Cancel')}
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleConfirmStatusChange}
                className={`px-5 py-2.5 rounded-xl text-white text-xs font-semibold shadow-sm cursor-pointer transition-colors flex items-center gap-1.5 disabled:opacity-50 ${
                  actionConfirm.targetStatus === 'active'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {isProcessing ? (
                  <span>{t('প্রক্রিয়াকরণ...', 'Processing...')}</span>
                ) : actionConfirm.targetStatus === 'active' ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{t('হ্যাঁ, সক্রিয় করুন', 'Yes, Activate')}</span>
                  </>
                ) : (
                  <>
                    <Power className="w-4 h-4" />
                    <span>{t('হ্যাঁ, নিষ্ক্রিয় করুন', 'Yes, Deactivate')}</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </DashboardLayout>
  );
};

