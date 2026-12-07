import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import {
  getSettings,
  updateGeneralSettings,
  updateSecuritySettings,
  updateNotificationSettings,
  updateAppearanceSettings,
  getDatabaseSummary,
  exportAllDatabaseData,
  clearDemoDataSafely,
  DataCategoryMetric
} from '../services/settingsStorage';
import { SystemSettingsConfig } from '../types/settings';
import { useBrand, BRAND_UPDATE_EVENT } from '../context/BrandContext';
import { Logo } from '../components/common/Logo';
import {
  Settings,
  Shield,
  Bell,
  Palette,
  Database,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Save,
  Download,
  Trash2,
  ChevronRight,
  ArrowLeft,
  Lock,
  Smartphone,
  Mail,
  Clock,
  Sparkles,
  Upload,
  Image as ImageIcon,
  Info,
  Server,
  Layers,
  Check,
  Eye,
  KeyRound,
  RefreshCw,
  Sprout,
  Globe,
  Award
} from 'lucide-react';
import { Button } from '../components/common/Button';

// Convert English digits to Bengali numerals
const toBnDigits = (num: number | string): string => {
  return num.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

export const AdminSettingsPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // Active Sub-route
  const isGeneral = location.pathname.endsWith('/general');
  const isSecurity = location.pathname.endsWith('/security');
  const isNotifications = location.pathname.endsWith('/notifications');
  const isAppearance = location.pathname.endsWith('/appearance') || location.pathname.endsWith('/branding');
  const isData = location.pathname.endsWith('/data');
  const isOverview = !isGeneral && !isSecurity && !isNotifications && !isAppearance && !isData;

  // Settings State
  const [settings, setSettings] = useState<SystemSettingsConfig>(getSettings());
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // General Form States
  const [appName, setAppName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportPhone, setSupportPhone] = useState('');
  const [defaultLanguage, setDefaultLanguage] = useState<'bn' | 'en'>('bn');
  const [defaultTimezone, setDefaultTimezone] = useState('Asia/Dhaka (GMT+6)');
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [showGeneralConfirm, setShowGeneralConfirm] = useState(false);

  // Security Toggles
  const [loginNotifications, setLoginNotifications] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [sessionReminder, setSessionReminder] = useState(true);

  // Notification Toggles
  const [farmerNotifications, setFarmerNotifications] = useState(true);
  const [expertNotifications, setExpertNotifications] = useState(true);
  const [adminAlerts, setAdminAlerts] = useState(true);
  const [broadcastNotifications, setBroadcastNotifications] = useState(true);
  const [systemActivityNotifications, setSystemActivityNotifications] = useState(true);

  // Appearance States
  const [themePreference, setThemePreference] = useState<'light' | 'system'>('light');
  const [compactDashboard, setCompactDashboard] = useState(false);
  const [sidebarStyle, setSidebarStyle] = useState<'default' | 'compact'>('default');
  const [enableAnimations, setEnableAnimations] = useState(true);

  // Data Management States
  const [dataSummary, setDataSummary] = useState<{ totalItems: number; categories: DataCategoryMetric[] }>(getDatabaseSummary());
  const [showClearDemoConfirm, setShowClearDemoConfirm] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Global Branding & Logo Management State (Authoritative DB sync via BrandContext)
  const {
    appName: brandAppName,
    logoUrl: activeLogoUrl,
    isCustomLogo,
    uploadLogo: uploadGlobalLogo,
    resetLogo: resetGlobalLogo,
    isLoading: isBrandLoading,
    updatedAt: brandUpdatedAt
  } = useBrand();

  const [stagedLogoFile, setStagedLogoFile] = useState<File | null>(null);
  const [stagedLogoPreview, setStagedLogoPreview] = useState<string | null>(null);
  const [stagedLogoMeta, setStagedLogoMeta] = useState<{ name: string; size: string; width?: number; height?: number } | null>(null);
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [showResetLogoConfirm, setShowResetLogoConfirm] = useState(false);
  const [logoTestBg, setLogoTestBg] = useState<'light' | 'dark'>('light');
  const logoFileInputRef = useRef<HTMLInputElement>(null);

  // File selection and validation helper
  const handleSelectLogoFile = (file: File) => {
    const validExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.svg'];
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!validExtensions.includes(ext)) {
      showToast('অননুমোদিত ফরম্যাট। শুধুমাত্র PNG, JPG, WebP অথবা নিরাপদ SVG ফাইল নির্বাচন করুন।', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('লোগোর আকার সর্বোচ্চ ৫ মেগাবাইট (5MB) হতে পারে।', 'error');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const sizeInKb = (file.size / 1024).toFixed(1);
    const sizeText = file.size > 1024 * 1024 
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` 
      : `${sizeInKb} KB`;

    // Measure dimensions if image
    const img = new Image();
    img.onload = () => {
      setStagedLogoMeta({
        name: file.name,
        size: sizeText,
        width: img.naturalWidth,
        height: img.naturalHeight
      });
    };
    img.onerror = () => {
      setStagedLogoMeta({
        name: file.name,
        size: sizeText
      });
    };
    img.src = previewUrl;

    setStagedLogoFile(file);
    setStagedLogoPreview(previewUrl);
    showToast('নতুন লোগোর প্রিভিউ প্রস্তুত। পরিবর্তন কার্যকর করতে "লোগো সংরক্ষণ ও গ্লোবালি প্রয়োগ করুন" বাটনে ক্লিক করুন।', 'info');
  };

  const handleCancelStagedLogo = () => {
    if (stagedLogoPreview) {
      URL.revokeObjectURL(stagedLogoPreview);
    }
    setStagedLogoFile(null);
    setStagedLogoPreview(null);
    setStagedLogoMeta(null);
    if (logoFileInputRef.current) {
      logoFileInputRef.current.value = '';
    }
  };

  const handleSaveStagedLogo = async () => {
    if (!stagedLogoFile) return;
    setIsUploadingLogo(true);
    try {
      await uploadGlobalLogo(stagedLogoFile);
      showToast('সিস্টেমের নতুন গ্লোবাল লোগো সফলভাবে ডাটাবেজে সংরক্ষিত ও সমস্ত প্ল্যাটফর্মে কার্যকর হয়েছে!', 'success');
      handleCancelStagedLogo();
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'লোগো আপলোড ও সংরক্ষণ ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleExecuteResetLogo = async () => {
    setIsUploadingLogo(true);
    try {
      await resetGlobalLogo();
      showToast('গ্লোবাল লোগো সফলভাবে ডিফল্ট এগ্রোহেল্পার লোগোতে ফিরিয়ে আনা হয়েছে।', 'success');
      setShowResetLogoConfirm(false);
      handleCancelStagedLogo();
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'লোগো রিসেট ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  // Sync settings when loaded
  useEffect(() => {
    const current = getSettings();
    setSettings(current);
    // Populate form states
    setAppName(current.general.appName);
    setTagline(current.general.tagline);
    setDescription(current.general.description);
    setSupportEmail(current.general.supportEmail);
    setSupportPhone(current.general.supportPhone);
    setDefaultLanguage(current.general.defaultLanguage);
    setDefaultTimezone(current.general.defaultTimezone);
    setLogoUrl(current.general.logoUrl || '');

    setLoginNotifications(current.security.loginNotifications);
    setSecurityAlerts(current.security.securityAlerts);
    setSessionReminder(current.security.sessionReminder);

    setFarmerNotifications(current.notifications.farmerNotifications);
    setExpertNotifications(current.notifications.expertNotifications);
    setAdminAlerts(current.notifications.adminAlerts);
    setBroadcastNotifications(current.notifications.broadcastNotifications);
    setSystemActivityNotifications(current.notifications.systemActivityNotifications);

    setThemePreference(current.appearance.themePreference);
    setCompactDashboard(current.appearance.compactDashboard);
    setSidebarStyle(current.appearance.sidebarStyle);
    setEnableAnimations(current.appearance.enableAnimations);

    setDataSummary(getDatabaseSummary());
  }, [refreshTrigger, location.pathname]);

  // Handle General Settings Save
  const handleSaveGeneral = () => {
    try {
      updateGeneralSettings({
        appName: appName.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        supportEmail: supportEmail.trim(),
        supportPhone: supportPhone.trim(),
        defaultLanguage,
        defaultTimezone,
        logoUrl: logoUrl.trim() || undefined
      });
      window.dispatchEvent(new Event(BRAND_UPDATE_EVENT));
      showToast('সাধারণ সিস্টেম সেটিংস ও ব্র্যান্ডিং সফলভাবে সংরক্ষিত হয়েছে।', 'success');
      setShowGeneralConfirm(false);
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'সংরক্ষণ ব্যর্থ হয়েছে।', 'error');
    }
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast('লোগোর আকার সর্বোচ্চ ২ মেগাবাইট হতে পারে।', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setLogoUrl(reader.result);
          showToast('নতুন লোগো প্রিভিউ প্রস্তুত। পরিবর্তন নিশ্চিত করতে নিচের বাটনে ক্লিক করুন।', 'info');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Security Toggle
  const handleToggleSecurity = (key: 'loginNotifications' | 'securityAlerts' | 'sessionReminder') => {
    try {
      const val = key === 'loginNotifications' ? !loginNotifications : key === 'securityAlerts' ? !securityAlerts : !sessionReminder;
      if (key === 'loginNotifications') setLoginNotifications(val);
      if (key === 'securityAlerts') setSecurityAlerts(val);
      if (key === 'sessionReminder') setSessionReminder(val);

      updateSecuritySettings({ [key]: val });
      showToast('নিরাপত্তা পছন্দ সফলভাবে আপডেট হয়েছে।', 'success');
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'আপডেট ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Handle Notification Toggle
  const handleToggleNotification = (key: keyof typeof settings.notifications) => {
    try {
      const currentVal = settings.notifications[key];
      const newVal = !currentVal;
      updateNotificationSettings({ [key]: newVal });
      showToast('নোটিফিকেশন রুলস আপডেট সম্পন্ন হয়েছে।', 'success');
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'আপডেট ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Handle Appearance Save
  const handleSaveAppearance = (updates: Partial<typeof settings.appearance>) => {
    try {
      updateAppearanceSettings(updates);
      showToast('প্রদর্শন সেটিংস সফলভাবে আপডেট হয়েছে।', 'success');
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'আপডেট ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Handle Export Data JSON Download
  const handleExportData = () => {
    setIsExporting(true);
    try {
      const jsonStr = exportAllDatabaseData();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `agrohelper_system_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('ডেটাবেজ ব্যাকআপ JSON ফাইল সফলভাবে ডাউনলোড হয়েছে।', 'success');
    } catch (err: any) {
      showToast(err?.message || 'এক্সপোর্ট ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  // Handle Clear Demo Data
  const handleClearDemoData = () => {
    try {
      const result = clearDemoDataSafely();
      showToast(`নিরাপদভাবে ${toBnDigits(result.clearedCount)} টি ডেমো রেকর্ড পরিষ্কার করা হয়েছে।`, 'success');
      setShowClearDemoConfirm(false);
      setDataSummary(getDatabaseSummary());
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'ডেটা ক্লিয়ার ব্যর্থ হয়েছে।', 'error');
    }
  };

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
                {t('সিস্টেম সেটিংস', 'System Settings')}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Settings className="w-8 h-8 text-teal-600" />
              {t('সিস্টেম সেটিংস কনসোল', 'System Settings & Platform Configuration')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t(
                'AgroHelper প্ল্যাটফর্মের সাধারণ তথ্য, নিরাপত্তা, নোটিফিকেশন এবং প্রদর্শন সেটিংস এক জায়গা থেকে পরিচালনা করুন।',
                'Manage global platform details, admin credentials security, notifications, and local storage data.'
              )}
            </p>
          </div>

          {!isOverview && (
            <div className="flex items-center gap-2.5">
              <Link
                to="/admin/settings"
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t('সকল সেটিংস ওভারভিউ', 'All Settings')}
              </Link>
            </div>
          )}
        </div>

        {/* Settings Navigation Tabs */}
        <div className="border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/admin/settings"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                isOverview
                  ? 'border-teal-600 text-teal-600 bg-teal-50/50 dark:bg-teal-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Settings className="w-4 h-4" />
              {t('ওভারভিউ', 'Overview')}
            </Link>

            <Link
              to="/admin/settings/general"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                isGeneral
                  ? 'border-teal-600 text-teal-600 bg-teal-50/50 dark:bg-teal-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              {t('সাধারণ সেটিংস', 'General')}
            </Link>

            <Link
              to="/admin/settings/security"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                isSecurity
                  ? 'border-teal-600 text-teal-600 bg-teal-50/50 dark:bg-teal-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Shield className="w-4 h-4" />
              {t('নিরাপত্তা সেটিংস', 'Security')}
            </Link>

            <Link
              to="/admin/settings/notifications"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                isNotifications
                  ? 'border-teal-600 text-teal-600 bg-teal-50/50 dark:bg-teal-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Bell className="w-4 h-4" />
              {t('নোটিফিকেশন রুলস', 'Notifications')}
            </Link>

            <Link
              to="/admin/settings/appearance"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                isAppearance
                  ? 'border-teal-600 text-teal-600 bg-teal-50/50 dark:bg-teal-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Palette className="w-4 h-4" />
              {t('লোগো ও ব্র্যান্ডিং রূপরেখা', 'Logo & Branding')}
            </Link>

            <Link
              to="/admin/settings/data"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                isData
                  ? 'border-teal-600 text-teal-600 bg-teal-50/50 dark:bg-teal-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Database className="w-4 h-4" />
              {t('ডেটা ব্যবস্থাপনা', 'Data Management')}
            </Link>
          </div>
        </div>

        {/* ======================================================== */}
        {/* VIEW 1: OVERVIEW DASHBOARD                               */}
        {/* ======================================================== */}
        {isOverview && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Card 1: General */}
              <Link
                to="/admin/settings/general"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:border-teal-300 dark:hover:border-teal-700 transition-all hover:shadow group"
              >
                <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-600 transition-colors">
                  সাধারণ সেটিংস
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  অ্যাপ্লিকেশনের নাম, ব্র্যান্ড ট্যাগলাইন, হেল্পলাইন ফোন, সাপোর্ট ইমেইল ও ডিফল্ট টাইমজোন।
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 mt-4">
                  পরিচালনা করুন <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </Link>

              {/* Card 2: Security */}
              <Link
                to="/admin/settings/security"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:border-purple-300 dark:hover:border-purple-700 transition-all hover:shadow group"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">
                  নিরাপত্তা সেটিংস
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  অ্যাডমিন সেশন স্থিতি, লগইন নোটিফিকেশন, সিকিউরিটি অ্যালার্ট এবং পাসওয়ার্ড গার্ড পর্যালোচনা।
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 mt-4">
                  নিরাপত্তা পরীক্ষা <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </Link>

              {/* Card 3: Notifications */}
              <Link
                to="/admin/settings/notifications"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:border-blue-300 dark:hover:border-blue-700 transition-all hover:shadow group"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Bell className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                  নোটিফিকেশন সেটিংস
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  কৃষক ও বিশেষজ্ঞদের জন্য অটোমেটেড পুশ সতর্কতা, অ্যাডমিন ব্রডকাস্ট ও সিস্টেম নোটিশ নিয়ন্ত্রণ।
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 mt-4">
                  নিয়ন্ত্রণ করুন <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </Link>

              {/* Card 4: Logo & Branding / Appearance */}
              <Link
                to="/admin/settings/appearance"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-700 transition-all hover:shadow group"
              >
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Palette className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                  লোগো ও ব্র্যান্ডিং রূপরেখা
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  সেন্ট্রাল প্ল্যাটফর্ম লোগো আপলোড ও প্রতিস্থাপন, ডিফল্ট লোগো রিসেট, এবং ড্যাশবোর্ড থিম কাস্টমাইজেশন।
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 mt-4">
                  লোগো ও রূপরেখা পরিচালনা <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </Link>

              {/* Card 5: Data Management */}
              <Link
                to="/admin/settings/data"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:border-rose-300 dark:hover:border-rose-700 transition-all hover:shadow group"
              >
                <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Database className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-rose-600 transition-colors">
                  ডেটা ব্যবস্থাপনা
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  সম্পূর্ণ লোকাল স্টোরেজ মেট্রিক্স, ব্যাকআপ ডাউনলোড (Export) এবং নিরাপদ ডেমো ডেটা ক্লিনিং।
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 mt-4">
                  ডেটাবেজ পরিচালনা <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 2: GENERAL SETTINGS                                 */}
        {/* ======================================================== */}
        {isGeneral && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-teal-600" />
                সাধারণ সিস্টেম ও ব্র্যান্ডিং সেটিংস
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                প্ল্যাটফর্মের নাম, ট্যাগলাইন, ব্র্যান্ড লোগো এবং হেল্পডেস্ক যোগাযোগের তথ্য হালনাগাদ করুন।
              </p>
            </div>

            {/* Centralized Brand Logo Callout in General Settings */}
            <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>সেন্ট্রালাইজড গ্লোবাল লোগো ব্যবস্থাপনা</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    লোগো আপলোড, লাইভ প্রিভিউ ও ডিফল্ট রিসেট এখন ব্রান্ডিং ও প্রদর্শন কনসোল থেকে পরিচালিত হয়।
                  </p>
                </div>
                <Link
                  to="/admin/settings/appearance"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition-colors shrink-0"
                >
                  <span>লোগো ম্যানেজমেন্টে যান</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex items-center gap-4 pt-1">
                <div className="w-20 h-16 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 p-2 flex items-center justify-center shrink-0 shadow-xs">
                  <Logo size="md" iconOnly={true} linkTo={null} />
                </div>
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    {isCustomLogo ? 'কাস্টম লোগো সক্রিয়' : 'সিস্টেম ডিফল্ট লোগো সক্রিয়'}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                    পাবলিক সাইট হেডার, ফুটার এবং সমস্ত অ্যাডমিন/বিশেষজ্ঞ/কৃষক ড্যাশবোর্ডে একই লোগো কার্যকর।
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  অ্যাপ্লিকেশনের নাম (Application Name) *
                </label>
                <input
                  type="text"
                  value={appName}
                  onChange={e => setAppName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ব্র্যান্ড ট্যাগলাইন (Brand Tagline) *
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={e => setTagline(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  প্ল্যাটফর্ম পরিচিতি ও বিবরণ (Platform Description)
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  সাপোর্ট ইমেইল (Support Email)
                </label>
                <input
                  type="email"
                  value={supportEmail}
                  onChange={e => setSupportEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  সাপোর্ট ফোন ও হটলাইন (Helpline Phone)
                </label>
                <input
                  type="text"
                  value={supportPhone}
                  onChange={e => setSupportPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ডিফল্ট ভাষা (Default Language)
                </label>
                <select
                  value={defaultLanguage}
                  onChange={e => setDefaultLanguage(e.target.value as 'bn' | 'en')}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500"
                >
                  <option value="bn">বাংলা (Bengali - Default)</option>
                  <option value="en">English</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ডিফল্ট টাইমজোন (Timezone)
                </label>
                <input
                  type="text"
                  value={defaultTimezone}
                  disabled
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-500 font-mono cursor-not-allowed"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant="outline"
                onClick={() => setRefreshTrigger(prev => prev + 1)}
              >
                রিসেট
              </Button>
              <Button
                variant="primary"
                onClick={() => setShowGeneralConfirm(true)}
                className="bg-teal-600 hover:bg-teal-700 text-white"
              >
                <Save className="w-4 h-4 mr-1.5" />
                পরিবর্তন সংরক্ষণ করুন
              </Button>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 3: SECURITY SETTINGS                                */}
        {/* ======================================================== */}
        {isSecurity && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-600" />
                  অ্যাডমিন অ্যাক্সেস ও নিরাপত্তা স্থিতি
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  সিস্টেমের সক্রিয় অ্যাডমিন একাউন্ট, লগইন গার্ড ও সেশন নিরাপত্তা পর্যালোচনা।
                </p>
              </div>

              {/* Status summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20">
                  <span className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold block">অফিসিয়াল অ্যাডমিন একাউন্ট</span>
                  <p className="text-base font-bold text-slate-900 dark:text-white mt-1">Azad (আজাদ)</p>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">Role: System Administrator</p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-xs text-slate-500 block">সেশন স্থিতি</span>
                  <p className="text-base font-bold text-emerald-600 mt-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> সম্পূর্ণ সক্রিয় ও সুরক্ষিত
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">সক্রিয় সেশন: ১টি</p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-xs text-slate-500 block">পাসওয়ার্ড গার্ড</span>
                  <p className="text-base font-bold text-slate-900 dark:text-white mt-1 font-mono">••••••••••••</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">নিরাপদ হ্যাশ সংরক্ষিত</p>
                </div>
              </div>

              {/* Security Toggles */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      অ্যাডমিন লগইন নোটিফিকেশন অ্যালার্ট
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      নতুন ডিভাইস বা ব্রাউজার থেকে লগইন হলে সাথে সাথে পুশ নোটিফিকেশন প্রেরণ।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSecurity('loginNotifications')}
                    className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                      loginNotifications ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                        loginNotifications ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      অস্বাভাবিক কার্যকলাপ ও রোল চেঞ্জ সতর্কতা
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      ব্যবহারকারী বা বিশেষজ্ঞ রোল পরিবর্তন হলে অডিট সিস্টেমে উচ্চ প্রায়োরিটি ফ্ল্যাগ।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSecurity('securityAlerts')}
                    className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                      securityAlerts ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                        securityAlerts ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      সেশন রিমাইন্ডার ও অটো লকআউট সুরক্ষা
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      দীর্ঘ সময় নিষ্ক্রিয় থাকলে কনসোলে নিরাপত্তা সতর্কবার্তা প্রদর্শন।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSecurity('sessionReminder')}
                    className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                      sessionReminder ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                        sessionReminder ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 4: NOTIFICATION SETTINGS                            */}
        {/* ======================================================== */}
        {isNotifications && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-blue-600" />
                নোটিফিকেশন চ্যানেল ও অটোমেশন রুলস
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                কৃষক, বিশেষজ্ঞ ও অ্যাডমিনদের নোটিফিকেশন চ্যানেল সক্রিয় বা নিষ্ক্রিয় করুন।
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    কৃষকদের জন্য আবহাওয়া ও স্প্রে সতর্কতা
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    কুয়াশা, অতিবৃষ্টি বা আকস্মিক রোগবালাই সম্পর্কিত বার্তা নিবন্ধিত কৃষকদের পাঠানো হবে।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleNotification('farmerNotifications')}
                  className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                    settings.notifications.farmerNotifications ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                      settings.notifications.farmerNotifications ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    বিশেষজ্ঞদের কেস অ্যাসাইনমেন্ট অ্যালার্ট
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    কোনো বিশেষজ্ঞকে নতুন কৃষি সমস্যা অ্যাসাইন করা হলে তাৎক্ষণিক নোটিফিকেশন।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleNotification('expertNotifications')}
                  className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                    settings.notifications.expertNotifications ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                      settings.notifications.expertNotifications ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    অ্যাডমিন জরুরি নিরাপত্তা অ্যালার্ট
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    সিস্টেম অডিট ও ব্যর্থ লগইন চেষ্টা সংক্রান্ত গুরুত্বপূর্ণ তথ্য অ্যাডমিনকে অবহিতকরণ।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleNotification('adminAlerts')}
                  className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                    settings.notifications.adminAlerts ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                      settings.notifications.adminAlerts ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    সর্বজনীন ব্রডকাস্ট বার্তা সক্রিয় রাখা
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    সকল ব্যবহারকারীর কাছে একযোগে সাধারণ ঘোষণা ও সিস্টেম আপগ্রেড নোটিশ প্রেরণ।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleNotification('broadcastNotifications')}
                  className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                    settings.notifications.broadcastNotifications ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                      settings.notifications.broadcastNotifications ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 5: BRANDING & APPEARANCE SETTINGS                   */}
        {/* ======================================================== */}
        {isAppearance && (
          <div className="space-y-6">
            
            {/* ---------------------------------------------------- */}
            {/* SECTION: GLOBAL LOGO & BRANDING MANAGEMENT           */}
            {/* ---------------------------------------------------- */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-7">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>সেন্ট্রালাইজড গ্লোবাল ব্র্যান্ডিং</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
                    <ImageIcon className="w-6 h-6 text-emerald-600" />
                    লোগো ও ব্র্যান্ডিং ব্যবস্থাপনা
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                    সুপার অ্যাডমিন প্ল্যাটফর্মের মূল লোগো পরিবর্তন করলে তা ডাটাবেজে স্থায়ীভাবে সংরক্ষিত হবে এবং সম্পূর্ণ এগ্রোহেল্পার সিস্টেমে (পাবলিক ওয়েবসাইট হেডার, ফুটার, লগইন/নিবন্ধন পেজ এবং সকল ড্যাশবোর্ডে) স্বয়ংক্রিয়ভাবে আপডেট হবে।
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  {isCustomLogo ? (
                    <button
                      type="button"
                      onClick={() => setShowResetLogoConfirm(true)}
                      disabled={isUploadingLogo || isBrandLoading}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 bg-rose-50/60 dark:bg-rose-950/40 hover:bg-rose-100 hover:border-rose-300 transition-all cursor-pointer shadow-2xs disabled:opacity-50"
                      title="কাস্টম লোগো মুছে ডিফল্ট লোগো ফিরিয়ে আনুন"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                      <span>ডিফল্ট লোগোতে রিসেট করুন</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300">
                      <Sprout className="w-4 h-4 text-emerald-600" />
                      <span>ডিফল্ট লোগো সক্রিয়</span>
                    </span>
                  )}
                </div>
              </div>

              {/* TWO COLUMN GRID: ACTIVE LOGO PREVIEW & UPLOADER */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* LEFT COL: CURRENT ACTIVE LOGO PREVIEW (5 COLS) */}
                <div className="lg:col-span-5 bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        বর্তমান সক্রিয় প্ল্যাটফর্ম লোগো
                      </h4>
                      <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => setLogoTestBg('light')}
                          className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-colors ${
                            logoTestBg === 'light' ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white' : 'text-slate-500'
                          }`}
                        >
                          লাইট
                        </button>
                        <button
                          type="button"
                          onClick={() => setLogoTestBg('dark')}
                          className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-colors ${
                            logoTestBg === 'dark' ? 'bg-slate-800 text-white' : 'text-slate-500'
                          }`}
                        >
                          ডার্ক
                        </button>
                      </div>
                    </div>

                    {/* Active Logo Visual Stage Box */}
                    <div className={`h-40 rounded-2xl border-2 border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center p-4 transition-colors relative overflow-hidden shadow-xs ${
                      logoTestBg === 'dark' ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'
                    }`}>
                      <div className="flex items-center justify-center max-w-[240px] max-h-24">
                        <Logo size="xl" showText={true} showTagline={true} linkTo={null} />
                      </div>
                      <span className="absolute bottom-2 right-3 text-[10px] font-mono opacity-40">
                        {logoTestBg === 'dark' ? 'ডার্ক ব্যাকগ্রাউন্ড টেস্ট' : 'লাইট ব্যাকগ্রাউন্ড টেস্ট'}
                      </span>
                    </div>

                    {/* Logo Metadata Details */}
                    <div className="mt-4 space-y-2 text-xs">
                      <div className="flex items-center justify-between py-1.5 border-b border-slate-200/60 dark:border-slate-700/60">
                        <span className="text-slate-500">লোগোর ধরন:</span>
                        <span className="font-bold flex items-center gap-1.5">
                          {isCustomLogo ? (
                            <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> কাস্টম আপলোডকৃত লোগো
                            </span>
                          ) : (
                            <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1">
                              <Sprout className="w-3.5 h-3.5 text-emerald-600" /> সিস্টেম ডিফল্ট লোগো
                            </span>
                          )}
                        </span>
                      </div>

                      <div className="flex items-center justify-between py-1.5 border-b border-slate-200/60 dark:border-slate-700/60">
                        <span className="text-slate-500">সঞ্চয়স্থান (Storage):</span>
                        <span className="font-mono text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate max-w-[200px]" title={activeLogoUrl || 'Built-in Asset'}>
                          {activeLogoUrl ? activeLogoUrl : 'অভ্যন্তরীণ ডিফল্ট অ্যাসেট'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between py-1.5">
                        <span className="text-slate-500">সর্বশেষ পরিবর্তন:</span>
                        <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                          {brandUpdatedAt ? new Date(brandUpdatedAt).toLocaleDateString('bn-BD', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'সিস্টেম ইনিশিয়ালাইজেশন'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Recommendation Card */}
                  <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/40 rounded-xl border border-emerald-200/80 dark:border-emerald-800 text-[11px] text-emerald-900 dark:text-emerald-200 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-emerald-600" />
                      <span>সর্বোত্তম লোগো ফরম্যাট ও মাপ</span>
                    </div>
                    <p className="text-emerald-800/90 dark:text-emerald-300/90 leading-relaxed">
                      স্বচ্ছ ব্যাকগ্রাউন্ডসহ (Transparent PNG / SVG / WebP) ফাইল ব্যবহার করুন। প্রস্তাবিত অনুপাত: আয়তাকার (৫০০×১২০px) অথবা বর্গাকার আইকন (২৫০×২৫০px)।
                    </p>
                  </div>
                </div>

                {/* RIGHT COL: UPLOAD NEW LOGO & STAGED PREVIEW (7 COLS) */}
                <div className="lg:col-span-7 space-y-4">
                  
                  {/* File Upload Drag-and-Drop Area */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingLogo(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDraggingLogo(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingLogo(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleSelectLogoFile(file);
                    }}
                    className={`border-2 border-dashed rounded-3xl p-6 sm:p-8 text-center transition-all duration-200 flex flex-col items-center justify-center cursor-pointer ${
                      isDraggingLogo
                        ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/40 scale-[1.01]'
                        : 'border-slate-300 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/20 hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                    onClick={() => logoFileInputRef.current?.click()}
                  >
                    <input
                      ref={logoFileInputRef}
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleSelectLogoFile(file);
                      }}
                      className="hidden"
                    />

                    <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mb-3 shadow-xs">
                      <Upload className="w-7 h-7" />
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                      {isDraggingLogo ? 'ফাইলটি এখানে ছেড়ে দিন' : 'নতুন লোগো আপলোড করতে এখানে ক্লিক করুন অথবা ড্র্যাগ করুন'}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-3">
                      সমর্থিত ফাইল ফরম্যাট: <strong className="text-slate-700 dark:text-slate-300">PNG, SVG, WebP, JPG/JPEG</strong> (সর্বোচ্চ ৫ মেগাবাইট)
                    </p>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      icon={<Upload className="w-3.5 h-3.5" />}
                      onClick={(e) => {
                        e.stopPropagation();
                        logoFileInputRef.current?.click();
                      }}
                    >
                      কম্পিউটার থেকে ফাইল বাছুন
                    </Button>
                  </div>

                  {/* STAGED PREVIEW BOX (Shown when user selects a file before saving) */}
                  {stagedLogoPreview && stagedLogoMeta && (
                    <div className="bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl p-5 space-y-4 animate-in fade-in duration-200">
                      <div className="flex items-center justify-between border-b border-emerald-200/80 dark:border-emerald-800/80 pb-3">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200 uppercase tracking-wide">
                            নতুন লোগো প্রিভিউ (সংরক্ষণের পূর্বে পর্যালোচনা)
                          </h4>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-100">
                          সংরক্ষণের জন্য প্রস্তুত
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-5">
                        {/* Staged Thumbnail */}
                        <div className="w-28 h-20 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-800 p-2 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                          <img
                            src={stagedLogoPreview}
                            alt="Staged Logo"
                            className="w-full h-full object-contain"
                          />
                        </div>

                        {/* File Details */}
                        <div className="flex-1 w-full text-xs space-y-1">
                          <p className="font-bold text-slate-800 dark:text-slate-200 truncate" title={stagedLogoMeta.name}>
                            {stagedLogoMeta.name}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400 text-[11px]">
                            <span>আকার: <strong className="text-slate-700 dark:text-slate-300">{stagedLogoMeta.size}</strong></span>
                            {stagedLogoMeta.width && stagedLogoMeta.height && (
                              <span>মাত্রা: <strong className="text-slate-700 dark:text-slate-300">{stagedLogoMeta.width} × {stagedLogoMeta.height} px</strong></span>
                            )}
                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">✓ নিরাপত্তা ভ্যালিডেশন সফল</span>
                          </div>
                        </div>
                      </div>

                      {/* Staged Action Buttons */}
                      <div className="flex items-center justify-end gap-3 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleCancelStagedLogo}
                          disabled={isUploadingLogo}
                        >
                          বাতিল
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={handleSaveStagedLogo}
                          disabled={isUploadingLogo}
                          icon={<Save className="w-3.5 h-3.5" />}
                        >
                          {isUploadingLogo ? 'লোগো সংরক্ষিত হচ্ছে...' : 'লোগো সংরক্ষণ ও গ্লোবালি প্রয়োগ করুন'}
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Real-time Global Synchronization Info */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                    <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      স্বয়ংক্রিয় গ্লোবাল আপডেট সিস্টেম
                    </h5>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      নতুন লোগো আপলোড হওয়া মাত্রই তা সেন্ট্রাল ব্রডকাস্ট ইভেন্টের মাধ্যমে সক্রিয় সকল ব্যবহারকারীর ব্রাউজার সেশনে স্বয়ংক্রিয়ভাবে ক্যাশ-বাস্টিং সহ রিফ্রেশ হবে। ম্যানুয়ালি পেজ রিলোড বা কোড পরিবর্তনের কোনো প্রয়োজন নেই।
                    </p>
                  </div>

                </div>

              </div>

              {/* ---------------------------------------------------- */}
              {/* PLATFORM CONSISTENCY PREVIEW CHECKLIST               */}
              {/* ---------------------------------------------------- */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  যেসব স্থানে নতুন লোগো প্রদর্শিত হবে (সম্পূর্ণ প্ল্যাটফর্ম যাচাই)
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 flex items-center justify-center shrink-0">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">পাবলিক ওয়েবসাইট</p>
                      <p className="text-[10px] text-slate-500">হেডার, ফুটার ও মোবাইল মেনু</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-700 flex items-center justify-center shrink-0">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">সুপার অ্যাডমিন কনসোল</p>
                      <p className="text-[10px] text-slate-500">টপ হেডার ও সাইডবার</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-700 flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">কৃষি বিশেষজ্ঞ প্যানেল</p>
                      <p className="text-[10px] text-slate-500">বিশেষজ্ঞ পোর্টাল ও পরামর্শ ডেস্ক</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 flex items-center justify-center shrink-0">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">লগইন ও নিবন্ধন কার্ড</p>
                      <p className="text-[10px] text-slate-500">ইউজার লগইন ও প্রমাণীকরণ মডাল</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* ---------------------------------------------------- */}
            {/* SECTION: THEME PREFERENCE & UI ANIMATIONS            */}
            {/* ---------------------------------------------------- */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Palette className="w-5 h-5 text-amber-500" />
                  প্রদর্শন ও ইন্টারফেস রূপরেখা (Appearance)
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  ড্যাশবোর্ডের থিম ও প্রদর্শন স্টাইল কাস্টমাইজ করুন।
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    থিম পছন্দ (Theme Preference)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
                    <div
                      onClick={() => {
                        setThemePreference('light');
                        handleSaveAppearance({ themePreference: 'light' });
                      }}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        themePreference === 'light'
                          ? 'border-emerald-600 bg-emerald-50/40 text-emerald-900'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">লাইট মোড (Light Mode)</span>
                        {themePreference === 'light' && <Check className="w-4 h-4 text-emerald-600" />}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">পরিষ্কার সাদা ও আরামদায়ক ব্যাকগ্রাউন্ড</p>
                    </div>

                    <div
                      onClick={() => {
                        setThemePreference('system');
                        handleSaveAppearance({ themePreference: 'system' });
                      }}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        themePreference === 'system'
                          ? 'border-emerald-600 bg-emerald-50/40 text-emerald-900'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">সিস্টেম ডিফল্ট (System)</span>
                        {themePreference === 'system' && <Check className="w-4 h-4 text-emerald-600" />}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">অপারেটিং সিস্টেম অনুযায়ী স্বয়ংক্রিয়</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                        স্মুথ ট্রানজিশন ও অ্যানিমেশন
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        পেজ পরিবর্তন ও মডাল ওপেনিংয়ের সময় মসৃণ ট্রানজিশন প্রদর্শন।
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !enableAnimations;
                        setEnableAnimations(next);
                        handleSaveAppearance({ enableAnimations: next });
                      }}
                      className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                        enableAnimations ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                          enableAnimations ? 'left-7' : 'left-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* RESET LOGO CONFIRMATION MODAL */}
            {showResetLogoConfirm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5">
                  <div className="flex items-center gap-3 text-rose-600">
                    <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-950/60 flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                        লোগো ডিফল্টে রিসেট নিশ্চিতকরণ
                      </h4>
                      <p className="text-xs text-slate-500">সিস্টেম কনফিগারেশন রিস্টোর</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    আপনি কি নিশ্চিত যে বর্তমান কাস্টম লোগোটি সরিয়ে প্ল্যাটফর্মের মূল <strong>AgroHelper ডিফল্ট লোগো</strong> ফিরিয়ে আনতে চান? এই পরিবর্তনটি অবিলম্বে কার্যকর হবে।
                  </p>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowResetLogoConfirm(false)}
                      disabled={isUploadingLogo}
                    >
                      বাতিল
                    </Button>
                    <button
                      type="button"
                      onClick={handleExecuteResetLogo}
                      disabled={isUploadingLogo}
                      className="px-4 py-2 text-xs font-bold rounded-xl text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      {isUploadingLogo ? 'রিসেট হচ্ছে...' : 'হ্যাঁ, ডিফল্ট লোগো রিসেট করুন'}
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 6: DATA MANAGEMENT                                  */}
        {/* ======================================================== */}
        {isData && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Database className="w-5 h-5 text-rose-600" />
                    লোকাল ডেটাবেজ ও স্টোরেজ স্থিতি
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    ব্রাউজার লোকাল স্টোরেজে সংরক্ষিত তথ্যের পরিমাণ এবং নিরাপদ ব্যাকআপ ব্যবস্থা।
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDataSummary(getDatabaseSummary());
                      showToast('ডেটাবেজ মেট্রিক্স রিফ্রেশ সম্পন্ন হয়েছে।', 'success');
                    }}
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5"
                    title="মেট্রিক্স রিফ্রেশ"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    রিফ্রেশ
                  </button>

                  <Button
                    variant="outline"
                    onClick={handleExportData}
                    disabled={isExporting}
                    className="text-xs flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-600" />
                    ব্যাকআপ ডাউনলোড (JSON)
                  </Button>
                </div>
              </div>

              {/* Data Category Status Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs uppercase font-semibold">
                    <tr>
                      <th className="py-3 px-4">ডেটাবেজ ক্যাটাগরি</th>
                      <th className="py-3 px-4 text-center">সংরক্ষিত রেকর্ড সংখ্যা</th>
                      <th className="py-3 px-4">সংরক্ষণ স্থিতি</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {dataSummary.categories.map(c => (
                      <tr key={c.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-teal-500" />
                          {c.nameBn}
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-slate-900 dark:text-white font-mono text-xs">
                          {toBnDigits(c.count)} টি
                        </td>
                        <td className="py-3 px-4 text-xs text-emerald-600 font-medium flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          {c.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Danger Zone: Clear Demo Data */}
              <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      পরীক্ষামূলক ডেমো ডেটা ক্লিনিং (Clear Demo Data)
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-xl">
                      শুধুমাত্র পরীক্ষামূলক টেস্ট কেসসমূহ পরিষ্কার করে প্রাথমিক ফ্রেশ সিড অবস্থায় ফিরিয়ে নেয়।{' '}
                      <strong>মূল সিস্টেম অ্যাডমিন অ্যাকাউন্ট (Azad / user-admin-azad) কোনোভাবেই মুছে যাবে না।</strong>
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    onClick={() => setShowClearDemoConfirm(true)}
                    className="bg-rose-600 hover:bg-rose-700 text-white text-xs whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    ডেমো ডেটা রিসেট
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* General Settings Save Confirmation Modal */}
        {showGeneralConfirm && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center mx-auto mb-3">
                <Save className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                পরিবর্তন নিশ্চিত করুন
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                আপনি কি প্ল্যাটফর্মের সাধারণ ও হেল্পলাইন যোগাযোগের তথ্য সংরক্ষণ করতে চান?
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowGeneralConfirm(false)}
                >
                  বাতিল
                </Button>
                <Button
                  variant="primary"
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                  onClick={handleSaveGeneral}
                >
                  হ্যাঁ, সংরক্ষণ করুন
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Clear Demo Data Confirmation Modal */}
        {showClearDemoConfirm && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                নিরাপদ ডেমো রিসেট নিশ্চিতকরণ
              </h3>
              <div className="text-xs text-left bg-slate-50 dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 my-4 space-y-1.5 text-slate-700 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">নিচের তথ্যগুলো অপরিবর্তিত থাকবে:</p>
                <p>✔ মূল সিস্টেম অ্যাডমিন অ্যাকাউন্ট (Azad / Azad123456)</p>
                <p>✔ প্রমিত কৃষক ও বিশেষজ্ঞ অ্যাকাউন্টসমূহ</p>
                <p>✔ জাতীয় ৮টি প্রধান ফসলের ক্যাটালগ</p>
              </div>
              <p className="text-xs text-slate-500 mb-5">
                শুধুমাত্র টেস্ট সমস্যা এবং সাম্প্রতিক ড্রাফট হিস্ট্রি নিরাপদভাবে ক্লিন হবে।
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowClearDemoConfirm(false)}
                >
                  বাতিল
                </Button>
                <Button
                  variant="primary"
                  className="bg-rose-600 hover:bg-rose-700 text-white"
                  onClick={handleClearDemoData}
                >
                  হ্যাঁ, ক্লিন করুন
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

