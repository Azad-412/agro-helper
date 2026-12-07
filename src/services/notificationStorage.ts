import { AdminNotification, RecipientType, NotificationType, NotificationStatus } from '../types/notification';
import { logAdminActivity } from './auditStorage';
import { notificationsApi } from './api';

export const STORAGE_KEY_NOTIFICATIONS = 'agrohelper_admin_notifications';

export const RECIPIENT_LABELS_BN: Record<RecipientType, string> = {
  'all': 'সকল ব্যবহারকারী',
  'farmers': 'সকল নিবন্ধিত কৃষক',
  'experts': 'সকল কৃষি বিশেষজ্ঞ',
  'specific': 'নির্দিষ্ট ব্যবহারকারী'
};

export const NOTIFICATION_TYPE_LABELS_BN: Record<NotificationType, string> = {
  'general': 'সাধারণ তথ্য',
  'warning': 'জরুরি সতর্কতা',
  'advisory': 'কৃষি পরামর্শ',
  'system': 'সিস্টেম আপডেট'
};

export const NOTIFICATION_STATUS_LABELS_BN: Record<NotificationStatus, string> = {
  'sent': 'পাঠানো হয়েছে',
  'scheduled': 'নির্ধারিত',
  'failed': 'ব্যর্থ'
};

export const SEED_NOTIFICATIONS: AdminNotification[] = [
  {
    id: 'notif-101',
    title: 'শৈত্যপ্রবাহ ও রবি ফসলের বিশেষ কুয়াশা সতর্কতা',
    message: 'উত্তরাঞ্চলের জেলাসমূহে তাপমাত্রা হ্রাসের পূর্বাভাস রয়েছে। বোরো বীজতলায় রাত্রে পানি ধরে রাখা ও শীতকালীন সবজিতে হালকা সেচ দেওয়ার অনুরোধ করা হলো।',
    recipientType: 'farmers',
    type: 'warning',
    status: 'sent',
    isRead: false,
    sentAt: '2026-11-11T08:30:00Z',
    deliveryCount: 2450,
    successRate: '৯৯.২%',
    createdAt: '2026-11-11T08:25:00Z'
  },
  {
    id: 'notif-102',
    title: 'নতুন কৃষি রোগ প্রতিরোধ গাইডলাইন প্রকাশিত হয়েছে',
    message: 'আলুর লেট ব্লাইট ও টমেটোর পাতা কোঁকড়ানো রোগ প্রতিরোধে আধুনিক সমন্বিত বালাই দমন গাইডলাইন লাইব্রেরিতে উন্মুক্ত করা হয়েছে।',
    recipientType: 'all',
    type: 'advisory',
    status: 'sent',
    isRead: true,
    sentAt: '2026-11-10T14:00:00Z',
    deliveryCount: 5120,
    successRate: '৯৮.৬%',
    createdAt: '2026-11-10T13:50:00Z'
  },
  {
    id: 'notif-103',
    title: 'বিশেষজ্ঞ প্যানেল: অপেক্ষমাণ কেস পর্যালোচনার অনুরোধ',
    message: 'গত ২৪ ঘণ্টায় বোরো ধানের সমস্যা সংক্রান্ত ১৫টি নতুন কৃষক আবেদন জমা পড়েছে। দ্রুত সমাধান প্রদানের অনুরোধ করা হলো।',
    recipientType: 'experts',
    type: 'system',
    status: 'sent',
    isRead: false,
    sentAt: '2026-11-10T10:00:00Z',
    deliveryCount: 48,
    successRate: '১০০%',
    createdAt: '2026-11-10T09:55:00Z'
  },
  {
    id: 'notif-104',
    title: 'সিস্টেম সার্ভার আপগ্রেডেশন ও রক্ষণাবেক্ষণ নোটিশ',
    message: 'আগামী শুক্রবার রাত ১২:০০ টা থেকে ভোর ৪:০০ টা পর্যন্ত এগ্রোহেল্পারের রুটিন সার্ভার রক্ষণাবেক্ষণ অনুষ্ঠিত হবে। সাময়িক বিঘ্নের জন্য দুঃখিত।',
    recipientType: 'all',
    type: 'general',
    status: 'scheduled',
    isRead: true,
    scheduledFor: '2026-11-14T18:00:00Z',
    deliveryCount: 0,
    successRate: 'অপেক্ষমাণ',
    createdAt: '2026-11-11T11:00:00Z'
  },
  {
    id: 'notif-105',
    title: 'বগুড়া অঞ্চলের কৃষক আবহাওয়া সিঙ্ক অ্যালার্ট',
    message: 'শিবগঞ্জ উপজেলার স্থানীয় স্বয়ংক্রিয় আবহাওয়া স্টেশনের নেটওয়ার্ক ত্রুটির কারণে এসএমএস সিঙ্ক সাময়িকভাবে ব্যাহত হয়েছে।',
    recipientType: 'specific',
    recipientTargetName: 'মো. আব্দুল করিম (শিবগঞ্জ, বগুড়া)',
    recipientTargetId: 'user-farmer-01',
    type: 'system',
    status: 'failed',
    isRead: true,
    sentAt: '2026-11-09T16:20:00Z',
    deliveryCount: 0,
    successRate: '০%',
    createdAt: '2026-11-09T16:15:00Z'
  }
];

export function getNotifications(): AdminNotification[] {
  try {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    const raw = localStorage.getItem(STORAGE_KEY_NOTIFICATIONS);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw) as AdminNotification[];
  } catch (err) {
    console.error('Failed to load notifications:', err);
    return [];
  }
}

export function saveNotifications(notifications: AdminNotification[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(notifications));
    }
  } catch (err) {
    console.error('Failed to save notifications:', err);
  }
}

export function getNotificationById(id: string): AdminNotification | undefined {
  const notifications = getNotifications();
  return notifications.find(n => n.id === id);
}

export function createNotification(
  data: Omit<AdminNotification, 'id' | 'isRead' | 'createdAt' | 'deliveryCount' | 'successRate'>,
  isImmediateSend: boolean = true
): AdminNotification {
  const notifications = getNotifications();
  const now = new Date().toISOString();

  // Simulate delivery metrics based on recipient
  let estCount = 0;
  if (data.recipientType === 'all') estCount = 5200;
  else if (data.recipientType === 'farmers') estCount = 2500;
  else if (data.recipientType === 'experts') estCount = 50;
  else estCount = 1;

  const newNotif: AdminNotification = {
    ...data,
    id: `notif-${Date.now().toString(36)}`,
    isRead: false,
    status: isImmediateSend ? 'sent' : 'scheduled',
    sentAt: isImmediateSend ? now : undefined,
    scheduledFor: isImmediateSend ? undefined : data.scheduledFor,
    deliveryCount: isImmediateSend ? estCount : 0,
    successRate: isImmediateSend ? '৯৯.৫%' : 'অপেক্ষমাণ',
    createdAt: now
  };

  const updated = [newNotif, ...notifications];
  saveNotifications(updated);

  logAdminActivity({
    title: isImmediateSend ? 'নতুন নোটিফিকেশন পাঠানো হয়েছে' : 'নোটিফিকেশন শিডিউল করা হয়েছে',
    description: `"${newNotif.title}" বার্তাটি ${RECIPIENT_LABELS_BN[newNotif.recipientType]} বরাবর ${isImmediateSend ? 'সফলভাবে পাঠানো হয়েছে' : 'শিডিউল করা হয়েছে'}।`,
    category: 'notification',
    level: isImmediateSend ? 'success' : 'info',
    targetName: newNotif.title,
    targetId: newNotif.id
  });

  return newNotif;
}

export function deleteNotification(id: string): void {
  const notifications = getNotifications();
  const target = notifications.find(n => n.id === id);
  if (!target) throw new Error('নোটিফিকেশন পাওয়া যায়নি।');

  const updated = notifications.filter(n => n.id !== id);
  saveNotifications(updated);

  logAdminActivity({
    title: 'নোটিফিকেশন অপসারিত',
    description: `"${target.title}" নোটিফিকেশন রেকর্ড মুছে ফেলা হয়েছে।`,
    category: 'notification',
    level: 'warning',
    targetName: target.title,
    targetId: target.id
  });
}

export function resendNotification(id: string): AdminNotification {
  const notifications = getNotifications();
  const index = notifications.findIndex(n => n.id === id);
  if (index === -1) throw new Error('নোটিফিকেশন পাওয়া যায়নি।');

  const now = new Date().toISOString();
  const notif = notifications[index];
  notif.status = 'sent';
  notif.sentAt = now;
  notif.deliveryCount = notif.recipientType === 'all' ? 5200 : notif.recipientType === 'farmers' ? 2500 : 50;
  notif.successRate = '৯৯.৪%';

  notifications[index] = notif;
  saveNotifications(notifications);

  logAdminActivity({
    title: 'নোটিফিকেশন পুনরায় প্রেরণ',
    description: `"${notif.title}" নোটিফিকেশন পুনরায় প্রেরণ করা হয়েছে।`,
    category: 'notification',
    level: 'success',
    targetName: notif.title,
    targetId: notif.id
  });

  return notif;
}

/**
 * Live API integration helpers
 */
export async function fetchNotificationsFromApi(filter?: any): Promise<AdminNotification[]> {
  try {
    const list = await notificationsApi.getNotifications(filter);
    if (Array.isArray(list) && list.length > 0) {
      saveNotifications(list);
      return list;
    }
  } catch (err) {
    console.warn('Backend notifications fetch notice:', err);
  }
  return getNotifications();
}

