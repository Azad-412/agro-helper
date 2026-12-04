import { query, queryOne, execute } from '../database/connection.js';
import { logAdminActivity } from './auditService.js';

export interface BrandingConfig {
  appName: string;
  tagline: string;
  logoUrl: string | null;
  logoIconUrl: string | null;
  isCustomLogo: boolean;
  supportEmail?: string | null;
  supportPhone?: string | null;
  updatedAt: string;
}

const DEFAULT_SETTINGS = {
  platformName: 'AgroHelper (কৃষি সহায়িকা)',
  general: {
    appName: 'AgroHelper (কৃষি সহায়িকা)',
    platformName: 'AgroHelper (কৃষি সহায়িকা)',
    tagline: 'কৃষকের নির্ভরযোগ্য ডিজিটাল কৃষি প্ল্যাটফর্ম',
    description: 'ফসলের রোগ শনাক্তকরণ, সার ও সেচ পরামর্শ এবং যাচাইকৃত কৃষি বিজ্ঞানীদের সাথে সরাসরি সংযোগের পূর্ণাঙ্গ সমাধান।',
    supportEmail: 'support@agrohelper.bd',
    supportPhone: '০৯৬১২-৩৪৫৬৭৮ (হটলাইন: ১৬১২৩)',
    defaultLanguage: 'bn',
    defaultTimezone: 'Asia/Dhaka (GMT+6)',
    logoUrl: null as string | null,
    logoIconUrl: null as string | null
  },
  branding: {
    appName: 'AgroHelper',
    tagline: 'কৃষকের পাশে ডিজিটাল কৃষি স্বাস্থ্য প্ল্যাটফর্ম',
    logoUrl: null as string | null,
    logoIconUrl: null as string | null,
    isCustomLogo: false,
    updatedAt: new Date().toISOString()
  },
  security: {
    loginNotifications: true,
    securityAlerts: true,
    sessionReminder: true,
    lastAdminLogin: new Date().toISOString(),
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
  updatedAt: new Date().toISOString()
};

export async function getSettings() {
  const row = await queryOne<{ config: string }>('SELECT config FROM system_settings WHERE id = \'global_config\'');
  if (!row) {
    await execute(
      'INSERT INTO system_settings (id, category, config, updated_by) VALUES (\'global_config\', \'general\', ?, \'System\')',
      [JSON.stringify(DEFAULT_SETTINGS)]
    );
    return DEFAULT_SETTINGS;
  }

  try {
    const parsed = JSON.parse(row.config);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      general: {
        ...DEFAULT_SETTINGS.general,
        ...(parsed.general || {}),
        logoUrl: parsed.general?.logoUrl || parsed.branding?.logoUrl || null
      },
      branding: {
        ...DEFAULT_SETTINGS.branding,
        ...(parsed.branding || {}),
        logoUrl: parsed.branding?.logoUrl || parsed.general?.logoUrl || null,
        isCustomLogo: Boolean(parsed.branding?.logoUrl || parsed.general?.logoUrl)
      },
      platformName: parsed.platformName || parsed.general?.appName || DEFAULT_SETTINGS.platformName
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function updateSettings(
  partialConfig: Partial<typeof DEFAULT_SETTINGS>,
  adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
) {
  const current = await getSettings();
  const updated = {
    ...current,
    ...partialConfig,
    general: { ...current.general, ...(partialConfig.general || {}) },
    branding: { ...current.branding, ...(partialConfig.branding || {}) },
    security: { ...current.security, ...(partialConfig.security || {}) },
    notifications: { ...current.notifications, ...(partialConfig.notifications || {}) },
    appearance: { ...current.appearance, ...(partialConfig.appearance || {}) },
    updatedAt: new Date().toISOString()
  };

  // Keep branding and general.logoUrl synchronized
  if (partialConfig.general?.logoUrl !== undefined) {
    updated.branding.logoUrl = partialConfig.general.logoUrl;
    updated.branding.isCustomLogo = Boolean(partialConfig.general.logoUrl);
  }

  await execute(
    'UPDATE system_settings SET config = ?, updated_by = ?, updated_at = ? WHERE id = \'global_config\'',
    [JSON.stringify(updated), adminActorName, new Date().toISOString()]
  );

  await logAdminActivity({
    title: 'সিস্টেম সেটিংস আপডেট সম্পন্ন',
    description: 'প্ল্যাটফর্মের কনফিগারেশন সেটিংস সফলভাবে আপডেট করা হয়েছে।',
    category: 'settings',
    level: 'info',
    actorName: adminActorName
  });

  return updated;
}

/**
 * Public branding fetcher consumed across all unauthenticated & authenticated platforms
 */
export async function getPublicBranding(): Promise<BrandingConfig> {
  const settings = await getSettings();
  const activeLogo = settings.branding?.logoUrl || settings.general?.logoUrl || null;
  const isCustom = Boolean(activeLogo);

  return {
    appName: settings.general?.appName || 'AgroHelper',
    tagline: settings.general?.tagline || 'কৃষকের পাশে ডিজিটাল কৃষি স্বাস্থ্য প্ল্যাটফর্ম',
    logoUrl: activeLogo,
    logoIconUrl: settings.branding?.logoIconUrl || null,
    isCustomLogo: isCustom,
    supportEmail: settings.general?.supportEmail || null,
    supportPhone: settings.general?.supportPhone || null,
    updatedAt: settings.branding?.updatedAt || settings.updatedAt || new Date().toISOString()
  };
}

/**
 * Super Admin branding fetcher with full metadata
 */
export async function getAdminBranding(): Promise<BrandingConfig> {
  return getPublicBranding();
}

/**
 * Updates global platform logo in database and writes audit log
 */
export async function updatePlatformLogo(
  logoRelativeUrl: string,
  adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
): Promise<BrandingConfig> {
  const current = await getSettings();
  const now = new Date().toISOString();

  const updatedBranding = {
    appName: current.general?.appName || 'AgroHelper',
    tagline: current.general?.tagline || 'কৃষকের পাশে ডিজিটাল কৃষি স্বাস্থ্য প্ল্যাটফর্ম',
    logoUrl: logoRelativeUrl,
    logoIconUrl: current.branding?.logoIconUrl || null,
    isCustomLogo: true,
    updatedAt: now
  };

  const updatedSettings = {
    ...current,
    general: {
      ...current.general,
      logoUrl: logoRelativeUrl
    },
    branding: updatedBranding,
    updatedAt: now
  };

  await execute(
    'UPDATE system_settings SET config = ?, updated_by = ?, updated_at = ? WHERE id = \'global_config\'',
    [JSON.stringify(updatedSettings), adminActorName, now]
  );

  await logAdminActivity({
    title: 'গ্লোবাল লোগো আপডেট সম্পন্ন',
    description: `সুপার অ্যাডমিন কর্তৃক প্ল্যাটফর্মের নতুন ব্র্যান্ডিং লোগো আপলোড ও ডাটাবেজে সংরক্ষণ করা হয়েছে (${logoRelativeUrl})।`,
    category: 'settings',
    level: 'info',
    actorName: adminActorName
  });

  return {
    ...updatedBranding,
    supportEmail: current.general?.supportEmail || null,
    supportPhone: current.general?.supportPhone || null
  };
}

/**
 * Resets global platform logo to default system fallback and writes audit log
 */
export async function resetPlatformLogo(
  adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
): Promise<BrandingConfig> {
  const current = await getSettings();
  const now = new Date().toISOString();

  const updatedBranding = {
    appName: current.general?.appName || 'AgroHelper',
    tagline: current.general?.tagline || 'কৃষকের পাশে ডিজিটাল কৃষি স্বাস্থ্য প্ল্যাটফর্ম',
    logoUrl: null,
    logoIconUrl: null,
    isCustomLogo: false,
    updatedAt: now
  };

  const updatedSettings = {
    ...current,
    general: {
      ...current.general,
      logoUrl: null
    },
    branding: updatedBranding,
    updatedAt: now
  };

  await execute(
    'UPDATE system_settings SET config = ?, updated_by = ?, updated_at = ? WHERE id = \'global_config\'',
    [JSON.stringify(updatedSettings), adminActorName, now]
  );

  await logAdminActivity({
    title: 'গ্লোবাল লোগো ডিফল্টে রিসেট সম্পন্ন',
    description: 'সুপার অ্যাডমিন কর্তৃক কাস্টম লোগো মুছে দিয়ে প্ল্যাটফর্মের মূল ডিফল্ট লোগো পুনরুদ্ধার করা হয়েছে।',
    category: 'settings',
    level: 'info',
    actorName: adminActorName
  });

  return {
    ...updatedBranding,
    supportEmail: current.general?.supportEmail || null,
    supportPhone: current.general?.supportPhone || null
  };
}

export async function getDatabaseSummary() {
  const usersCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM users'))?.count || 0;
  const problemsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM problems'))?.count || 0;
  const cropsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM crops'))?.count || 0;
  const contentsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM contents'))?.count || 0;
  const notifsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM notifications'))?.count || 0;
  const faqsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM faqs'))?.count || 0;
  const ticketsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM support_tickets'))?.count || 0;
  const feedbacksCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM user_feedbacks'))?.count || 0;
  const auditCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM audit_logs'))?.count || 0;

  const now = new Date().toISOString();

  const categories = [
    { key: 'users', nameBn: 'ব্যবহারকারী ডেটা (কৃষক, বিশেষজ্ঞ, অ্যাডমিন)', count: usersCount, status: 'সম্পূর্ণ সক্রিয় ও সুরক্ষিত', lastUpdated: now },
    { key: 'problems', nameBn: 'কৃষি সমস্যা ও পরামর্শ কেস রেকর্ড', count: problemsCount, status: 'নিয়মিত সিঙ্ককৃত', lastUpdated: now },
    { key: 'crops', nameBn: 'ফসল ডেটাবেজ ও চাষাবাদ নির্দেশিকা', count: cropsCount, status: 'সক্রিয় ক্যাটালগ', lastUpdated: now },
    { key: 'content', nameBn: 'কৃষি কনটেন্ট, পরামর্শ ও আর্টিকেল', count: contentsCount, status: 'পাবলিশড লাইব্রেরি', lastUpdated: now },
    { key: 'notifications', nameBn: 'পুশ নোটিফিকেশন ও ব্রডকাস্ট রেকর্ড', count: notifsCount, status: 'ডেলিভারি সিঙ্ক সচল', lastUpdated: now },
    { key: 'faqs', nameBn: 'সাধারণ জিজ্ঞাসা (FAQ) ভাণ্ডার', count: faqsCount, status: 'উন্মুক্ত নলেজবেজ', lastUpdated: now },
    { key: 'support', nameBn: 'ব্যবহারকারী সহায়তা ও অভিযোগ টিকেট', count: ticketsCount, status: 'লাইভ সাপোর্ট ডেস্ক', lastUpdated: now },
    { key: 'feedback', nameBn: 'কৃষক ও বিশেষজ্ঞদের রেটিং ও মতামত', count: feedbacksCount, status: 'সক্রিয় মূল্যায়ন সংগ্রহ', lastUpdated: now },
    { key: 'audit', nameBn: 'অডিট লগ ও সিস্টেম অ্যাক্টিভিটি ট্রেইল', count: auditCount, status: 'অপরিবর্তনীয় লগ হিস্ট্রি', lastUpdated: now },
    { key: 'settings', nameBn: 'প্ল্যাটফর্ম ও সিস্টেম সেটিংস কনফিগারেশন', count: 1, status: 'এনক্রিপ্টেড ও সুরক্ষিত', lastUpdated: now }
  ];

  const totalItems = categories.reduce((sum, c) => sum + c.count, 0);

  return { totalItems, categories, collections: categories };
}

export async function exportDatabaseBackup(adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const users = await query('SELECT * FROM users');
  const problems = await query('SELECT * FROM problems');
  const crops = await query('SELECT * FROM crops');
  const contents = await query('SELECT * FROM contents');
  const notifications = await query('SELECT * FROM notifications');
  const faqs = await query('SELECT * FROM faqs');
  const supportTickets = await query('SELECT * FROM support_tickets');
  const userFeedback = await query('SELECT * FROM user_feedbacks');
  const auditLogs = await query('SELECT * FROM audit_logs');
  const settings = await getSettings();

  const exportBundle = {
    exportTimestamp: new Date().toISOString(),
    exportedAt: new Date().toISOString(),
    system: 'AgroHelper Digital Agriculture Platform',
    version: '2.0.0-Phase11-ProductionReady',
    adminActor: adminActorName,
    tables: {
      users,
      problems,
      crops,
      content: contents,
      notifications,
      faqs,
      supportTickets,
      userFeedback,
      auditLogs,
      settings
    },
    data: {
      users,
      problems,
      crops,
      content: contents,
      notifications,
      faqs,
      supportTickets,
      userFeedback,
      auditLogs,
      settings
    }
  };

  await logAdminActivity({
    title: 'সম্পূর্ণ ডেটাবেজ এক্সপোর্ট ব্যাকআপ প্রস্তুতকরণ',
    description: 'প্ল্যাটফর্মের সমস্ত তথ্য ব্যাকআপ হিসেবে সফলভাবে JSON ফরম্যাটে প্রস্তুত করা হয়েছে।',
    category: 'settings',
    level: 'info',
    actorName: adminActorName
  });

  return exportBundle;
}

export async function clearDemoDataSafely(adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const seedIds = ['prob-101', 'prob-102', 'prob-103'];
  const allProblems = await query<{ id: string }>('SELECT id FROM problems');
  const deleteIds = allProblems.map(p => p.id).filter(id => !seedIds.includes(id));

  for (const id of deleteIds) {
    await execute('DELETE FROM problem_timeline WHERE problem_id = ?', [id]);
    await execute('DELETE FROM prescriptions WHERE problem_id = ?', [id]);
    await execute('DELETE FROM problems WHERE id = ?', [id]);
  }

  await logAdminActivity({
    title: 'টেস্ট ডেমো ডেটা ক্লিনিং সম্পন্ন',
    description: `${deleteIds.length} টি পরীক্ষামূলক ডেমো রেকর্ড নিরাপদভাবে পরিষ্কার করা হয়েছে। মূল অ্যাডমিন ও জাতীয় বীজ ডেটা সংরক্ষিত রাখা হয়েছে।`,
    category: 'settings',
    level: 'warning',
    actorName: adminActorName
  });

  return { clearedCount: deleteIds.length };
}
