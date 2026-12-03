import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { 
  Sprout, 
  Home, 
  Layers, 
  FileText, 
  Bell, 
  User as UserIcon, 
  LogOut, 
  Globe, 
  Menu, 
  X, 
  ShieldAlert, 
  Sparkles, 
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Clock,
  Settings,
  LayoutDashboard,
  Users,
  Award,
  AlertCircle,
  BookOpen,
  Headphones,
  BarChart3,
  UserCircle,
  Activity,
  UserCheck,
  BadgeCheck,
  FolderTree,
  Bug,
  RefreshCw,
  CheckCircle2,
  Compass,
  HelpCircle,
  LifeBuoy,
  MessageSquare,
  PieChart,
  TrendingUp,
  History,
  Database,
  KeyRound,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Plus,
  XCircle,
  Sun,
  Moon,
  CloudRain,
  Calendar,
  AlertTriangle,
  Droplets,
  Bookmark,
  Inbox,
  Pill,
  FileEdit,
  GraduationCap,
  Bot,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../common/Button';
import { UserRole } from '../../types/auth';
import { GlobalSearchBar } from './GlobalSearchBar';
import { Logo } from '../common/Logo';
import { notificationsApi } from '../../services/api';
import {
  isNotificationSoundEnabled,
  toggleNotificationSound,
  checkAndNotifyNewNotifications,
  playNotificationChime
} from '../../utils/audioNotification';

export const DashboardLayoutContext = React.createContext<boolean>(false);

interface DashboardLayoutProps {
  role: UserRole;
  children?: React.ReactNode;
}

interface SubmenuItem {
  id: string;
  labelBn: string;
  labelEn: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  exact?: boolean;
}

interface MenuGroup {
  id: string;
  titleBn: string;
  titleEn: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  items: SubmenuItem[];
}

// Convert English digits to Bengali numerals
const toBnDigits = (num: number | string): string => {
  return num.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  role,
  children
}) => {
  const isNested = React.useContext(DashboardLayoutContext);
  if (isNested) {
    return <>{children || <Outlet />}</>;
  }

  const { language, toggleLanguage, t } = useLanguage();
  const { user, logout } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState<boolean>(() => {
    return localStorage.getItem(`agrohelper_${role}_sidebar_collapsed`) === 'true';
  });
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(0);
  
  const toggleDesktopCollapse = () => {
    setIsDesktopCollapsed(prev => {
      const next = !prev;
      localStorage.setItem(`agrohelper_${role}_sidebar_collapsed`, String(next));
      return next;
    });
  };
  
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const [soundEnabled, setSoundEnabled] = useState<boolean>(isNotificationSoundEnabled());

  // Load unread notification count & check for new arrivals with sound chime
  useEffect(() => {
    let isMounted = true;
    const fetchNotifs = () => {
      notificationsApi.getNotifications().then(notifs => {
        if (isMounted && Array.isArray(notifs)) {
          const unread = notifs.filter(n => !n.isRead && !n.read).length;
          setUnreadNotificationsCount(unread);
          checkAndNotifyNewNotifications(notifs);
        }
      }).catch(() => {});
    };

    fetchNotifs();
    const interval = setInterval(fetchNotifs, 15000); // 15s polling for background arrivals

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [location.pathname]);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate(role === 'admin' ? '/admin/login' : '/login');
  };

  const displayName = user?.name || (role === 'farmer' ? 'সম্মানিত কৃষক' : role === 'expert' ? 'কৃষি বিশেষজ্ঞ' : 'সিস্টেম অ্যাডমিন');

  const roleStyles = {
    farmer: {
      badgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
      activeNav: 'bg-emerald-600 text-white shadow-xs',
      accentColor: 'text-emerald-700 dark:text-emerald-400'
    },
    expert: {
      badgeBg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300 dark:border-blue-800',
      activeNav: 'bg-blue-600 text-white shadow-xs',
      accentColor: 'text-blue-700 dark:text-blue-400'
    },
    admin: {
      badgeBg: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-300 dark:border-purple-800',
      activeNav: 'bg-purple-600 text-white shadow-xs',
      accentColor: 'text-purple-700 dark:text-purple-400'
    }
  };

  // ============================================================================
  // Enterprise Navigation Groups for Super Admin
  // (Note: Dashboard is a standalone menu item and NOT a parent menu)
  // ============================================================================
  const adminNavGroups: MenuGroup[] = useMemo(() => [
    {
      id: 'users',
      titleBn: 'ব্যবহারকারী ব্যবস্থাপনা',
      titleEn: 'User Management',
      icon: Users,
      items: [
        { id: 'users-all', labelBn: 'সকল ব্যবহারকারীর ডিরেক্টরি', labelEn: 'All Users Directory', to: '/admin/users', icon: Users, exact: true },
        { id: 'users-farmers', labelBn: 'নিবন্ধিত কৃষক তালিকা', labelEn: 'Registered Farmers', to: '/admin/farmers', icon: UserCheck },
        { id: 'users-roles', labelBn: 'ভূমিকা ও অনুমতি (RBAC)', labelEn: 'Roles & Permissions', to: '/admin/roles', icon: ShieldCheck }
      ]
    },
    {
      id: 'experts',
      titleBn: 'বিশেষজ্ঞ ব্যবস্থাপনা',
      titleEn: 'Expert Management',
      icon: Award,
      items: [
        { id: 'exp-all', labelBn: 'বিশেষজ্ঞ তালিকা', labelEn: 'Expert Directory', to: '/admin/expert-management', icon: Users, exact: true },
        { id: 'exp-verify', labelBn: 'যাচাইয়ের অপেক্ষায়', labelEn: 'Verification Queue', to: '/admin/experts', icon: Clock },
        { id: 'exp-verified', labelBn: 'যাচাইকৃত বিশেষজ্ঞ', labelEn: 'Verified Specialists', to: '/admin/expert-management/verified', icon: BadgeCheck },
        { id: 'exp-rejected', labelBn: 'প্রত্যাখ্যাত আবেদন', labelEn: 'Rejected Applications', to: '/admin/experts?status=rejected', icon: XCircle },
        { id: 'exp-perf', labelBn: 'বিশেষজ্ঞ পারফরম্যান্স', labelEn: 'Expert Performance', to: '/admin/reports/experts', icon: Activity }
      ]
    },
    {
      id: 'crops',
      titleBn: 'কৃষি ও ফসল ব্যবস্থাপনা',
      titleEn: 'Agriculture & Crop Management',
      icon: Sprout,
      items: [
        { id: 'crops-all', labelBn: 'ফসলের তালিকা', labelEn: 'Crop Catalog', to: '/admin/crops', icon: Layers, exact: true },
        { id: 'crops-add', labelBn: 'নতুন ফসল যোগ', labelEn: 'Add New Crop', to: '/admin/crops/add', icon: Plus },
        { id: 'crops-cats', labelBn: 'ফসল ক্যাটাগরি', labelEn: 'Crop Categories', to: '/admin/crops/categories', icon: FolderTree },
        { id: 'crops-diseases', labelBn: 'রোগ ও পোকামাকড়', labelEn: 'Disease & Pest Database', to: '/admin/crops/diseases', icon: Bug },
        { id: 'crops-guide', labelBn: 'ফসল পরিচর্যা গাইড', labelEn: 'Crop Advisory Guide', to: '/admin/content', icon: Compass }
      ]
    },
    {
      id: 'problems',
      titleBn: 'কৃষি সমস্যা ও কেস ব্যবস্থাপনা',
      titleEn: 'Agricultural Problem Management',
      icon: AlertCircle,
      items: [
        { id: 'prob-all', labelBn: 'সকল কৃষি সমস্যা', labelEn: 'All Problem Cases', to: '/admin/problems', icon: FileText, exact: true },
        { id: 'prob-diag', labelBn: 'এআই রোগ নির্ণয় ও কেস গভর্নেন্স', labelEn: 'AI Disease Diagnosis Cases', to: '/admin/diagnosis-cases', icon: Sparkles },
        { id: 'prob-new', labelBn: 'নতুন সমস্যা', labelEn: 'New Cases', to: '/admin/problems/new', icon: Clock },
        { id: 'prob-prog', labelBn: 'চলমান সমস্যা', labelEn: 'In-Progress Cases', to: '/admin/problems/in-progress', icon: RefreshCw },
        { id: 'prob-assign', labelBn: 'বিশেষজ্ঞ বরাদ্দ', labelEn: 'Expert Assignment', to: '/admin/problems?filter=assign', icon: UserCheck },
        { id: 'prob-res', labelBn: 'সমাধানকৃত সমস্যা', labelEn: 'Resolved Cases', to: '/admin/problems/resolved', icon: CheckCircle2 }
      ]
    },
    {
      id: 'content',
      titleBn: 'কনটেন্ট ও নলেজ বেস',
      titleEn: 'Content & Knowledge Base',
      icon: BookOpen,
      items: [
        { id: 'cnt-articles', labelBn: 'কৃষি পরামর্শ ও প্রবন্ধ', labelEn: 'Advisory Articles', to: '/admin/content', icon: FileText, exact: true },
        { id: 'cnt-kb', labelBn: 'নলেজ বেস ও রিসার্চ গাইড', labelEn: 'Knowledge Base', to: '/admin/knowledge-base', icon: Compass },
        { id: 'cnt-faqs', labelBn: 'সাধারণ প্রশ্নোত্তর (FAQ)', labelEn: 'FAQ Management', to: '/admin/faqs', icon: HelpCircle }
      ]
    },
    {
      id: 'communication',
      titleBn: 'যোগাযোগ ও সহায়তা',
      titleEn: 'Communication & Support',
      icon: Headphones,
      items: [
        { id: 'comm-notif', labelBn: 'জরুরি নোটিফিকেশন ও অ্যালার্ট', labelEn: 'Broadcast Notifications', to: '/admin/notifications', icon: Bell },
        { id: 'comm-support', labelBn: 'হেল্পডেস্ক ও সহায়তা টিকিট', labelEn: 'Support Tickets', to: '/admin/support', icon: LifeBuoy, exact: true },
        { id: 'comm-feedback', labelBn: 'কৃষক মতামত ও রেটিং', labelEn: 'Farmer Feedback', to: '/admin/support/feedback', icon: MessageSquare }
      ]
    },
    {
      id: 'reports',
      titleBn: 'রিপোর্ট ও অ্যানালিটিক্স',
      titleEn: 'Reports & Analytics',
      icon: BarChart3,
      items: [
        { id: 'rep-overview', labelBn: 'সার্বিক প্ল্যাটফর্ম রিপোর্ট', labelEn: 'Platform Analytics', to: '/admin/reports', icon: PieChart, exact: true },
        { id: 'rep-problems', labelBn: 'সমস্যা ও রোগ বিশ্লেষণ', labelEn: 'Problem Analytics', to: '/admin/reports/problems', icon: TrendingUp },
        { id: 'rep-users', labelBn: 'ব্যবহারকারী অঞ্চলভিত্তিক রিপোর্ট', labelEn: 'User Demographics', to: '/admin/reports/users', icon: Users },
        { id: 'rep-experts', labelBn: 'বিশেষজ্ঞ রিপোর্ট ও মেট্রিক্স', labelEn: 'Expert Performance Metrics', to: '/admin/reports/experts', icon: Activity },
        { id: 'rep-crops', labelBn: 'ফসল পরামর্শ রিপোর্ট', labelEn: 'Crop Trends', to: '/admin/reports/crops', icon: Sprout }
      ]
    },
    {
      id: 'system',
      titleBn: 'সিস্টেম ও নিরাপত্তা',
      titleEn: 'System & Security',
      icon: ShieldAlert,
      items: [
        { id: 'sys-settings', labelBn: 'প্ল্যাটফর্ম সিস্টেম সেটিংস', labelEn: 'Platform Settings', to: '/admin/settings', icon: Settings, exact: true },
        { id: 'sys-branding', labelBn: 'লোগো ও ব্র্যান্ডিং ব্যবস্থাপনা', labelEn: 'Logo & Branding', to: '/admin/settings/appearance', icon: Palette },
        { id: 'sys-mon', labelBn: 'সিস্টেম মনিটরিং ও মেট্রিক্স', labelEn: 'System Monitoring & Metrics', to: '/admin/system-health', icon: Activity },
        { id: 'sys-audit', labelBn: 'অ্যাডমিন অডিট ও হিস্ট্রি', labelEn: 'Admin Activity History', to: '/admin/audit', icon: History },
        { id: 'sys-data', labelBn: 'ডাটাবেস ব্যাকআপ ও এক্সপোর্ট', labelEn: 'Database & Backup', to: '/admin/settings/data', icon: Database }
      ]
    },
    {
      id: 'account',
      titleBn: 'অ্যাডমিন অ্যাকাউন্ট',
      titleEn: 'Admin Account',
      icon: UserCircle,
      items: [
        { id: 'acc-profile', labelBn: 'সুপার অ্যাডমিন প্রোফাইল', labelEn: 'Super Admin Profile', to: '/dashboard/profile', icon: UserIcon },
        { id: 'acc-security', labelBn: 'লগইন ও পাসওয়ার্ড নিরাপত্তা', labelEn: 'Account Security', to: '/admin/settings/security', icon: KeyRound }
      ]
    }
  ], []);

  // ============================================================================
  // Enterprise 8 Navigation Groups for Farmer (Phase 1 Dedicated Architecture)
  // 1. ড্যাশবোর্ড (Standalone)
  // 2. আমার ফসলের সমস্যা
  // 3. ফসল পরিচর্যা পরিকল্পনা
  // 4. আবহাওয়া ও সতর্কতা
  // 5. বিশেষজ্ঞ পরামর্শ
  // 6. কৃষি জ্ঞানভান্ডার
  // 7. নোটিফিকেশন
  // 8. প্রোফাইল ও সেটিংস
  // ============================================================================
  const farmerNavGroups: MenuGroup[] = useMemo(() => [
    {
      id: 'farmer-problems',
      titleBn: 'আমার ফসলের সমস্যা',
      titleEn: 'My Crop Problems',
      icon: AlertCircle,
      items: [
        { id: 'f-prob-all', labelBn: 'সকল দাখিলকৃত সমস্যা', labelEn: 'All Submitted Problems', to: '/dashboard/farmer/problems', icon: FileText, exact: true },
        { id: 'f-prob-new', labelBn: 'নতুন / অপেক্ষমাণ সমস্যা', labelEn: 'New / Pending Cases', to: '/dashboard/farmer/problems?status=new', icon: Plus },
        { id: 'f-prob-progress', labelBn: 'পর্যালোচনাধীন সমস্যা', labelEn: 'Under Review Tracker', to: '/dashboard/farmer/problems?status=in-progress', icon: RefreshCw },
        { id: 'f-prob-resolved', labelBn: 'সমাধানকৃত সমস্যা', labelEn: 'Resolved Cases', to: '/dashboard/farmer/problems?status=resolved', icon: CheckCircle2 }
      ]
    },
    {
      id: 'farmer-diagnosis',
      titleBn: 'এআই রোগ নির্ণয় ও প্রেসক্রিপশন',
      titleEn: 'AI Disease Diagnosis & Rx',
      icon: Sparkles,
      items: [
        { id: 'f-diag-all', labelBn: 'সকল রোগ নির্ণয় আবেদন', labelEn: 'All Diagnosis Cases', to: '/dashboard/farmer/diagnosis', icon: FileText, exact: true },
        { id: 'f-diag-new', labelBn: 'নতুন রোগ নির্ণয় আবেদন', labelEn: 'New Diagnosis Request', to: '/dashboard/farmer/diagnosis/new', icon: Plus }
      ]
    },
    {
      id: 'farmer-care',
      titleBn: 'ফসল পরিচর্যা পরিকল্পনা',
      titleEn: 'Crop Care Planning',
      icon: Sprout,
      items: [
        { id: 'f-care-home', labelBn: 'পরিচর্যা ড্যাশবোর্ড', labelEn: 'Care Dashboard', to: '/dashboard/farmer/crop-care', icon: LayoutDashboard, exact: true },
        { id: 'f-care-calendar', labelBn: 'পরিচর্যা ক্যালেন্ডার', labelEn: 'Care Calendar', to: '/dashboard/farmer/crop-care/calendar', icon: Calendar },
        { id: 'f-care-irrigation', labelBn: 'সেচ ব্যবস্থাপনা', labelEn: 'Irrigation Management', to: '/dashboard/farmer/crop-care/irrigation', icon: Droplets },
        { id: 'f-care-fertilizer', labelBn: 'সার ও পুষ্টি ব্যবস্থাপনা', labelEn: 'Fertilizer Management', to: '/dashboard/farmer/crop-care/fertilizer', icon: Sparkles },
        { id: 'f-care-protection', labelBn: 'রোগবালাই প্রতিরোধ', labelEn: 'Pest & Disease Control', to: '/dashboard/farmer/crop-care/protection', icon: ShieldCheck },
        { id: 'f-care-tasks', labelBn: 'কাজের তালিকা', labelEn: 'Task Management', to: '/dashboard/farmer/crop-care/tasks', icon: CheckCircle2 }
      ]
    },
    {
      id: 'farmer-weather',
      titleBn: 'আবহাওয়া ও সতর্কতা',
      titleEn: 'Weather & Alerts',
      icon: CloudRain,
      items: [
        { id: 'f-weather-forecast', labelBn: 'আবহাওয়া পূর্বাভাস', labelEn: 'Live Weather Forecast', to: '/dashboard/farmer/weather', icon: Sun },
        { id: 'f-weather-alerts', labelBn: 'কৃষি সতর্কতা ও স্প্রে বার্তা', labelEn: 'Agro Alerts & Spray Advisory', to: '/dashboard/farmer/weather#alerts', icon: AlertTriangle }
      ]
    },
    {
      id: 'farmer-consultations',
      titleBn: 'বিশেষজ্ঞ পরামর্শ',
      titleEn: 'Expert Consultation',
      icon: Award,
      items: [
        { id: 'f-consult-rx', labelBn: 'ডিজিটাল প্রেসক্রিপশন সমূহ', labelEn: 'Digital Prescriptions', to: '/dashboard/farmer/expert-advice?tab=prescriptions', icon: FileText },
        { id: 'f-consult-history', labelBn: 'পরামর্শ ইতিহাস ও কেস', labelEn: 'Consultation History', to: '/dashboard/farmer/expert-advice?tab=consultations', icon: History }
      ]
    },
    {
      id: 'farmer-ai-chat',
      titleBn: 'কৃষি এআই সহকারী',
      titleEn: 'AI Agro Assistant',
      icon: Bot,
      items: [
        { id: 'f-ai-chat-live', labelBn: 'এআই চ্যাটবট সহকারী', labelEn: 'AI Agricultural Chat', to: '/dashboard/farmer/ai-chat', icon: MessageSquare, exact: true },
        { id: 'f-ai-chat-new', labelBn: 'নতুন পরামর্শ শুরু করুন', labelEn: 'Start New Chat', to: '/dashboard/farmer/ai-chat', icon: Plus }
      ]
    },
    {
      id: 'farmer-knowledge',
      titleBn: 'কৃষি জ্ঞানভান্ডার',
      titleEn: 'Agricultural Knowledge',
      icon: BookOpen,
      items: [
        { id: 'f-kb-home', labelBn: 'জ্ঞানভান্ডার হোম', labelEn: 'Knowledge Base Home', to: '/dashboard/farmer/knowledge-base', icon: BookOpen },
        { id: 'f-kb-crops', labelBn: 'ফসল লাইব্রেরি নির্দেশিকা', labelEn: 'Crop Library', to: '/dashboard/farmer/knowledge-base?tab=crops', icon: Layers },
        { id: 'f-kb-diseases', labelBn: 'ফসলের রোগ ও বালাই দমন', labelEn: 'Diseases & Pest Control', to: '/dashboard/farmer/knowledge-base?tab=diseases', icon: Bug },
        { id: 'f-kb-bookmarks', labelBn: 'সংরক্ষিত আর্টিকেল', labelEn: 'Saved Articles', to: '/dashboard/farmer/knowledge-base?tab=bookmarks', icon: Bookmark }
      ]
    },
    {
      id: 'farmer-notifications',
      titleBn: 'নোটিফিকেশন',
      titleEn: 'Notifications',
      icon: Bell,
      items: [
        { id: 'f-notif-all', labelBn: 'সকল বার্তা ও নোটিফিকেশন', labelEn: 'All Notifications', to: '/dashboard/farmer/notifications', icon: Bell },
        { id: 'f-notif-updates', labelBn: 'জরুরি অ্যালার্ট ও প্রেসক্রিপশন', labelEn: 'Prescription & Status Alerts', to: '/dashboard/farmer/notifications?tab=important', icon: CheckCircle2 }
      ]
    },
    {
      id: 'farmer-profile',
      titleBn: 'প্রোফাইল ও সেটিংস',
      titleEn: 'Profile & Settings',
      icon: UserCircle,
      items: [
        { id: 'f-set-profile', labelBn: 'খামারি প্রোফাইল তথ্য', labelEn: 'Farmer Profile Details', to: '/dashboard/farmer/profile', icon: UserIcon },
        { id: 'f-set-security', labelBn: 'পাসওয়ার্ড ও নিরাপত্তা', labelEn: 'Security & Password', to: '/dashboard/farmer/profile?tab=security', icon: KeyRound }
      ]
    }
  ], []);

  // ============================================================================
  // Enterprise Navigation Groups for Expert (Phase 11 Dedicated Architecture)
  // 1. ড্যাশবোর্ড (Standalone)
  // 2. পরামর্শ অনুরোধ
  // 3. কৃষক ও কেস হিস্ট্রি
  // 4. ডিজিটাল প্রেসক্রিপশন
  // 5. কৃষি জ্ঞানভান্ডার ও IPM
  // 6. রোগবিস্তার রাডার ও সতর্কতা
  // 7. নোটিফিকেশন ও অ্যাক্টিভিটি
  // 8. বিশেষজ্ঞ প্রোফাইল ও সেটিংস
  // ============================================================================
  const expertNavGroups: MenuGroup[] = useMemo(() => [
    {
      id: 'expert-requests',
      titleBn: 'পরামর্শ অনুরোধ',
      titleEn: 'Consultation Requests',
      icon: Inbox,
      items: [
        { id: 'exp-req-all', labelBn: 'সকল অনুরোধ কিউ', labelEn: 'All Requests Queue', to: '/dashboard/expert/requests', icon: FileText, exact: true },
        { id: 'exp-req-new', labelBn: 'নতুন অনুরোধ (অপেক্ষমাণ)', labelEn: 'Pending Cases', to: '/dashboard/expert/requests?status=pending', icon: Clock },
        { id: 'exp-req-review', labelBn: 'গৃহীত ও পর্যালোচনাধীন', labelEn: 'In-Review Tracker', to: '/dashboard/expert/requests?status=in-progress', icon: RefreshCw },
        { id: 'exp-req-urgent', labelBn: 'জরুরি / উচ্চ অগ্রাধিকার', labelEn: 'Urgent Cases', to: '/dashboard/expert/requests?priority=high', icon: AlertTriangle }
      ]
    },
    {
      id: 'expert-diagnosis',
      titleBn: 'এআই রোগ নির্ণয় কিউ',
      titleEn: 'AI Disease Diagnosis Queue',
      icon: Sparkles,
      items: [
        { id: 'exp-diag-avail', labelBn: 'অপেক্ষমাণ কেস কিউ', labelEn: 'Pending Cases Queue', to: '/dashboard/expert/diagnosis-requests', icon: Inbox, exact: true },
        { id: 'exp-diag-assigned', labelBn: 'আমার গৃহীত কেস সমূহ', labelEn: 'My In-Review Cases', to: '/dashboard/expert/diagnosis-requests?tab=assigned', icon: Activity }
      ]
    },
    {
      id: 'expert-farmers',
      titleBn: 'কৃষক ও কেস হিস্ট্রি',
      titleEn: 'Farmers & Case History',
      icon: Users,
      items: [
        { id: 'exp-frm-dir', labelBn: 'কৃষক ডিরেক্টরি', labelEn: 'Farmers Directory', to: '/dashboard/expert/farmers', icon: Users, exact: true },
        { id: 'exp-frm-active', labelBn: 'চলমান কেস সমূহ', labelEn: 'Active Cases', to: '/dashboard/expert/farmers?tab=active', icon: Activity },
        { id: 'exp-frm-hist', labelBn: 'সমাধানকৃত কেস হিস্ট্রি', labelEn: 'Case History', to: '/dashboard/expert/farmers?tab=history', icon: History },
        { id: 'exp-frm-follow', labelBn: 'ফলো-আপ ও পর্যবেক্ষণ', labelEn: 'Scheduled Follow-ups', to: '/dashboard/expert/farmers?tab=follow-ups', icon: Calendar }
      ]
    },
    {
      id: 'expert-prescriptions',
      titleBn: 'ডিজিটাল প্রেসক্রিপশন',
      titleEn: 'Digital Prescriptions',
      icon: Pill,
      items: [
        { id: 'exp-rx-create', labelBn: 'নতুন প্রেসক্রিপশন তৈরি', labelEn: 'Create Prescription', to: '/dashboard/expert/prescriptions/create', icon: Plus },
        { id: 'exp-rx-all', labelBn: 'সকল প্রেসক্রিপশন', labelEn: 'All Prescriptions', to: '/dashboard/expert/prescriptions', icon: FileText, exact: true },
        { id: 'exp-rx-pub', labelBn: 'প্রকাশিত প্রেসক্রিপশন', labelEn: 'Published Prescriptions', to: '/dashboard/expert/prescriptions?tab=published', icon: CheckCircle2 },
        { id: 'exp-rx-draft', labelBn: 'খসড়া প্রেসক্রিপশন', labelEn: 'Drafts', to: '/dashboard/expert/prescriptions?tab=drafts', icon: FileEdit },
        { id: 'exp-rx-tmpl', labelBn: 'প্রেসক্রিপশন টেমপ্লেট', labelEn: 'Prescription Templates', to: '/dashboard/expert/prescriptions?tab=templates', icon: Layers }
      ]
    },
    {
      id: 'expert-knowledge',
      titleBn: 'কৃষি জ্ঞানভান্ডার ও IPM',
      titleEn: 'Knowledge Base & IPM',
      icon: BookOpen,
      items: [
        { id: 'exp-kb-home', labelBn: 'জ্ঞানভান্ডার হোম', labelEn: 'Knowledge Overview', to: '/dashboard/expert/knowledge', icon: BookOpen, exact: true },
        { id: 'exp-kb-dis', labelBn: 'রোগ ও বালাই নির্দেশিকা', labelEn: 'Disease & Pest Library', to: '/dashboard/expert/knowledge?tab=diseases', icon: Bug },
        { id: 'exp-kb-crops', labelBn: 'ফসল এগ্রোনমি গাইড', labelEn: 'Crop Agronomy', to: '/dashboard/expert/knowledge?tab=crops', icon: Sprout },
        { id: 'exp-kb-diag', labelBn: 'রোগ নির্ণয় ও IPM পদ্ধতি', labelEn: 'Diagnosis & IPM Guide', to: '/dashboard/expert/knowledge?tab=diagnosis', icon: ShieldCheck },
        { id: 'exp-kb-treat', labelBn: 'কীটনাশক ও সার নির্দেশিকা', labelEn: 'Pesticide & Fertilizer', to: '/dashboard/expert/knowledge?tab=treatment', icon: Sparkles },
        { id: 'exp-kb-book', labelBn: 'সংরক্ষিত রেফারেন্স', labelEn: 'Bookmarked Articles', to: '/dashboard/expert/knowledge?tab=bookmarks', icon: Bookmark }
      ]
    },
    {
      id: 'expert-outbreaks',
      titleBn: 'রোগবিস্তার রাডার ও সতর্কতা',
      titleEn: 'Outbreak Radar & Alerts',
      icon: Activity,
      items: [
        { id: 'exp-out-overview', labelBn: 'আউটব্রেক রাডার ওভারভিউ', labelEn: 'Outbreak Overview', to: '/dashboard/expert/outbreaks', icon: Activity, exact: true },
        { id: 'exp-out-reg', labelBn: 'আঞ্চলিক রোগ বিস্তার মানচিত্র', labelEn: 'Regional Breakdown', to: '/dashboard/expert/outbreaks?tab=regions', icon: Compass },
        { id: 'exp-out-risk', labelBn: 'উচ্চ ঝুঁকিপূর্ণ এলাকা', labelEn: 'High-Risk Zones', to: '/dashboard/expert/outbreaks?tab=high-risk', icon: AlertTriangle },
        { id: 'exp-out-alert', labelBn: 'কৃষি সতর্কতা ও বুলেটিন', labelEn: 'Agricultural Advisories', to: '/dashboard/expert/outbreaks?tab=alerts', icon: Bell }
      ]
    },
    {
      id: 'expert-notifications',
      titleBn: 'নোটিফিকেশন ও অ্যাক্টিভিটি',
      titleEn: 'Notifications & Activity',
      icon: Bell,
      items: [
        { id: 'exp-notif-all', labelBn: 'সকল নোটিফিকেশন', labelEn: 'All Notifications', to: '/dashboard/expert/notifications', icon: Bell, exact: true },
        { id: 'exp-notif-unread', labelBn: 'পঠিত না হওয়া বার্তা', labelEn: 'Unread Alerts', to: '/dashboard/expert/notifications?tab=unread', icon: Clock },
        { id: 'exp-notif-act', labelBn: 'বিশেষজ্ঞ অ্যাক্টিভিটি লগ', labelEn: 'Activity History', to: '/dashboard/expert/notifications?tab=activity', icon: History }
      ]
    },
    {
      id: 'expert-profile',
      titleBn: 'প্রোফাইল ও সেটিংস',
      titleEn: 'Profile & Settings',
      icon: UserCircle,
      items: [
        { id: 'exp-prf-bio', labelBn: 'প্রোফাইল বিবরণ ও বায়ো', labelEn: 'Profile Overview', to: '/dashboard/expert/profile', icon: UserIcon, exact: true },
        { id: 'exp-prf-exp', labelBn: 'ডিগ্রি ও কর্মদক্ষতা', labelEn: 'Education & Experience', to: '/dashboard/expert/profile?tab=experience', icon: GraduationCap },
        { id: 'exp-prf-ver', labelBn: 'ভেরিফিকেশন ট্র্যাকার', labelEn: 'Verification Status', to: '/dashboard/expert/profile?tab=verification', icon: ShieldCheck },
        { id: 'exp-prf-sec', labelBn: 'পাসওয়ার্ড ও নিরাপত্তা', labelEn: 'Security & Password', to: '/dashboard/expert/profile?tab=security', icon: KeyRound }
      ]
    }
  ], []);

  // Active navigation groups for current role
  const activeNavGroups = role === 'admin' ? adminNavGroups : role === 'farmer' ? farmerNavGroups : expertNavGroups;

  // Standalone Dashboard route state
  const isDashboardActive = role === 'admin'
    ? (location.pathname === '/admin/dashboard' || location.pathname === '/dashboard/admin')
    : role === 'farmer'
    ? (location.pathname === '/dashboard/farmer' && (!location.hash || location.hash === '#overview') && !location.search)
    : (location.pathname === '/dashboard/expert' && (!location.hash || location.hash === '#overview') && !location.search);

  // Check if a child menu item is currently active
  const isItemActive = (to: string, exact?: boolean): boolean => {
    const curPath = location.pathname;
    const curSearch = location.search;
    const curHash = location.hash;
    const fullCur = curPath + curSearch + curHash;

    if (to.includes('#')) {
      const hashPart = to.substring(to.indexOf('#'));
      const pathPart = to.substring(0, to.indexOf('#'));
      if (pathPart) {
        return curPath === pathPart && curHash === hashPart;
      }
      return curHash === hashPart;
    }

    if (to.includes('?')) {
      const searchPart = to.substring(to.indexOf('?'));
      const pathPart = to.substring(0, to.indexOf('?'));
      if (pathPart) {
        return curPath === pathPart && curSearch.includes(searchPart);
      }
      return curSearch.includes(searchPart);
    }

    // When the current URL contains filter query parameters (status, priority, tab, filter),
    // prevent highlighting the base route item simultaneously.
    if (!to.includes('?') && (curSearch.includes('status=') || curSearch.includes('priority=') || curSearch.includes('tab=') || curSearch.includes('filter='))) {
      // Special case: Farmer crop-care subtabs can be driven by either URL subpaths or ?tab= query
      if (to.startsWith('/dashboard/farmer/crop-care')) {
        const targetSub = to.replace('/dashboard/farmer/crop-care', '').replace(/^\//, '');
        const curSub = curPath.replace('/dashboard/farmer/crop-care', '').replace(/^\//, '');
        const curTab = new URLSearchParams(curSearch).get('tab');
        const effective = curSub || (curTab && ['calendar', 'irrigation', 'fertilizer', 'protection', 'tasks'].includes(curTab) ? curTab : '');
        return targetSub ? effective === targetSub : (effective === '' || effective === 'overview');
      }
      return false;
    }

    // Dedicated match for farmer crop care subpages
    if (to.startsWith('/dashboard/farmer/crop-care')) {
      const targetSub = to.replace('/dashboard/farmer/crop-care', '').replace(/^\//, '');
      const curSub = curPath.replace('/dashboard/farmer/crop-care', '').replace(/^\//, '');
      const curTab = new URLSearchParams(curSearch).get('tab');
      const effective = curSub || (curTab && ['calendar', 'irrigation', 'fertilizer', 'protection', 'tasks'].includes(curTab) ? curTab : '');
      return targetSub ? effective === targetSub : (effective === '' || effective === 'overview');
    }

    // Exact matches
    if (to === '/admin/users') return curPath === '/admin/users';
    if (to === '/admin/farmers') return curPath === '/admin/farmers' || curPath === '/admin/farmers-directory' || curPath === '/admin/users/farmers';
    if (to === '/admin/roles') return curPath === '/admin/roles';
    if (to === '/admin/expert-management') return curPath === '/admin/expert-management' || curPath === '/admin/expert-management/all';
    if (to === '/admin/experts') {
      if (curSearch.includes('status=rejected')) return false;
      return curPath === '/admin/experts' || curPath === '/admin/verify-experts' || curPath === '/admin/expert-management/pending';
    }
    if (to === '/admin/crops') return curPath === '/admin/crops' || curPath === '/admin/crops/all';
    if (to === '/admin/problems') return curPath === '/admin/problems';
    if (to === '/admin/content') return curPath === '/admin/content';
    if (to === '/admin/settings') return curPath === '/admin/settings' || curPath === '/admin/settings/general';
    if (to === '/dashboard/profile') return curPath === '/dashboard/profile' || curPath === '/admin/profile';

    if (exact) {
      return curPath === to;
    }
    return curPath === to || curPath.startsWith(to + '/');
  };

  // Find which parent group owns the given URL route
  const findParentGroupId = (pathname: string): string | null => {
    const curPathOnly = pathname.split('?')[0].replace(/\/+$/, '') || '/';
    // Standalone Dashboard is NOT owned by any parent group
    if (
      curPathOnly === '/admin/dashboard' || 
      curPathOnly === '/dashboard/admin' ||
      (role === 'farmer' && curPathOnly === '/dashboard/farmer' && (!location.hash || location.hash === '#overview') && !location.search) ||
      (role === 'expert' && curPathOnly === '/dashboard/expert' && (!location.hash || location.hash === '#overview') && !location.search)
    ) {
      return null;
    }

    for (const group of activeNavGroups) {
      for (const item of group.items) {
        if (isItemActive(item.to, item.exact)) {
          return group.id;
        }
      }
    }
    return null;
  };

  // Single shared state for strict single-open accordion behavior
  const [openMenuId, setOpenMenuId] = useState<string | null>(() => {
    return findParentGroupId(location.pathname);
  });

  // Synchronize open parent menu on route changes
  useEffect(() => {
    const cur = location.pathname;
    if (
      cur === '/admin/dashboard' || 
      cur === '/dashboard/admin' || 
      (role === 'farmer' && cur === '/dashboard/farmer' && (!location.hash || location.hash === '#overview') && !location.search) ||
      (role === 'expert' && cur === '/dashboard/expert' && (!location.hash || location.hash === '#overview') && !location.search)
    ) {
      setOpenMenuId(null);
      return;
    }

    const parentId = findParentGroupId(cur);
    if (parentId) {
      setOpenMenuId(parentId);
    }
  }, [location.pathname, location.search, location.hash, role]);

  const toggleGroup = (groupId: string) => {
    setOpenMenuId(prev => (prev === groupId ? null : groupId));
  };

  const handleGroupClick = (groupId: string) => {
    if (isDesktopCollapsed) {
      setIsDesktopCollapsed(false);
      localStorage.setItem(`agrohelper_${role}_sidebar_collapsed`, 'false');
      setOpenMenuId(groupId);
    } else {
      toggleGroup(groupId);
    }

    // When clicking the main group header for crop care, navigate to the main crop-care overview if not currently there
    if (groupId === 'farmer-care' && !location.pathname.startsWith('/dashboard/farmer/crop-care')) {
      navigate('/dashboard/farmer/crop-care');
    }
  };

  // Theme styles based on role (Admin = Purple SaaS, Farmer = Emerald Agricultural SaaS, Expert = Blue/Indigo Agricultural SaaS)
  const isFarmerRole = role === 'farmer';
  const isExpertRole = role === 'expert';
  const themeStyles = isFarmerRole ? {
    activeGroupBorder: 'border-emerald-200/90 dark:border-emerald-800/80 bg-emerald-50/40 dark:bg-emerald-950/20',
    activeGroupBtn: 'text-emerald-900 dark:text-emerald-200 bg-emerald-100/60 dark:bg-emerald-900/30',
    activeIconBg: 'bg-emerald-600 text-white shadow-xs',
    activeDot: 'bg-emerald-600',
    chevronActive: 'rotate-180 text-emerald-600 dark:text-emerald-400',
    subBorder: 'border-emerald-200/80 dark:border-emerald-800/80',
    activeItem: 'bg-emerald-600 text-white font-bold shadow-xs',
    activeBadge: 'bg-emerald-800 text-emerald-100',
    dashboardActive: 'text-emerald-900 dark:text-emerald-200 bg-emerald-100/80 dark:bg-emerald-900/40 shadow-xs',
    dashboardActiveIcon: 'bg-emerald-600 text-white shadow-xs'
  } : isExpertRole ? {
    activeGroupBorder: 'border-blue-200/90 dark:border-blue-800/80 bg-blue-50/40 dark:bg-blue-950/20',
    activeGroupBtn: 'text-blue-900 dark:text-blue-200 bg-blue-100/60 dark:bg-blue-900/30',
    activeIconBg: 'bg-blue-600 text-white shadow-xs',
    activeDot: 'bg-blue-600',
    chevronActive: 'rotate-180 text-blue-600 dark:text-blue-400',
    subBorder: 'border-blue-200/80 dark:border-blue-800/80',
    activeItem: 'bg-blue-600 text-white font-bold shadow-xs',
    activeBadge: 'bg-blue-800 text-blue-100',
    dashboardActive: 'text-blue-900 dark:text-blue-200 bg-blue-100/80 dark:bg-blue-900/40 shadow-xs',
    dashboardActiveIcon: 'bg-blue-600 text-white shadow-xs'
  } : {
    activeGroupBorder: 'border-purple-200/90 dark:border-purple-800/80 bg-purple-50/30 dark:bg-purple-950/20',
    activeGroupBtn: 'text-purple-900 dark:text-purple-200 bg-purple-100/60 dark:bg-purple-900/30',
    activeIconBg: 'bg-purple-600 text-white shadow-xs',
    activeDot: 'bg-purple-600',
    chevronActive: 'rotate-180 text-purple-600 dark:text-purple-400',
    subBorder: 'border-purple-200/80 dark:border-purple-800/80',
    activeItem: 'bg-purple-600 text-white font-bold shadow-xs',
    activeBadge: 'bg-purple-800 text-purple-100',
    dashboardActive: 'text-purple-900 dark:text-purple-200 bg-purple-100/80 dark:bg-purple-900/40 shadow-xs',
    dashboardActiveIcon: 'bg-purple-600 text-white shadow-xs'
  };

  return (
    <div className="h-screen w-full bg-[#f8faf8] dark:bg-slate-950 flex flex-col overflow-hidden antialiased text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* ==================================================================== */}
      {/* TOP HEADER BAR (FIXED FULL WIDTH)                                    */}
      {/* ==================================================================== */}
      <header className="fixed top-0 left-0 right-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800 shadow-xs backdrop-blur-md transition-colors duration-200">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            {/* Mobile hamburger button */}
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Desktop Sidebar Collapse Toggle */}
            {role === 'admin' && (
              <button
                type="button"
                onClick={toggleDesktopCollapse}
                className="hidden lg:flex p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                title={isDesktopCollapsed ? t('সাইডবার প্রসারিত করুন', 'Expand Sidebar') : t('সাইডবার সংকুচিত করুন', 'Collapse Sidebar')}
                aria-label="Toggle Desktop Sidebar"
              >
                {isDesktopCollapsed ? (
                  <PanelLeftOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>
            )}

            {/* Logo and Brand Section: Logo on left, next to Home button with clear gap */}
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <Logo size="sm" linkTo="/" />

              {/* Home link next to Logo with clear gap */}
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-slate-200/80 dark:border-slate-700/80 transition-colors cursor-pointer shrink-0"
                title={t('হোম পেজে যান', 'Go to Home')}
              >
                <Home className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden sm:inline">{t('হোম', 'Home')}</span>
              </Link>

              {role === 'admin' ? (
                <span className="hidden md:inline-flex text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800 shrink-0">
                  {t('সুপার অ্যাডমিন', 'Super Admin')}
                </span>
              ) : role === 'farmer' ? null : (
                <span className={`hidden md:inline-flex text-[11px] px-2.5 py-0.5 rounded-full border font-bold shrink-0 ${roleStyles[role].badgeBg}`}>
                  {t('বিশেষজ্ঞ প্যানেল', 'Expert Portal')}
                </span>
              )}

              {role === 'expert' && user?.status && (
                <span className={`hidden md:inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-semibold border shrink-0 ${
                  user.status === 'verified'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                    : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                }`}>
                  {user.status === 'verified' ? <ShieldCheck className="w-3 h-3 text-emerald-600" /> : <Clock className="w-3 h-3 text-amber-600" />}
                  <span>{user.status === 'verified' ? t('যাচাইকৃত', 'Verified') : t('যাচাই প্রক্রিয়াধীন', 'Pending Verification')}</span>
                </span>
              )}
            </div>
          </div>

          {/* Center: Global Header Search Bar for Super Admin */}
          {role === 'admin' && (
            <GlobalSearchBar />
          )}

          {/* Right Top Bar Items */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            
            {/* Public Website Shortcut Button */}
            {role === 'admin' && (
              <Link
                to="/"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                title={t('মূল ওয়েবসাইটে যান', 'Go to Public Website')}
              >
                <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{t('মূল সাইট', 'Website')}</span>
              </Link>
            )}

            {/* Language Switcher */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
            >
              <Globe className={`w-3.5 h-3.5 ${isFarmerRole ? 'text-emerald-600 dark:text-emerald-400' : 'text-purple-600 dark:text-purple-400'}`} />
              <span>{language === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>

            {/* Light / Dark Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2 rounded-xl text-slate-600 dark:text-slate-300 ${
                isFarmerRole ? 'hover:text-emerald-600 dark:hover:text-emerald-400' : 'hover:text-purple-600 dark:hover:text-purple-400'
              } bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer`}
              title={isDark ? t('লাইট মোড সক্রিয় করুন', 'Switch to Light Mode') : t('ডার্ক মোড সক্রিয় করুন', 'Switch to Dark Mode')}
              aria-label="Toggle Theme"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-500 animate-in spin-in-90 duration-200" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600 animate-in spin-in-90 duration-200" />
              )}
            </button>

            {/* Notification Sound Toggle */}
            <button
              type="button"
              onClick={() => {
                const next = toggleNotificationSound();
                setSoundEnabled(next);
                if (next) playNotificationChime();
              }}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={soundEnabled ? t('নোটিফিকেশন সাউন্ড চালু আছে (ক্লিক করে বন্ধ করুন)', 'Sound Enabled (Click to Mute)') : t('নোটিফিকেশন সাউন্ড বন্ধ আছে (ক্লিক করে চালু করুন)', 'Sound Muted (Click to Enable)')}
              aria-label="Toggle Notification Sound"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <Link 
                to={role === 'admin' ? '/admin/notifications' : role === 'farmer' ? '/dashboard/farmer/notifications' : '/dashboard/expert/notifications'}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 relative block transition-colors"
                title={t('নোটিফিকেশন', 'Notifications')}
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 ? (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-emerald-600 text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                    {toBnDigits(unreadNotificationsCount)}
                  </span>
                ) : null}
              </Link>
            </div>

            {/* Profile Avatar & Dropdown Menu */}
            <div className="relative pl-1 sm:pl-2 border-l border-slate-200 dark:border-slate-800" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className={
                  role === 'admin'
                    ? 'flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:ring-2 focus:ring-purple-500/20'
                    : role === 'farmer'
                    ? 'p-0.5 rounded-full hover:ring-2 hover:ring-emerald-500/40 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/50 transition-all cursor-pointer'
                    : 'p-0.5 rounded-full hover:ring-2 hover:ring-blue-500/40 focus:outline-hidden focus:ring-2 focus:ring-blue-500/50 transition-all cursor-pointer'
                }
                title={role !== 'admin' ? displayName : undefined}
                aria-label={t('ব্যবহারকারী প্রোফাইল মেনু', 'User Profile Menu')}
              >
                <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center font-bold text-xs shadow-xs text-white overflow-hidden ${
                  role === 'admin'
                    ? 'bg-purple-600 dark:bg-purple-700'
                    : role === 'farmer'
                    ? 'bg-emerald-600 dark:bg-emerald-700 ring-2 ring-emerald-500/30'
                    : 'bg-blue-600 dark:bg-blue-700 ring-2 ring-blue-500/30'
                }`}>
                  {user?.avatar || user?.avatarUrl ? (
                    <img src={user.avatar || user.avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    <span>{displayName.charAt(0).toUpperCase()}</span>
                  )}
                </div>

                {role === 'admin' && (
                  <>
                    <div className="hidden md:block text-left text-xs">
                      <p className="font-bold text-slate-800 dark:text-slate-100 leading-tight line-clamp-1">{displayName}</p>
                      <p className="text-slate-500 dark:text-slate-400 text-[10px] capitalize font-medium">
                        {t('অ্যাডমিন', 'Admin')}
                      </p>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </>
                )}
              </button>

              {/* Profile Dropdown Popup */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-white text-sm">{displayName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">{user?.phone || user?.email}</p>
                    <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full font-semibold border ${roleStyles[role].badgeBg}`}>
                      {role === 'farmer' ? t('কৃষক', 'Farmer') : role === 'expert' ? t('বিশেষজ্ঞ', 'Expert') : t('সুপার অ্যাডমিন', 'Super Admin')}
                    </span>
                  </div>

                  <div className="py-1">
                    <Link
                      to={role === 'farmer' ? "/dashboard/farmer/profile" : role === 'expert' ? "/dashboard/expert/profile" : "/dashboard/profile"}
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                    >
                      <UserIcon className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                      <span>{role === 'farmer' ? t('খামারি প্রোফাইল', 'Farmer Profile') : role === 'expert' ? t('বিশেষজ্ঞ প্রোফাইল', 'Expert Profile') : t('প্রোফাইল', 'Profile')}</span>
                    </Link>

                    <Link
                      to={role === 'farmer' ? "/dashboard/farmer/profile?tab=security" : role === 'expert' ? "/dashboard/expert/profile?tab=security" : "/dashboard/profile#security"}
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                    >
                      <KeyRound className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                      <span>{t('পাসওয়ার্ড ও নিরাপত্তা', 'Change Password')}</span>
                    </Link>

                    <Link
                      to="/"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                    >
                      <Home className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                      <span>{t('পাবলিক হোমপেজে যান', 'Public Website')}</span>
                    </Link>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        handleLogout();
                      }}
                      className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('লগআউট', 'Sign Out')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </header>

      {/* Main Layout Body (Below Fixed Header) */}
      <div className="flex-1 flex mt-16 overflow-hidden relative w-full h-[calc(100vh-4rem)]">
        
        {/* ==================================================================== */}
        {/* ENTERPRISE HIERARCHICAL SIDEBAR (FIXED POSITION + INDEPENDENT SCROLL)*/}
        {/* ==================================================================== */}
        <aside 
          className={`fixed top-16 left-0 bottom-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-all duration-300 ease-in-out ${
            isSidebarOpen 
              ? 'translate-x-0 shadow-2xl z-40' 
              : '-translate-x-full lg:translate-x-0 z-20'
          } ${
            isDesktopCollapsed ? 'w-20' : 'w-72'
          }`}
        >
          {/* Sidebar Top Brand Header (Hidden for Farmer and Expert to start directly with navigation menu) */}
          {role === 'admin' && (
            <div className={`shrink-0 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 ${
              isDesktopCollapsed ? 'p-3 flex justify-center' : 'p-3.5 px-4 flex items-center justify-between'
            }`}>
              <Logo
                size="sm"
                iconOnly={isDesktopCollapsed}
                showText={!isDesktopCollapsed}
                linkTo="/"
              />
            </div>
          )}

          {/* Middle Independently Scrollable Navigation List */}
          <div className={`flex-1 overflow-y-auto overflow-x-hidden overscroll-contain space-y-1.5 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] dark:[scrollbar-color:#334155_transparent] ${
            isDesktopCollapsed ? 'p-2 pt-3' : 'p-3 pt-3'
          }`}>
            {(role === 'admin' || role === 'farmer' || role === 'expert') ? (
              <nav className="space-y-1.5 pb-4">
                {/* Standalone Dashboard Link */}
                <div className="mb-1">
                  <Link
                    to={role === 'admin' ? '/admin/dashboard' : role === 'farmer' ? '/dashboard/farmer' : '/dashboard/expert'}
                    onClick={() => {
                      setOpenMenuId(null);
                      setIsSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                      isDashboardActive
                        ? themeStyles.dashboardActive
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                    } ${isDesktopCollapsed ? 'justify-center p-2' : ''}`}
                    title={t('ড্যাশবোর্ড', 'Dashboard')}
                  >
                    <div className={`flex items-center gap-2.5 min-w-0 ${isDesktopCollapsed ? 'justify-center w-full' : ''}`}>
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isDashboardActive
                          ? themeStyles.dashboardActiveIcon
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}>
                        <LayoutDashboard className="w-4.5 h-4.5" />
                      </div>

                      {!isDesktopCollapsed && (
                        <span className="truncate text-left font-bold text-xs">
                          {t('ড্যাশবোর্ড', 'Dashboard')}
                        </span>
                      )}
                    </div>

                    {!isDesktopCollapsed && isDashboardActive && (
                      <span className={`w-1.5 h-1.5 rounded-full ${themeStyles.activeDot} mr-1 shrink-0`} />
                    )}
                  </Link>
                </div>

                {activeNavGroups.map((group) => {
                  const isOpen = openMenuId === group.id;
                  const GroupIcon = group.icon;

                  // Check if any child item in this group is active
                  const isAnyChildActive = group.items.some(it => isItemActive(it.to, it.exact));

                  return (
                    <div 
                      key={group.id} 
                      className={`rounded-2xl transition-all border ${
                        isAnyChildActive 
                          ? themeStyles.activeGroupBorder 
                          : 'border-transparent hover:border-slate-200/60 dark:hover:border-slate-800/60'
                      }`}
                    >
                      {/* Main Group Header Button */}
                      <button
                        type="button"
                        onClick={() => handleGroupClick(group.id)}
                        className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                          isAnyChildActive
                            ? themeStyles.activeGroupBtn
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                        } ${isDesktopCollapsed ? 'justify-center p-2' : ''}`}
                        title={t(group.titleBn, group.titleEn)}
                      >
                        <div className={`flex items-center gap-2.5 min-w-0 ${isDesktopCollapsed ? 'justify-center w-full' : ''}`}>
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            isAnyChildActive
                              ? themeStyles.activeIconBg
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}>
                            <GroupIcon className="w-4.5 h-4.5" />
                          </div>

                          {!isDesktopCollapsed && (
                            <span className="truncate text-left font-bold text-xs">
                              {t(group.titleBn, group.titleEn)}
                            </span>
                          )}
                        </div>

                        {!isDesktopCollapsed && (
                          <div className="flex items-center gap-1.5 shrink-0 ml-1">
                            {isAnyChildActive && (
                              <span className={`w-1.5 h-1.5 rounded-full ${themeStyles.activeDot}`} />
                            )}
                            <ChevronDown 
                              className={`w-3.5 h-3.5 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
                                isOpen ? themeStyles.chevronActive : ''
                              }`} 
                            />
                          </div>
                        )}
                      </button>

                      {/* Dropdown Submenu Items (Visible only when expanded) */}
                      {isOpen && !isDesktopCollapsed && (
                        <div className={`pl-4 pr-1 py-1 space-y-0.5 border-l-2 ${themeStyles.subBorder} ml-5 my-1 animate-in fade-in slide-in-from-top-1 duration-150`}>
                          {group.items.map((item) => {
                            const active = isItemActive(item.to, item.exact);
                            const ItemIcon = item.icon;

                            return (
                              <Link
                                key={item.id}
                                to={item.to}
                                onClick={() => setIsSidebarOpen(false)}
                                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                                  active
                                    ? themeStyles.activeItem
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                                }`}
                              >
                                <div className="flex items-center gap-2 truncate">
                                  <ItemIcon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                                  <span className="truncate">{t(item.labelBn, item.labelEn)}</span>
                                </div>

                                {item.badge && (
                                  <span className={`text-[10px] px-1.5 py-0.2 rounded-md font-bold ${
                                    active ? themeStyles.activeBadge : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                                  }`}>
                                    {item.badge}
                                  </span>
                                )}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            ) : null}
          </div>

          {/* Bottom Distinct Footer Section: Public Site & Logout (50% / 50%) */}
          <div className="shrink-0 p-3 sm:p-3.5 border-t border-slate-200/90 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-950/80 transition-colors">
            {!isDesktopCollapsed ? (
              <div className="grid grid-cols-2 gap-2">
                {/* Button 1: Public Site (50% Width) */}
                <Link
                  to="/"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center justify-center gap-1.5 h-9.5 px-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/90 hover:text-emerald-700 dark:hover:text-emerald-400 hover:border-emerald-300 dark:hover:border-emerald-700 transition-all border border-slate-200/90 dark:border-slate-800 shadow-2xs truncate cursor-pointer"
                  title={t('পাবলিক সাইট', 'Public Site')}
                >
                  <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="truncate">{t('পাবলিক সাইট', 'Public Site')}</span>
                </Link>

                {/* Button 2: Logout (50% Width) */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-1.5 h-9.5 px-2 text-xs font-semibold rounded-xl text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-900 hover:bg-rose-50/90 dark:hover:bg-rose-950/40 hover:text-rose-700 dark:hover:text-rose-300 hover:border-rose-300 dark:hover:border-rose-900/60 transition-all border border-slate-200/90 dark:border-slate-800 cursor-pointer shadow-2xs truncate"
                  title={t('লগআউট', 'Logout')}
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t('লগআউট', 'Logout')}</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-0.5">
                <Link
                  to="/"
                  onClick={() => setIsSidebarOpen(false)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/90 hover:text-emerald-700 dark:hover:text-emerald-400 transition-all border border-slate-200/90 dark:border-slate-800 shadow-2xs cursor-pointer"
                  title={t('পাবলিক সাইট', 'Public Site')}
                >
                  <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-10 h-10 flex items-center justify-center rounded-xl text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-900 hover:bg-rose-50/90 dark:hover:bg-rose-950/40 hover:text-rose-700 dark:hover:text-rose-300 hover:border-rose-300 dark:hover:border-rose-900/60 transition-all border border-slate-200/90 dark:border-slate-800 cursor-pointer shadow-2xs"
                  title={t('লগআউট', 'Logout')}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Backdrop for Mobile Off-Canvas Drawer */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 top-16 bg-black/40 backdrop-blur-xs z-30 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main Content Area (Independent Scrolling for Standard Pages, Fixed Viewport for AI Chat) */}
        <main 
          className={`flex-1 h-[calc(100vh-4rem)] ${
            location.pathname.includes('/ai-chat') 
              ? 'overflow-hidden flex flex-col' 
              : 'overflow-y-auto overflow-x-hidden overscroll-contain'
          } transition-all duration-300 ease-in-out ${
            isDesktopCollapsed ? 'lg:ml-20' : 'lg:ml-72'
          }`}
        >
          <div className={`${
            location.pathname.includes('/ai-chat')
              ? 'p-2 sm:p-3 h-full max-w-7xl mx-auto w-full flex flex-col min-h-0 overflow-hidden'
              : 'p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full min-h-full'
          }`}>
            <DashboardLayoutContext.Provider value={true}>
              {children || <Outlet />}
            </DashboardLayoutContext.Provider>
          </div>
        </main>

      </div>

    </div>
  );
};
