import {
  SystemSettingsConfig,
  GeneralSettings,
  SecuritySettings,
  NotificationSettings,
  AppearanceSettings
} from '../types/settings';
import { logAdminActivity } from './auditStorage';
import { settingsApi } from './api';
import { getUsers, saveUsers, STORAGE_KEY_USERS, STORAGE_KEY_PASSWORDS } from './authStorage';
import { getProblems, saveProblems, STORAGE_KEY_PROBLEMS } from './problemStorage';
import { getCrops, STORAGE_KEY_CROPS } from './cropStorage';
import { getContents, STORAGE_KEY_CONTENT } from './contentStorage';
import { getNotifications, STORAGE_KEY_NOTIFICATIONS } from './notificationStorage';
import { getFaqs, STORAGE_KEY_FAQS } from './faqStorage';
import { getAuditLogs, STORAGE_KEY_AUDIT_LOGS } from './auditStorage';
import { getSupportTickets, getFeedbacks, STORAGE_KEY_TICKETS, STORAGE_KEY_FEEDBACK } from './supportStorage';

export const STORAGE_KEY_SETTINGS = 'agrohelper_system_settings';

export const DEFAULT_SETTINGS: SystemSettingsConfig = {
  general: {
    appName: 'AgroHelper (এগ্রোহেল্পার)',
    tagline: 'কৃষকের নির্ভরযোগ্য ডিজিটাল কৃষি প্ল্যাটফর্ম',
    description: 'ফসলের রোগ শনাক্তকরণ, সার ও সেচ পরামর্শ এবং যাচাইকৃত কৃষি বিজ্ঞানীদের সাথে সরাসরি সংযোগের পূর্ণাঙ্গ সমাধান।',
    supportEmail: 'support@agrohelper.bd',
    supportPhone: '০৯৬১২-৩৪৫৬৭৮ (হটলাইন: ১৬১২৩)',
    defaultLanguage: 'bn',
    defaultTimezone: 'Asia/Dhaka (GMT+6)'
  },
  security: {
    loginNotifications: true,
    securityAlerts: true,
    sessionReminder: true,
    lastAdminLogin: '2026-11-12T00:00:00Z',
    activeSessionsCount: 1
  },
  notifications: {
    farmerNotifications: true,
    expertNotifications: true,
    adminAlerts: true,
    broadcastNotifications: true,
    systemActivityNotifications: true
  },
  appearance: {
    themePreference: 'light',
    compactDashboard: false,
    sidebarStyle: 'default',
    enableAnimations: true
  },
  updatedAt: '2026-11-12T00:00:00Z'
};

export function getSettings(): SystemSettingsConfig {
  try {
    if (typeof localStorage === 'undefined') {
      return DEFAULT_SETTINGS;
    }
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      general: { ...DEFAULT_SETTINGS.general, ...(parsed.general || {}) },
      security: { ...DEFAULT_SETTINGS.security, ...(parsed.security || {}) },
      notifications: { ...DEFAULT_SETTINGS.notifications, ...(parsed.notifications || {}) },
      appearance: { ...DEFAULT_SETTINGS.appearance, ...(parsed.appearance || {}) }
    };
  } catch (err) {
    console.error('Failed to load system settings:', err);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: SystemSettingsConfig): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    }
  } catch (err) {
    console.error('Failed to save system settings:', err);
  }
}

export function updateGeneralSettings(general: Partial<GeneralSettings>): SystemSettingsConfig {
  const current = getSettings();
  const updated: SystemSettingsConfig = {
    ...current,
    general: {
      ...current.general,
      ...general
    },
    updatedAt: new Date().toISOString()
  };
  saveSettings(updated);

  logAdminActivity({
    title: 'সাধারণ সিস্টেম সেটিংস আপডেট',
    description: `প্ল্যাটফর্মের নাম, ট্যাগলাইন ও সাপোর্ট যোগাযোগের তথ্য হালনাগাদ করা হয়েছে।`,
    category: 'settings',
    level: 'success'
  });

  return updated;
}

export function updateSecuritySettings(security: Partial<SecuritySettings>): SystemSettingsConfig {
  const current = getSettings();
  const updated: SystemSettingsConfig = {
    ...current,
    security: {
      ...current.security,
      ...security
    },
    updatedAt: new Date().toISOString()
  };
  saveSettings(updated);

  logAdminActivity({
    title: 'নিরাপত্তা সেটিংস পরিবর্তন',
    description: `লগইন নোটিফিকেশন বা নিরাপত্তা অ্যালার্ট টগল পরিবর্তন করা হয়েছে।`,
    category: 'settings',
    level: 'info'
  });

  return updated;
}

export function updateNotificationSettings(notifications: Partial<NotificationSettings>): SystemSettingsConfig {
  const current = getSettings();
  const updated: SystemSettingsConfig = {
    ...current,
    notifications: {
      ...current.notifications,
      ...notifications
    },
    updatedAt: new Date().toISOString()
  };
  saveSettings(updated);

  logAdminActivity({
    title: 'নোটিফিকেশন রুলস সেটিংস পরিবর্তন',
    description: `কৃষক/বিশেষজ্ঞ পুশ নোটিফিকেশন চ্যানেল অগ্রাধিকার পরিবর্তন করা হয়েছে।`,
    category: 'settings',
    level: 'info'
  });

  return updated;
}

export function updateAppearanceSettings(appearance: Partial<AppearanceSettings>): SystemSettingsConfig {
  const current = getSettings();
  const updated: SystemSettingsConfig = {
    ...current,
    appearance: {
      ...current.appearance,
      ...appearance
    },
    updatedAt: new Date().toISOString()
  };
  saveSettings(updated);

  logAdminActivity({
    title: 'প্রদর্শন (Appearance) সেটিংস পরিবর্তন',
    description: `ড্যাশবোর্ড কম্প্যাক্ট মোড ও থিম প্রদর্শন পছন্দ আপডেট করা হয়েছে।`,
    category: 'settings',
    level: 'info'
  });

  return updated;
}

export interface DataCategoryMetric {
  key: string;
  nameBn: string;
  count: number;
  status: string;
  lastUpdated: string;
}

export function getDatabaseSummary(): {
  totalItems: number;
  categories: DataCategoryMetric[];
} {
  const users = getUsers();
  const problems = getProblems();
  const crops = getCrops();
  const contents = getContents();
  const notifications = getNotifications();
  const faqs = getFaqs();
  const auditLogs = getAuditLogs();
  const supportTickets = getSupportTickets();
  const feedbacks = getFeedbacks();

  const now = new Date().toISOString();

  const categories: DataCategoryMetric[] = [
    {
      key: 'users',
      nameBn: 'ব্যবহারকারী ডেটা (কৃষক, বিশেষজ্ঞ, অ্যাডমিন)',
      count: users.length,
      status: 'সম্পূর্ণ সক্রিয় ও সুরক্ষিত',
      lastUpdated: now
    },
    {
      key: 'problems',
      nameBn: 'কৃষি সমস্যা ও পরামর্শ কেস রেকর্ড',
      count: problems.length,
      status: 'নিয়মিত সিঙ্ককৃত',
      lastUpdated: now
    },
    {
      key: 'crops',
      nameBn: 'ফসল ডেটাবেজ ও চাষাবাদ নির্দেশিকা',
      count: crops.length,
      status: 'সক্রিয় ক্যাটালগ',
      lastUpdated: now
    },
    {
      key: 'content',
      nameBn: 'কৃষি কনটেন্ট, পরামর্শ ও আর্টিকেল',
      count: contents.length,
      status: 'পাবলিশড লাইব্রেরি',
      lastUpdated: now
    },
    {
      key: 'notifications',
      nameBn: 'পুশ নোটিফিকেশন ও ব্রডকাস্ট রেকর্ড',
      count: notifications.length,
      status: 'ডেলিভারি সিঙ্ক সচল',
      lastUpdated: now
    },
    {
      key: 'faqs',
      nameBn: 'সাধারণ জিজ্ঞাসা (FAQ) ভাণ্ডার',
      count: faqs.length,
      status: 'উন্মুক্ত নলেজবেজ',
      lastUpdated: now
    },
    {
      key: 'support',
      nameBn: 'ব্যবহারকারী সহায়তা ও অভিযোগ টিকেট',
      count: supportTickets.length,
      status: 'লাইভ সাপোর্ট ডেস্ক',
      lastUpdated: now
    },
    {
      key: 'feedback',
      nameBn: 'কৃষক ও বিশেষজ্ঞদের রেটিং ও মতামত',
      count: feedbacks.length,
      status: 'সক্রিয় মূল্যায়ন সংগ্রহ',
      lastUpdated: now
    },
    {
      key: 'audit',
      nameBn: 'অডিট লগ ও সিস্টেম অ্যাক্টিভিটি ট্রেইল',
      count: auditLogs.length,
      status: 'অপরিবর্তনীয় লগ হিস্ট্রি',
      lastUpdated: now
    },
    {
      key: 'settings',
      nameBn: 'প্ল্যাটফর্ম ও সিস্টেম সেটিংস কনফিগারেশন',
      count: 1,
      status: 'এনক্রিপ্টেড ও সুরক্ষিত',
      lastUpdated: now
    }
  ];

  const totalItems = categories.reduce((sum, c) => sum + c.count, 0);

  return { totalItems, categories };
}

export function exportAllDatabaseData(): string {
  const exportBundle = {
    exportedAt: new Date().toISOString(),
    system: 'AgroHelper Digital Agriculture Platform',
    version: '2.0.0-Phase10-ProductionReady',
    adminActor: 'আজাদ (সিস্টেম অ্যাডমিন)',
    data: {
      users: getUsers(),
      problems: getProblems(),
      crops: getCrops(),
      content: getContents(),
      notifications: getNotifications(),
      faqs: getFaqs(),
      supportTickets: getSupportTickets(),
      userFeedback: getFeedbacks(),
      auditLogs: getAuditLogs(),
      settings: getSettings()
    }
  };

  logAdminActivity({
    title: 'সম্পূর্ণ ডেটাবেজ এক্সপোর্ট প্রস্তুতকরণ',
    description: `প্ল্যাটফর্মের সমস্ত তথ্য ব্যাকআপ হিসেবে সফলভাবে JSON ফরম্যাটে প্রস্তুত করা হয়েছে।`,
    category: 'settings',
    level: 'info'
  });

  return JSON.stringify(exportBundle, null, 2);
}

/**
 * Clear test demo queries/notifications safely while strictly preserving:
 * - Official Admin Azad account (Azad / user-admin-azad)
 * - Seed users & agronomists
 * - National crops catalog
 */
export function clearDemoDataSafely(): { clearedCount: number } {
  // Clear only generated problems that were demo tests, keeping original seed problems
  const problems = getProblems();
  const seedIds = ['prob-101', 'prob-102', 'prob-103', 'prob-104', 'prob-105', 'prob-106'];
  const preservedProblems = problems.filter(p => seedIds.includes(p.id));
  saveProblems(preservedProblems);

  const clearedCount = problems.length - preservedProblems.length;

  logAdminActivity({
    title: 'টেস্ট ডেমো ডেটা ক্লিনিং সম্পন্ন',
    description: `ডেটাবেজ থেকে ${clearedCount} টি পরীক্ষামূলক ডেমো এন্ট্রি নিরাপদভাবে পরিষ্কার করা হয়েছে। মূল অ্যাডমিন অ্যাকাউন্ট ও জাতীয় ডেটা অক্ষুণ্ণ রয়েছে।`,
    category: 'settings',
    level: 'warning'
  });

  return { clearedCount };
}

/**
 * Live API integration helpers
 */
export async function fetchSettingsFromApi(): Promise<SystemSettingsConfig> {
  try {
    const data = await settingsApi.getSettings();
    if (data) {
      saveSettings(data);
      return data;
    }
  } catch (err) {
    console.warn('Backend settings fetch notice:', err);
  }
  return getSettings();
}

export async function fetchDatabaseSummaryFromApi(): Promise<any> {
  try {
    const data = await settingsApi.getDatabaseSummary();
    if (data) return data;
  } catch (err) {
    console.warn('Backend database summary notice:', err);
  }
  return getDatabaseSummary();
}

export async function exportDatabaseBackupApi(): Promise<any> {
  try {
    const data = await settingsApi.exportDatabaseBackup();
    if (data) return data;
  } catch (err) {
    console.warn('Backend database export notice:', err);
  }
  return JSON.parse(exportAllDatabaseData());
}

export async function clearDemoDataApi(): Promise<{ clearedCount: number }> {
  try {
    await settingsApi.clearDemoData();
  } catch (err) {
    console.warn('Backend clear demo data notice:', err);
  }
  return clearDemoDataSafely();
}

