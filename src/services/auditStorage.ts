import { auditApi } from './api';

export type AuditCategory = 'expert' | 'farmer' | 'system' | 'auth' | 'crop' | 'content' | 'notification' | 'faq' | 'report' | 'settings' | 'support';
export type AuditLevel = 'info' | 'success' | 'warning';

export interface AuditLog {
  id: string;
  title: string;
  description: string;
  category: AuditCategory;
  level: AuditLevel;
  timestamp: string; // ISO string
  actorName: string; // e.g. 'আজাদ (সিস্টেম অ্যাডমিন)'
  targetName?: string;
  targetId?: string;
}

export const STORAGE_KEY_AUDIT_LOGS = 'agrohelper_audit_logs';

const SEED_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-01',
    title: 'বিশেষজ্ঞ আবেদন অনুমোদন',
    description: 'ড. তানভীর আহমেদ-এর পেশাগত সনদ ও ডিগ্রি যাচাইপূর্বক অনুমোদন প্রদান করা হয়েছে।',
    category: 'expert',
    level: 'success',
    timestamp: '2026-11-11T14:30:00Z',
    actorName: 'আজাদ (সিস্টেম অ্যাডমিন)',
    targetName: 'ড. তানভীর আহমেদ'
  },
  {
    id: 'log-02',
    title: 'কৃষক অ্যাকাউন্ট যাচাই ও সংরক্ষণ',
    description: 'কৃষক মো. আব্দুল করিম-এর বোরো ধান ও আলুর আবাদি জমির বিবরণ অডিট সিস্টেমে সংরক্ষিত হয়েছে।',
    category: 'farmer',
    level: 'info',
    timestamp: '2026-11-11T12:15:00Z',
    actorName: 'আজাদ (সিস্টেম অ্যাডমিন)',
    targetName: 'মো. আব্দুল করিম'
  },
  {
    id: 'log-03',
    title: 'নতুন বিশেষজ্ঞ আবেদন দাখিল',
    description: 'কৃষিবিদ মোঃ নাজমুল হাসান উদ্যানতত্ত্ব ও আইপিএম বিষয়ক পরামর্শক হিসেবে আবেদন দাখিল করেছেন।',
    category: 'expert',
    level: 'info',
    timestamp: '2026-11-11T10:00:00Z',
    actorName: 'সিস্টেম অটোমেশন',
    targetName: 'কৃষিবিদ মোঃ নাজমুল হাসান'
  },
  {
    id: 'log-04',
    title: 'প্রশাসনিক লগইন সম্পন্ন',
    description: 'ডেভেলপমেন্ট অ্যাডমিন কনসোলে সফলভাবে প্রবেশাধিকার নিশ্চিত করা হয়েছে।',
    category: 'auth',
    level: 'success',
    timestamp: '2026-11-11T09:20:00Z',
    actorName: 'আজাদ (সিস্টেম অ্যাডমিন)'
  },
  {
    id: 'log-05',
    title: 'বিশেষজ্ঞ আবেদন পর্যালোচনা ও প্রত্যাখ্যান',
    description: 'মোছাঃ সাবরিনা সুলতানা-এর সনদ ও শিক্ষাগত অভিজ্ঞতা অসম্পূর্ণ থাকায় আবেদন সাময়িকভাবে বাতিল করা হয়েছিল।',
    category: 'expert',
    level: 'warning',
    timestamp: '2026-11-10T16:45:00Z',
    actorName: 'আজাদ (সিস্টেম অ্যাডমিন)',
    targetName: 'মোছাঃ সাবরিনা সুলতানা'
  },
  {
    id: 'log-06',
    title: 'সিস্টেম ডাটাবেস ও নিরাপত্তা সিঙ্ক',
    description: 'লোকাল স্টোরেজ ক্রেডেনশিয়ালস এবং রোল পারমিশন গার্ড সফলভাবে স্বয়ংক্রিয় অডিট সম্পন্ন করেছে।',
    category: 'system',
    level: 'info',
    timestamp: '2026-11-10T08:00:00Z',
    actorName: 'AgroHelper অডিট গার্ড'
  }
];

export function getAuditLogs(): AuditLog[] {
  try {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    const raw = localStorage.getItem(STORAGE_KEY_AUDIT_LOGS);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw) as AuditLog[];
  } catch (err) {
    console.error('Failed to load audit logs:', err);
    return [];
  }
}

export function saveAuditLogs(logs: AuditLog[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_AUDIT_LOGS, JSON.stringify(logs));
    }
  } catch (err) {
    console.error('Failed to save audit logs:', err);
  }
}

export function logAdminActivity(entry: {
  title: string;
  description: string;
  category: AuditCategory;
  level?: AuditLevel;
  actorName?: string;
  targetName?: string;
  targetId?: string;
}): AuditLog {
  const currentLogs = getAuditLogs();
  const newLog: AuditLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    title: entry.title,
    description: entry.description,
    category: entry.category,
    level: entry.level || 'info',
    timestamp: new Date().toISOString(),
    actorName: entry.actorName || 'আজাদ (সিস্টেম অ্যাডমিন)',
    targetName: entry.targetName,
    targetId: entry.targetId
  };

  const updatedLogs = [newLog, ...currentLogs];
  if (updatedLogs.length > 100) {
    updatedLogs.length = 100;
  }
  saveAuditLogs(updatedLogs);
  return newLog;
}

/**
 * Live API integration helpers
 */
export async function fetchAuditLogsFromApi(filter?: any): Promise<AuditLog[]> {
  try {
    const list = await auditApi.getLogs(filter);
    if (Array.isArray(list) && list.length > 0) {
      saveAuditLogs(list);
      return list;
    }
  } catch (err) {
    console.warn('Backend audit logs fetch notice:', err);
  }
  return getAuditLogs();
}

export async function fetchSystemHealthFromApi(): Promise<any> {
  try {
    const health = await auditApi.getHealth();
    if (health) return health;
  } catch (err) {
    console.warn('Backend system health notice:', err);
  }
  return null;
}
