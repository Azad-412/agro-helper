/**
 * AgroHelper Authentication & User Storage Service (Phase 2 Local Demo Layer)
 * 
 * NOTE FOR REVIEWERS & ARCHITECTURE:
 * This is a clean client-side persistent storage layer built using browser localStorage.
 * It provides realistic authentication, session persistence, role guarding, and registration
 * flows for the current development phase. All logic is encapsulated in this service so it
 * can be cleanly replaced with real REST/GraphQL backend API endpoints in future phases.
 * 
 * PASSWORDS NOTE:
 * Stored locally in browser storage for demo & development purposes only.
 * Production deployment will use salted hashes and a secure backend service.
 */

import { User, UserRole, ExpertStatus } from '../types/auth';
import { logAdminActivity } from './auditStorage';
import { usersApi } from './api';

export const STORAGE_KEY_USERS = 'agrohelper_users';
export const STORAGE_KEY_PASSWORDS = 'agrohelper_passwords';
export const STORAGE_KEY_CURRENT_USER = 'agrohelper_current_user';

export interface DemoAccountItem {
  phone: string;
  username?: string;
  password: string;
  role: UserRole;
  status?: ExpertStatus;
  name: string;
  nameEn: string;
}

// Pre-seeded standard demo accounts for Phase 2 development review
export const DEMO_ACCOUNTS: Record<'farmer' | 'verifiedExpert' | 'pendingExpert' | 'admin', DemoAccountItem> = {
  farmer: {
    phone: '01700000001',
    password: 'Farmer123',
    role: 'farmer' as UserRole,
    name: 'মো. আব্দুল করিম (নমুনা কৃষক)',
    nameEn: 'Md. Abdul Karim (Sample Farmer)'
  },
  verifiedExpert: {
    phone: '01700000002',
    password: 'Expert123',
    role: 'expert' as UserRole,
    status: 'verified' as ExpertStatus,
    name: 'ড. তানভীর আহমেদ (নমুনা বিশেষজ্ঞ)',
    nameEn: 'Dr. Tanvir Ahmed (Sample Expert)'
  },
  pendingExpert: {
    phone: '01700000003',
    password: 'Expert123',
    role: 'expert' as UserRole,
    status: 'pending' as ExpertStatus,
    name: 'কৃষিবিদ মোঃ নাজমুল হাসান (অপেক্ষমাণ)',
    nameEn: 'Agronomist Md. Nazmul Hasan (Pending)'
  },
  admin: {
    username: 'Azad',
    phone: '01700000004',
    password: 'Azad123456',
    role: 'admin' as UserRole,
    name: 'আজাদ (সিস্টেম অ্যাডমিন)',
    nameEn: 'Azad (System Administrator)'
  }
};

const SEED_USERS: User[] = [
  {
    id: 'user-farmer-01',
    name: 'মো. আব্দুল করিম',
    phone: '01700000001',
    email: 'farmer.karim@example.com',
    role: 'farmer',
    accountStatus: 'active',
    preferredLanguage: 'bn',
    createdAt: '2026-11-01T10:00:00Z',
    division: 'Rajshahi',
    district: 'বগুড়া',
    upazila: 'শিবগঞ্জ',
    unionVillage: 'মোকামতলা ইউনিয়ন, চককানাই',
    farmDetails: '৩ বিঘা জমিতে বোরো ধান ও শীতকালীন আলু আবাদ',
    mainCrops: ['ধান', 'আলু']
  },
  {
    id: 'user-farmer-02',
    name: 'মোসাঃ রহিমা খাতুন',
    phone: '01711223344',
    email: 'rahima.farmer@example.com',
    role: 'farmer',
    accountStatus: 'active',
    preferredLanguage: 'bn',
    createdAt: '2026-10-25T08:30:00Z',
    division: 'Rangpur',
    district: 'দিনাজপুর',
    upazila: 'বীরগঞ্জ',
    unionVillage: 'পলাশবাড়ী ইউনিয়ন',
    farmDetails: '৪ বিঘা জমিতে আমন ধান ও ভুট্টার মিশ্র চাষ',
    mainCrops: ['ধান', 'ভুট্টা']
  },
  {
    id: 'user-farmer-03',
    name: 'আবুল কালাম আজাদ',
    phone: '01812345678',
    email: 'kalam.agro@example.com',
    role: 'farmer',
    accountStatus: 'active',
    preferredLanguage: 'bn',
    createdAt: '2026-11-02T11:45:00Z',
    division: 'Chittagong',
    district: 'কুমিল্লা',
    upazila: 'চান্দিনা',
    unionVillage: 'মহিচাইল ইউনিয়ন, মাধবপুর',
    farmDetails: '২.৫ বিঘা জমিতে উচ্চফলনশীল হাইব্রিড টমেটো ও বেগুন আবাদ',
    mainCrops: ['টমেটো', 'বেগুন', 'সবজি']
  },
  {
    id: 'user-farmer-04',
    name: 'সুভাষ চন্দ্র বর্মন',
    phone: '01919887766',
    email: 'subhash.agro@example.com',
    role: 'farmer',
    accountStatus: 'inactive',
    preferredLanguage: 'bn',
    createdAt: '2026-10-18T14:20:00Z',
    division: 'Khulna',
    district: 'যশোর',
    upazila: 'ঝিকরগাছা',
    unionVillage: 'গদখালী ইউনিয়ন',
    farmDetails: '১.৫ বিঘা জমিতে গম ও শীতকালীন শাকসবজি চাষ',
    mainCrops: ['গম', 'সবজি']
  },
  {
    id: 'user-farmer-05',
    name: 'মো. শফিকুল ইসলাম',
    phone: '01615544332',
    email: 'shofiq.farmer@example.com',
    role: 'farmer',
    accountStatus: 'active',
    preferredLanguage: 'bn',
    createdAt: '2026-11-08T09:15:00Z',
    division: 'Mymensingh',
    district: 'ময়মনসিংহ',
    upazila: 'ত্রিশাল',
    unionVillage: 'বৈলর ইউনিয়ন',
    farmDetails: '৫ বিঘা জমিতে আউশ ধান, গম ও হলুদ সরিষা আবাদ',
    mainCrops: ['ধান', 'গম', 'সরিষা']
  },
  {
    id: 'user-farmer-06',
    name: 'মোঃ হারুনুর রশিদ',
    phone: '01309876543',
    email: 'harun.bogra@example.com',
    role: 'farmer',
    accountStatus: 'active',
    preferredLanguage: 'bn',
    createdAt: '2026-11-10T16:00:00Z',
    division: 'Rajshahi',
    district: 'বগুড়া',
    upazila: 'শেরপুর',
    unionVillage: 'কুসুম্বী ইউনিয়ন',
    farmDetails: '৩.৫ বিঘা জমিতে সুগন্ধি চিনিগুঁড়া ধান ও কাঁচামরিচ চাষ',
    mainCrops: ['ধান', 'মরিচ']
  },
  {
    id: 'user-expert-02',
    name: 'ড. তানভীর আহমেদ (নমুনা)',
    phone: '01700000002',
    email: 'dr.tanvir.demo@agrohelper.bd',
    role: 'expert',
    status: 'verified',
    preferredLanguage: 'bn',
    createdAt: '2026-10-15T09:00:00Z',
    qualifications: 'পিএইচডি (উদ্ভিদ রোগতত্ত্ব) - কৃষি বিশ্ববিদ্যালয়',
    specialization: 'উদ্ভিদ রোগতত্ত্ব ও ছত্রাকজনিত রোগ ব্যবস্থাপনা',
    currentRoleOrg: 'সিনিয়র কৃষি গবেষণা ও পরামর্শক (নমুনা ডেটা)',
    yearsExperience: 14,
    cropExpertise: ['ধান', 'গম', 'ভুট্টা', 'ডাল ফসল'],
    credentials: 'AGRI-REG-84729 (যাচাইকৃত নমুনা সনদ)'
  },
  {
    id: 'user-expert-03',
    name: 'কৃষিবিদ মোঃ নাজমুল হাসান',
    phone: '01700000003',
    email: 'nazmul.expert@example.com',
    role: 'expert',
    status: 'pending',
    preferredLanguage: 'bn',
    createdAt: '2026-11-10T14:30:00Z',
    qualifications: 'এমএস (উদ্যানতত্ত্ব ও আইপিএম)',
    specialization: 'সবজির রোগ ও সমন্বিত বালাই ব্যবস্থাপনা (IPM)',
    currentRoleOrg: 'উপসহকারী কৃষি কর্মকর্তা (নমুনা ডেটা)',
    yearsExperience: 5,
    cropExpertise: ['টমেটো', 'বেগুন', 'মরিচ', 'শসা'],
    credentials: 'AGRI-EXT-99381 (নমুনা আইডি - অ্যাডমিন অনুমোদনের অপেক্ষায়)'
  },
  {
    id: 'user-expert-04',
    name: 'ড. শায়লা পারভীন',
    phone: '01700000005',
    email: 'shayla.parvin@agrohelper.bd',
    role: 'expert',
    status: 'pending',
    preferredLanguage: 'bn',
    createdAt: '2026-11-11T08:15:00Z',
    qualifications: 'পিএইচডি (মৃত্তিকাবিজ্ঞান ও উদ্ভিদ পুষ্টি)',
    specialization: 'মাটির উর্বরতা, সুষম সার ব্যবস্থাপনা ও অণুখাদ্য প্রয়োগ',
    currentRoleOrg: 'প্রধান বৈজ্ঞানিক কর্মকর্তা, মৃত্তিকা সম্পদ উন্নয়ন ইনস্টিটিউট (SRDI)',
    yearsExperience: 11,
    cropExpertise: ['ধান', 'গম', 'ভুট্টা', 'শাকসবজি'],
    credentials: 'SRDI-SCI-2024-912 (নথি পর্যালোচনার জন্য অপেক্ষমাণ)'
  },
  {
    id: 'user-expert-05',
    name: 'মোছাঃ সাবরিনা সুলতানা',
    phone: '01700000006',
    email: 'sabrina.demo@agrohelper.bd',
    role: 'expert',
    status: 'rejected',
    preferredLanguage: 'bn',
    createdAt: '2026-11-05T11:20:00Z',
    qualifications: 'ডিপ্লোমা ইন এগ্রিকালচার',
    specialization: 'মাঠপর্যায়ের ফসলের রোগবালাই প্রাথমিক পর্যবেক্ষণ',
    currentRoleOrg: 'ফিল্ড সুপারভাইজার, এগ্রো সিড কোম্পানি',
    yearsExperience: 2,
    cropExpertise: ['আলু', 'বেগুন'],
    credentials: 'DIP-AG-5521 (প্রয়োজনীয় প্রাতিষ্ঠানিক ডিগ্রি অসম্পূর্ণ)',
    rejectionReason: 'প্রয়োজনীয় চার বছর মেয়াদি বিএসসি কৃষি ডিগ্রি সনদ অনুপস্থিত।'
  },
  {
    id: 'user-admin-azad',
    name: 'আজাদ (সিস্টেম অ্যাডমিন)',
    username: 'Azad',
    phone: '01700000004',
    email: 'admin@agrohelper.bd',
    role: 'admin',
    preferredLanguage: 'bn',
    createdAt: '2026-10-01T08:00:00Z'
  }
];

const SEED_PASSWORDS: Record<string, string> = {
  'user-farmer-01': 'Farmer123',
  'user-farmer-02': 'Farmer123',
  'user-farmer-03': 'Farmer123',
  'user-farmer-04': 'Farmer123',
  'user-farmer-05': 'Farmer123',
  'user-farmer-06': 'Farmer123',
  'user-expert-02': 'Expert123',
  'user-expert-03': 'Expert123',
  'user-expert-04': 'Expert123',
  'user-expert-05': 'Expert123',
  'user-admin-azad': 'Azad123456'
};

/**
 * Initializes storage with default demo users and ensures the official Azad admin account is configured
 */
export function initAuthStorage(): void {
  try {
    const officialAdmin: User = {
      id: 'user-admin-azad',
      name: 'আজাদ (সিস্টেম অ্যাডমিন)',
      username: 'Azad',
      phone: '01700000004',
      email: 'admin@agrohelper.bd',
      role: 'admin',
      preferredLanguage: 'bn',
      createdAt: '2026-10-01T08:00:00Z'
    };

    const existingUsers = localStorage.getItem(STORAGE_KEY_USERS);
    if (!existingUsers) {
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify([officialAdmin]));
      localStorage.setItem(STORAGE_KEY_PASSWORDS, JSON.stringify({ 'user-admin-azad': 'Azad123456' }));
    } else {
      let parsedUsers: User[] = JSON.parse(existingUsers);
      const passwords = JSON.parse(localStorage.getItem(STORAGE_KEY_PASSWORDS) || '{}');

      // 1. Remove all old/duplicate admin accounts to ensure ONLY ONE official admin account exists
      parsedUsers = parsedUsers.filter(u => u.role !== 'admin');

      // 2. Add the official development admin account (Username: Azad)
      parsedUsers.push(officialAdmin);

      // 3. Clean up any previous admin passwords and set the Azad admin password
      delete passwords['user-admin-04'];
      passwords['user-admin-azad'] = 'Azad123456';

      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(parsedUsers));
      localStorage.setItem(STORAGE_KEY_PASSWORDS, JSON.stringify(passwords));

      // 4. If current session is an admin, ensure it's synced with official admin
      const currentSession = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
      if (currentSession) {
        try {
          const parsedSession = JSON.parse(currentSession) as User;
          if (parsedSession.role === 'admin') {
            localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(officialAdmin));
          }
        } catch {
          // ignore
        }
      }
    }
  } catch (err) {
    console.error('Failed to initialize auth storage:', err);
  }
}

/**
 * Returns all registered users
 */
export function getUsers(): User[] {
  initAuthStorage();
  try {
    const data = localStorage.getItem(STORAGE_KEY_USERS);
    const users: User[] = data ? JSON.parse(data) : [];
    return users.filter(u => u.accountStatus !== 'deleted' && (u as any).accountStatus !== 'archived');
  } catch {
    return [];
  }
}

/**
 * Save user list
 */
export function saveUsers(users: User[]): void {
  localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
}

/**
 * Get passwords mapping
 */
function getPasswords(): Record<string, string> {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PASSWORDS);
    return data ? JSON.parse(data) : { 'user-admin-azad': 'Azad123456' };
  } catch {
    return { 'user-admin-azad': 'Azad123456' };
  }
}

/**
 * Save passwords mapping
 */
function savePasswords(passwords: Record<string, string>): void {
  localStorage.setItem(STORAGE_KEY_PASSWORDS, JSON.stringify(passwords));
}

/**
 * Get current session user
 */
export function getCurrentSessionUser(): User | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
    if (!data) return null;
    const sessionUser = JSON.parse(data) as User;
    // Cross check with latest user data in storage
    const all = getUsers();
    const fresh = all.find(u => u.id === sessionUser.id);
    return fresh || sessionUser;
  } catch {
    return null;
  }
}

/**
 * Set current session user
 */
export function setCurrentSessionUser(user: User | null): void {
  if (user) {
    localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
  }
}

/**
 * Login by Phone, Email or Username, and Password
 */
export function loginUser(identifier: string, password: string): User {
  initAuthStorage();
  const trimmedId = identifier.trim().toLowerCase();
  const users = getUsers();
  const passwords = getPasswords();

  const user = users.find(u =>
    (u.username && u.username.trim().toLowerCase() === trimmedId) ||
    u.phone.trim().toLowerCase() === trimmedId ||
    (u.email && u.email.trim().toLowerCase() === trimmedId) ||
    (u.name && u.name.trim().toLowerCase() === trimmedId) ||
    (u.role === 'admin' && (trimmedId === 'azad' || trimmedId === 'admin'))
  );

  if (!user) {
    throw new Error('এই ইউজারনেম, ফোন নম্বর বা ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।');
  }

  if (user.accountStatus === 'deleted' || (user as any).accountStatus === 'archived') {
    throw new Error('এই অ্যাকাউন্টটি অপসারণ করা হয়েছে। অনুগ্রহ করে কর্তৃপক্ষের সাথে যোগাযোগ করুন।');
  }

  const storedPassword = passwords[user.id];
  if (storedPassword !== password) {
    throw new Error('ভুল পাসওয়ার্ড। দয়া করে সঠিক পাসওয়ার্ড প্রদান করুন।');
  }

  setCurrentSessionUser(user);
  return user;
}

/**
 * Dedicated Admin Login by Username and Password
 */
export function loginAdmin(username: string, password: string): User {
  initAuthStorage();
  const trimmed = username.trim().toLowerCase();
  const users = getUsers();
  const passwords = getPasswords();

  const admin = users.find(u =>
    u.role === 'admin' && (
      (u.username && u.username.trim().toLowerCase() === trimmed) ||
      u.phone.trim().toLowerCase() === trimmed ||
      (u.email && u.email.trim().toLowerCase() === trimmed) ||
      trimmed === 'azad'
    )
  );

  if (!admin) {
    throw new Error('অ্যাডমিন ইউজারনেমটি সঠিক নয়। শুধুমাত্র অনুমোদিত অ্যাডমিন প্রবেশ করতে পারবেন।');
  }

  const storedPassword = passwords[admin.id];
  if (storedPassword !== password) {
    throw new Error('ভুল অ্যাডমিন পাসওয়ার্ড। সঠিক পাসওয়ার্ড দিয়ে পুনরায় চেষ্টা করুন।');
  }

  setCurrentSessionUser(admin);
  return admin;
}

/**
 * Logout
 */
export function logoutUser(): void {
  setCurrentSessionUser(null);
}

/**
 * Register Farmer
 */
export interface RegisterFarmerData {
  name: string;
  phone: string;
  password: string;
  preferredLanguage?: 'bn' | 'en';
  division: string;
  district: string;
  upazila: string;
  unionVillage: string;
  email?: string;
  farmDetails?: string;
  avatar?: string;
}

export function registerFarmer(data: RegisterFarmerData): User {
  initAuthStorage();
  const users = getUsers();
  const trimmedPhone = data.phone.trim();

  // Check unique phone
  if (users.some(u => u.phone.trim() === trimmedPhone)) {
    throw new Error('এই ফোন নম্বরটি দিয়ে ইতোমধ্যে একটি অ্যাকাউন্ট নিবন্ধিত রয়েছে।');
  }

  const newUser: User = {
    id: `farmer-${Date.now()}`,
    name: data.name.trim(),
    phone: trimmedPhone,
    email: data.email?.trim() || undefined,
    role: 'farmer',
    accountStatus: 'active',
    preferredLanguage: data.preferredLanguage || 'bn',
    createdAt: new Date().toISOString(),
    division: data.division,
    district: data.district,
    upazila: data.upazila,
    unionVillage: data.unionVillage,
    farmDetails: data.farmDetails?.trim() || undefined,
    avatar: data.avatar
  };

  users.push(newUser);
  saveUsers(users);

  const passwords = getPasswords();
  passwords[newUser.id] = data.password;
  savePasswords(passwords);

  setCurrentSessionUser(newUser);
  return newUser;
}

/**
 * Register Expert (Pending Status)
 */
export interface RegisterExpertData {
  name: string;
  phone: string;
  email: string;
  password: string;
  qualifications: string;
  specialization: string;
  currentRoleOrg: string;
  yearsExperience: number;
  cropExpertise: string[];
  credentials: string;
  preferredLanguage?: 'bn' | 'en';
}

export function registerExpert(data: RegisterExpertData): User {
  initAuthStorage();
  const users = getUsers();
  const trimmedPhone = data.phone.trim();
  const trimmedEmail = data.email.trim().toLowerCase();

  // Check uniqueness
  if (users.some(u => u.phone.trim() === trimmedPhone)) {
    throw new Error('এই ফোন নম্বরটি দিয়ে ইতোমধ্যে একটি অ্যাকাউন্ট নিবন্ধিত রয়েছে।');
  }
  if (users.some(u => u.email && u.email.trim().toLowerCase() === trimmedEmail)) {
    throw new Error('এই ইমেইল দিয়ে ইতোমধ্যে একটি অ্যাকাউন্ট নিবন্ধিত রয়েছে।');
  }

  const newExpert: User = {
    id: `expert-${Date.now()}`,
    name: data.name.trim(),
    username: (data as any).username || trimmedEmail.split('@')[0] || data.name.trim().toLowerCase().replace(/\s+/g, '_'),
    phone: trimmedPhone,
    email: trimmedEmail,
    role: 'expert',
    status: 'pending', // IMPORTANT: Pending verification by Admin
    preferredLanguage: data.preferredLanguage || 'bn',
    createdAt: new Date().toISOString(),
    qualifications: (data.qualifications || 'কৃষিবিদ (বিএসসি/এমএসসি)').trim(),
    specialization: data.specialization.trim(),
    currentRoleOrg: data.currentRoleOrg.trim(),
    yearsExperience: data.yearsExperience,
    cropExpertise: data.cropExpertise,
    credentials: data.credentials.trim()
  };

  users.push(newExpert);
  saveUsers(users);

  const passwords = getPasswords();
  passwords[newExpert.id] = data.password;
  savePasswords(passwords);

  setCurrentSessionUser(newExpert);
  return newExpert;
}

/**
 * Update Profile Information
 */
export function updateUserProfile(userId: string, updates: Partial<User>): User {
  const users = getUsers();
  const index = users.findIndex(u => u.id === userId);
  if (index === -1) {
    throw new Error('ব্যবহারকারী পাওয়া যায়নি।');
  }

  // Prevent unauthorized role alteration
  const existing = users[index];
  const updated: User = {
    ...existing,
    ...updates,
    id: existing.id,
    role: existing.role, // role is strictly immutable through profile edit
    createdAt: existing.createdAt
  };

  users[index] = updated;
  saveUsers(users);

  const current = getCurrentSessionUser();
  if (current && current.id === userId) {
    setCurrentSessionUser(updated);
  }

  return updated;
}

/**
 * Admin action: verify or change expert status
 */
export function setExpertVerificationStatus(expertId: string, status: ExpertStatus, reason?: string): User {
  const users = getUsers();
  const index = users.findIndex(u => u.id === expertId);
  if (index === -1) {
    throw new Error('বিশেষজ্ঞ অ্যাকাউন্ট পাওয়া যায়নি।');
  }

  const expert = users[index];
  if (expert.role !== 'expert') {
    throw new Error('নির্বাচিত অ্যাকাউন্টটি বিশেষজ্ঞ নয়।');
  }

  expert.status = status;
  if (status === 'rejected') {
    expert.rejectionReason = reason || 'প্রশাসনিক নীতি বা প্রয়োজনীয় তথ্যের অসঙ্গতির কারণে আবেদনটি প্রত্যাখ্যান করা হয়েছে।';
  } else if (status === 'verified') {
    expert.verifiedAt = new Date().toISOString();
    delete expert.rejectionReason;
  } else if (status === 'pending') {
    delete expert.rejectionReason;
  }

  users[index] = expert;
  saveUsers(users);

  const current = getCurrentSessionUser();
  if (current && current.id === expertId) {
    setCurrentSessionUser(expert);
  }

  // Automatic Audit Logging
  try {
    if (status === 'verified') {
      logAdminActivity({
        title: 'বিশেষজ্ঞ আবেদন অনুমোদন',
        description: `${expert.name}-এর পেশাগত সনদ ও ডিগ্রি যাচাইপূর্বক অনুমোদন প্রদান করা হয়েছে।`,
        category: 'expert',
        level: 'success',
        targetName: expert.name,
        targetId: expert.id
      });
    } else if (status === 'rejected') {
      logAdminActivity({
        title: 'বিশেষজ্ঞ আবেদন প্রত্যাখ্যান',
        description: `${expert.name}-এর আবেদন প্রত্যাখ্যান করা হয়েছে। কারণ: ${expert.rejectionReason}`,
        category: 'expert',
        level: 'warning',
        targetName: expert.name,
        targetId: expert.id
      });
    } else {
      logAdminActivity({
        title: 'বিশেষজ্ঞ স্ট্যাটাস অপেক্ষমাণ করা হয়েছে',
        description: `${expert.name}-এর স্ট্যাটাস পর্যালোচনার জন্য অপেক্ষমাণ তালিকায় রাখা হয়েছে।`,
        category: 'expert',
        level: 'info',
        targetName: expert.name,
        targetId: expert.id
      });
    }
  } catch (err) {
    console.error('Audit log error:', err);
  }

  return expert;
}

/**
 * Admin action: toggle or set farmer account status (active / inactive)
 */
export function setFarmerAccountStatus(farmerId: string, status: 'active' | 'inactive'): User {
  const users = getUsers();
  const index = users.findIndex(u => u.id === farmerId);
  if (index === -1) {
    throw new Error('কৃষক অ্যাকাউন্ট পাওয়া যায়নি।');
  }

  const farmer = users[index];
  if (farmer.role !== 'farmer') {
    throw new Error('নির্বাচিত অ্যাকাউন্টটি কৃষক নয়।');
  }

  farmer.accountStatus = status;
  users[index] = farmer;
  saveUsers(users);

  const current = getCurrentSessionUser();
  if (current && current.id === farmerId) {
    setCurrentSessionUser(farmer);
  }

  // Automatic Audit Logging
  try {
    if (status === 'active') {
      logAdminActivity({
        title: 'কৃষক অ্যাকাউন্ট সক্রিয়করণ',
        description: `কৃষক ${farmer.name}-এর অ্যাকাউন্ট সফলভাবে সক্রিয় করা হয়েছে।`,
        category: 'farmer',
        level: 'success',
        targetName: farmer.name,
        targetId: farmer.id
      });
    } else {
      logAdminActivity({
        title: 'কৃষক অ্যাকাউন্ট নিষ্ক্রিয়করণ',
        description: `কৃষক ${farmer.name}-এর অ্যাকাউন্ট প্রশাসনিক সিদ্ধান্ত অনুযায়ী নিষ্ক্রিয় করা হয়েছে।`,
        category: 'farmer',
        level: 'warning',
        targetName: farmer.name,
        targetId: farmer.id
      });
    }
  } catch (err) {
    console.error('Audit log error:', err);
  }

  return farmer;
}

/**
 * Admin action: toggle or set any user's account status (active / inactive)
 */
export function setUserAccountStatus(userId: string, status: 'active' | 'inactive'): User {
  const users = getUsers();
  const index = users.findIndex(u => u.id === userId);
  if (index === -1) {
    throw new Error('ব্যবহারকারী অ্যাকাউন্ট পাওয়া যায়নি।');
  }

  const targetUser = users[index];
  if (targetUser.role === 'admin' && (targetUser.username === 'Azad' || targetUser.id === 'user-admin-azad')) {
    if (status === 'inactive') {
      throw new Error('প্রধান অ্যাডমিন অ্যাকাউন্ট নিষ্ক্রিয় করা যাবে না।');
    }
  }

  targetUser.accountStatus = status;
  users[index] = targetUser;
  saveUsers(users);

  const current = getCurrentSessionUser();
  if (current && current.id === userId) {
    setCurrentSessionUser(targetUser);
  }

  // Automatic Audit Logging
  try {
    const roleBn = targetUser.role === 'farmer' ? 'কৃষক' : targetUser.role === 'expert' ? 'বিশেষজ্ঞ' : 'অ্যাডমিন';
    logAdminActivity({
      title: `${roleBn} অ্যাকাউন্ট ${status === 'active' ? 'সক্রিয়করণ' : 'নিষ্ক্রিয়করণ'}`,
      description: `${roleBn} "${targetUser.name}"-এর অ্যাকাউন্ট প্রশাসনিকভাবে ${status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'} করা হয়েছে।`,
      category: targetUser.role === 'farmer' ? 'farmer' : targetUser.role === 'expert' ? 'expert' : 'system',
      level: status === 'active' ? 'success' : 'warning',
      targetName: targetUser.name,
      targetId: targetUser.id
    });
  } catch (err) {
    console.error('Audit log error:', err);
  }

  return targetUser;
}

/**
 * Admin action: delete a user by ID (with protection for official admin)
 */
export function deleteUserById(userId: string): void {
  initAuthStorage();
  const data = localStorage.getItem(STORAGE_KEY_USERS);
  const users: User[] = data ? JSON.parse(data) : [...SEED_USERS];
  const index = users.findIndex(u => u.id === userId);
  if (index === -1) {
    throw new Error('ব্যবহারকারী অ্যাকাউন্ট পাওয়া যায়নি।');
  }

  const targetUser = users[index];
  if (targetUser.role === 'admin' && (targetUser.username === 'Azad' || targetUser.id === 'user-admin-azad')) {
    throw new Error('প্রধান সিস্টেম অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা যাবে না।');
  }

  const roleBn = targetUser.role === 'farmer' ? 'কৃষক' : targetUser.role === 'expert' ? 'বিশেষজ্ঞ' : 'অ্যাডমিন';
  const deletedName = targetUser.name;
  const deletedCategory = targetUser.role === 'farmer' ? 'farmer' : targetUser.role === 'expert' ? 'expert' : 'system';

  // Soft Delete / Archive: preserve records
  targetUser.accountStatus = 'deleted';
  targetUser.updatedAt = new Date().toISOString();
  saveUsers(users);

  // If deleted user was current user session, clear session
  const current = getCurrentSessionUser();
  if (current && current.id === userId) {
    setCurrentSessionUser(null);
  }

  // Automatic Audit Logging
  try {
    logAdminActivity({
      title: `${roleBn} অ্যাকাউন্ট অপসারণ (সফট ডিলিট)`,
      description: `অ্যাডমিন কনসোল থেকে ${roleBn} "${deletedName}"-এর অ্যাকাউন্ট অপসারণ করা হয়েছে।`,
      category: deletedCategory as any,
      level: 'warning',
      targetName: deletedName,
      targetId: userId
    });
  } catch (err) {
    console.error('Audit log error:', err);
  }
}

/**
 * Returns all archived / soft-deleted users
 */
export function getArchivedUsers(): User[] {
  initAuthStorage();
  try {
    const data = localStorage.getItem(STORAGE_KEY_USERS);
    if (!data) return [];
    const users: User[] = JSON.parse(data);
    return users.filter(u => u.accountStatus === 'deleted' || (u as any).accountStatus === 'archived');
  } catch {
    return [];
  }
}

/**
 * Admin action: Permanently Delete user from storage
 */
export function permanentlyDeleteUserById(userId: string): void {
  initAuthStorage();
  const raw = localStorage.getItem(STORAGE_KEY_USERS);
  if (!raw) return;

  try {
    const users: User[] = JSON.parse(raw);
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser) return;

    if (targetUser.role === 'admin' || targetUser.username?.toLowerCase() === 'azad' || targetUser.id === 'user-admin-azad') {
      throw new Error('প্রধান সুপার অ্যাডমিন অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা যাবে না।');
    }

    const updated = users.filter(u => u.id !== userId);
    saveUsers(updated);

    // Remove password
    const pwdRaw = localStorage.getItem(STORAGE_KEY_PASSWORDS);
    if (pwdRaw) {
      const pwds = JSON.parse(pwdRaw);
      delete pwds[userId];
      localStorage.setItem(STORAGE_KEY_PASSWORDS, JSON.stringify(pwds));
    }

    // Clear session if current
    const current = getCurrentSessionUser();
    if (current && current.id === userId) {
      setCurrentSessionUser(null);
    }

    // Audit log
    try {
      logAdminActivity({
        title: 'ব্যবহারকারী অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা হয়েছে',
        description: `সুপার অ্যাডমিন কর্তৃক "${targetUser.name}" (${targetUser.role}) অ্যাকাউন্টটি ডাটাবেস ও স্টোরেজ থেকে স্থায়ীভাবে মুছে ফেলা হয়েছে।`,
        category: (targetUser.role === 'farmer' ? 'farmer' : targetUser.role === 'expert' ? 'expert' : 'system') as any,
        level: 'warning',
        targetName: targetUser.name,
        targetId: userId
      });
    } catch { }
  } catch (err: any) {
    console.error('Permanent delete storage error:', err);
    throw err;
  }
}

/**
 * Admin action: update expert profile and specialization
 */
export function updateExpertDetails(
  expertId: string,
  updates: {
    specialization?: string;
    qualifications?: string;
    currentRoleOrg?: string;
    yearsExperience?: number;
    cropExpertise?: string[];
    accountStatus?: 'active' | 'inactive';
  }
): User {
  const users = getUsers();
  const index = users.findIndex(u => u.id === expertId);
  if (index === -1) {
    throw new Error('বিশেষজ্ঞ অ্যাকাউন্ট পাওয়া যায়নি।');
  }

  const expert = users[index];
  if (expert.role !== 'expert') {
    throw new Error('নির্বাচিত অ্যাকাউন্টটি বিশেষজ্ঞ নয়।');
  }

  if (updates.specialization !== undefined) expert.specialization = updates.specialization.trim();
  if (updates.qualifications !== undefined) expert.qualifications = updates.qualifications.trim();
  if (updates.currentRoleOrg !== undefined) expert.currentRoleOrg = updates.currentRoleOrg.trim();
  if (updates.yearsExperience !== undefined) expert.yearsExperience = updates.yearsExperience;
  if (updates.cropExpertise !== undefined) expert.cropExpertise = updates.cropExpertise;
  if (updates.accountStatus !== undefined) expert.accountStatus = updates.accountStatus;

  users[index] = expert;
  saveUsers(users);

  logAdminActivity({
    title: 'বিশেষজ্ঞের তথ্য ও বিশেষত্ব আপডেট',
    description: `বিশেষজ্ঞ ${expert.name}-এর বিশেষত্ব ও কর্মক্ষেত্র সংক্রান্ত তথ্য আপডেট করা হয়েছে।`,
    category: 'expert',
    level: 'info',
    targetName: expert.name,
    targetId: expert.id
  });

  return expert;
}

/**
 * Live API integration helpers
 */
export async function fetchFarmersFromApi(params?: { search?: string }): Promise<User[]> {
  try {
    const list = await usersApi.getFarmers(params);
    if (Array.isArray(list) && list.length > 0) {
      const allUsers = getUsers();
      const nonFarmers = allUsers.filter(u => u.role !== 'farmer');
      saveUsers([...nonFarmers, ...list]);
      return list;
    }
  } catch (err) {
    console.warn('Backend farmers fetch notice:', err);
  }
  return getUsers().filter(u => u.role === 'farmer');
}

export async function fetchExpertsFromApi(params?: { status?: string; search?: string }): Promise<User[]> {
  try {
    const list = await usersApi.getExperts(params);
    if (Array.isArray(list) && list.length > 0) {
      const allUsers = getUsers();
      const nonExperts = allUsers.filter(u => u.role !== 'expert');
      saveUsers([...nonExperts, ...list]);
      return list;
    }
  } catch (err) {
    console.warn('Backend experts fetch notice:', err);
  }
  return getUsers().filter(u => u.role === 'expert');
}
