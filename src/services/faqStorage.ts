import { AdminFaq, FaqCategory, FaqStatus } from '../types/faq';
import { logAdminActivity } from './auditStorage';
import { faqsApi } from './api';

export const STORAGE_KEY_FAQS = 'agrohelper_admin_faqs';
export const STORAGE_KEY_FAQ_CATEGORIES = 'agrohelper_faq_categories';

export const SEED_FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: 'faq-cat-account',
    nameBn: 'অ্যাকাউন্ট ও লগইন',
    nameEn: 'Account & Login',
    descriptionBn: 'কৃষক ও বিশেষজ্ঞ নিবন্ধন, পাসওয়ার্ড ও প্রোফাইল ব্যবস্থাপনা।',
    status: 'active',
    displayOrder: 1,
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'faq-cat-problems',
    nameBn: 'কৃষি সমস্যা',
    nameEn: 'Crop Problems',
    descriptionBn: 'ফসলের রোগের ছবি আপলোড, লক্ষণ বর্ণনা ও সমাধান ট্র্যাকিং।',
    status: 'active',
    displayOrder: 2,
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'faq-cat-advisory',
    nameBn: 'বিশেষজ্ঞ পরামর্শ',
    nameEn: 'Expert Advisory',
    descriptionBn: 'কৃষি বিজ্ঞানীদের সাথে সরাসরি যোগাযোগ ও প্রেসক্রিপশন।',
    status: 'active',
    displayOrder: 3,
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'faq-cat-cultivation',
    nameBn: 'ফসল ও চাষাবাদ',
    nameEn: 'Crops & Cultivation',
    descriptionBn: 'মৌসুমি চাষাবাদ নির্দেশিকা, সারের মাত্রা ও সেচ কৌশল।',
    status: 'active',
    displayOrder: 4,
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'faq-cat-notifications',
    nameBn: 'নোটিফিকেশন',
    nameEn: 'Notifications & Alerts',
    descriptionBn: 'আবহাওয়া সতর্কতা, মহামারী রোগ অ্যালার্ট ও এসএমএস নোটিশ।',
    status: 'active',
    displayOrder: 5,
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'faq-cat-other',
    nameBn: 'অন্যান্য',
    nameEn: 'Others',
    descriptionBn: 'প্ল্যাটফর্মের নিয়মাবলী, গোপনীয়তা নীতি ও অন্যান্য সাধারণ তথ্য।',
    status: 'active',
    displayOrder: 6,
    createdAt: '2026-10-01T08:00:00Z'
  }
];

export const SEED_FAQS: AdminFaq[] = [
  {
    id: 'faq-101',
    question: 'এগ্রোহেল্পারে কৃষক হিসেবে কীভাবে বিনামূল্যে নিবন্ধন করব?',
    answer: 'হোমপেজের "নিবন্ধন" বাটনে ক্লিক করে "কৃষক" বিকল্পটি বেছে নিন। আপনার মোবাইল নম্বর, নাম এবং এলাকার তথ্য প্রদান করে কয়েক সেকেন্ডেই বিনামূল্যে অ্যাকাউন্ট তৈরি করতে পারবেন।',
    categoryId: 'faq-cat-account',
    categoryName: 'অ্যাকাউন্ট ও লগইন',
    status: 'published',
    displayOrder: 1,
    views: 3420,
    helpfulCount: 420,
    createdAt: '2026-10-15T09:00:00Z',
    updatedAt: '2026-11-05T12:00:00Z'
  },
  {
    id: 'faq-102',
    question: 'ফসলের রোগের ছবি কীভাবে পাঠাব এবং দ্রুত সমাধান পাব?',
    answer: 'কৃষক ড্যাশবোর্ডে লগইন করে "আমার ফসলের সমস্যা" সেকশনে যান। সেখানে আক্রান্ত পাতা বা কাণ্ডের পরিষ্কার ছবি আপলোড করে লক্ষণ ও ফসলের বয়স লিখে সাবমিট করুন। যাচাইকৃত কৃষি বিশেষজ্ঞরা পর্যালোচনা করে সমাধান প্রদান করবেন।',
    categoryId: 'faq-cat-problems',
    categoryName: 'কৃষি সমস্যা',
    status: 'published',
    displayOrder: 2,
    views: 2950,
    helpfulCount: 380,
    createdAt: '2026-10-18T11:30:00Z',
    updatedAt: '2026-11-06T15:20:00Z'
  },
  {
    id: 'faq-103',
    question: 'বিশেষজ্ঞের পরামর্শ পেতে কত সময় লাগতে পারে?',
    answer: 'সাধারণত সমস্যা সাবমিট করার ২ থেকে ৪ ঘণ্টার মধ্যে দায়িত্বরত কৃষি বিশেষজ্ঞ প্রাথমিক পর্যবেক্ষণ ও করণীয় প্রেসক্রিপশন প্রদান করেন। জরুরি সতর্কতার ক্ষেত্রে তাৎক্ষণিক পুশ নোটিফিকেশন দেওয়া হয়।',
    categoryId: 'faq-cat-advisory',
    categoryName: 'বিশেষজ্ঞ পরামর্শ',
    status: 'published',
    displayOrder: 3,
    views: 2120,
    helpfulCount: 290,
    createdAt: '2026-10-20T14:10:00Z',
    updatedAt: '2026-11-07T10:00:00Z'
  },
  {
    id: 'faq-104',
    question: 'কীভাবে আবহাওয়ার জরুরি স্প্রে সতর্কতা নোটিফিকেশন পাব?',
    answer: 'আপনার অ্যাকাউন্টে জেলার লোকেশন যুক্ত থাকলে স্বয়ংক্রিয়ভাবে কুয়াশা, বৃষ্টি ও ঝড়ের আগাম সংকেত নোটিফিকেশন বারে চলে আসবে। নোটিফিকেশন পেজে গিয়ে যেকোনো সময় পূর্বের সতর্কতাগুলো দেখতে পারেন।',
    categoryId: 'faq-cat-notifications',
    categoryName: 'নোটিফিকেশন',
    status: 'published',
    displayOrder: 4,
    views: 1840,
    helpfulCount: 210,
    createdAt: '2026-10-22T08:45:00Z',
    updatedAt: '2026-11-08T16:00:00Z'
  },
  {
    id: 'faq-105',
    question: 'বোরো ধানের চারা রোপণের সঠিক বয়স ও প্রাথমিক পরিচর্যা কী?',
    answer: 'বোরো ধানের ক্ষেত্রে ৩৫-৪০ দিন বয়সের সুস্থ ও সতেজ চারা রোপণ করা উত্তম। চারা রোপণের পূর্বে গোছা থেকে গোছার দূরত্ব ১৫ সেমি এবং সারি থেকে সারির দূরত্ব ২০ সেমি বজায় রাখুন। জমি তৈরির শেষ চাষে সুষম মাত্রায় টিএসপি, পটাশ ও জিপসাম সার দিন।',
    categoryId: 'faq-cat-cultivation',
    categoryName: 'ফসল ও চাষাবাদ',
    status: 'published',
    displayOrder: 5,
    views: 2650,
    helpfulCount: 310,
    createdAt: '2026-10-25T13:00:00Z',
    updatedAt: '2026-11-09T14:15:00Z'
  },
  {
    id: 'faq-106',
    question: 'কৃষি বিশেষজ্ঞ হিসেবে যাচাইকরণ পেতে কী কী কাগজপত্র প্রয়োজন?',
    answer: 'কৃষি বিজ্ঞানে স্নাতক (B.Sc in Agriculture) বা স্নাতকোত্তর ডিগ্রি সনদ, বর্তমান কর্মস্থলের প্রমাণপত্র এবং পরিচয়পত্রের স্ক্যান কপি আপলোড করতে হবে। অ্যাডমিন প্যানেল সনদের সত্যতা যাচাই করে ভেরিফাইড ব্যাজ অনুমোদন করে।',
    categoryId: 'faq-cat-account',
    categoryName: 'অ্যাকাউন্ট ও লগইন',
    status: 'published',
    displayOrder: 6,
    views: 1420,
    helpfulCount: 175,
    createdAt: '2026-10-28T16:30:00Z',
    updatedAt: '2026-11-10T11:30:00Z'
  },
  {
    id: 'faq-107',
    question: 'মাটি পরীক্ষার রিপোর্ট অনুযায়ী সার প্রয়োগের হিসাব কীভাবে করব?',
    answer: 'মাটির পিএইচ ও পুষ্টি উপাদানের অভাব অনুযায়ী সারের মাত্রা নির্ধারণ করা হয়। আপনার নিকটস্থ উপজেলা কৃষি অফিস বা এগ্রোহেল্পারের মাটি বিশেষজ্ঞের সাথে পরামর্শ করে সুষম সার চার্ট সংগ্রহ করুন।',
    categoryId: 'faq-cat-cultivation',
    categoryName: 'ফসল ও চাষাবাদ',
    status: 'draft',
    displayOrder: 7,
    views: 310,
    helpfulCount: 45,
    createdAt: '2026-11-02T10:15:00Z',
    updatedAt: '2026-11-02T10:15:00Z'
  }
];

// --- Category Storage Operations ---

export function getFaqCategories(): FaqCategory[] {
  try {
    if (typeof localStorage === 'undefined') {
      return SEED_FAQ_CATEGORIES;
    }
    const raw = localStorage.getItem(STORAGE_KEY_FAQ_CATEGORIES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_FAQ_CATEGORIES, JSON.stringify(SEED_FAQ_CATEGORIES));
      return SEED_FAQ_CATEGORIES;
    }
    return JSON.parse(raw) as FaqCategory[];
  } catch (err) {
    console.error('Failed to load FAQ categories:', err);
    return SEED_FAQ_CATEGORIES;
  }
}

export function saveFaqCategories(categories: FaqCategory[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_FAQ_CATEGORIES, JSON.stringify(categories));
    }
  } catch (err) {
    console.error('Failed to save FAQ categories:', err);
  }
}

export function addFaqCategory(data: Omit<FaqCategory, 'id' | 'createdAt'>): FaqCategory {
  const categories = getFaqCategories();
  const newCat: FaqCategory = {
    ...data,
    id: `faq-cat-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString()
  };

  const updated = [...categories, newCat];
  saveFaqCategories(updated);

  logAdminActivity({
    title: 'নতুন FAQ ক্যাটাগরি তৈরি',
    description: `"${newCat.nameBn}" (${newCat.nameEn}) ক্যাটাগরি যুক্ত করা হয়েছে।`,
    category: 'faq',
    level: 'success',
    targetName: newCat.nameBn,
    targetId: newCat.id
  });

  return newCat;
}

export function updateFaqCategory(id: string, updates: Partial<Omit<FaqCategory, 'id' | 'createdAt'>>): FaqCategory {
  const categories = getFaqCategories();
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) throw new Error('ক্যাটাগরি পাওয়া যায়নি।');

  const updated = { ...categories[index], ...updates };
  categories[index] = updated;
  saveFaqCategories(categories);

  logAdminActivity({
    title: 'FAQ ক্যাটাগরি আপডেট',
    description: `"${updated.nameBn}" ক্যাটাগরির তথ্য সংশোধন করা হয়েছে।`,
    category: 'faq',
    level: 'info',
    targetName: updated.nameBn,
    targetId: updated.id
  });

  return updated;
}

export function toggleFaqCategoryStatus(id: string): FaqCategory {
  const categories = getFaqCategories();
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) throw new Error('ক্যাটাগরি পাওয়া যায়নি।');

  const cat = categories[index];
  cat.status = cat.status === 'active' ? 'inactive' : 'active';
  categories[index] = cat;
  saveFaqCategories(categories);

  logAdminActivity({
    title: `FAQ ক্যাটাগরি স্ট্যাটাস পরিবর্তন: ${cat.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'}`,
    description: `"${cat.nameBn}" ক্যাটাগরি ${cat.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'} করা হয়েছে।`,
    category: 'faq',
    level: 'info',
    targetName: cat.nameBn,
    targetId: cat.id
  });

  return cat;
}

export function deleteFaqCategory(id: string): void {
  const categories = getFaqCategories();
  const target = categories.find(c => c.id === id);
  if (!target) throw new Error('ক্যাটাগরি পাওয়া যায়নি।');

  // Check if any FAQ is in this category
  const faqs = getFaqs();
  const assigned = faqs.find(f => f.categoryId === id);
  if (assigned) {
    throw new Error(`এই ক্যাটাগরিতে "${assigned.question.slice(0, 30)}..." সহ FAQ প্রশ্ন যুক্ত থাকায় এটি মুছে ফেলা যাবে না।`);
  }

  const updated = categories.filter(c => c.id !== id);
  saveFaqCategories(updated);

  logAdminActivity({
    title: 'FAQ ক্যাটাগরি অপসারিত',
    description: `"${target.nameBn}" ক্যাটাগরি মুছে ফেলা হয়েছে।`,
    category: 'faq',
    level: 'warning',
    targetName: target.nameBn,
    targetId: target.id
  });
}

// --- FAQs Storage Operations ---

export function getFaqs(): AdminFaq[] {
  try {
    if (typeof localStorage === 'undefined') {
      return SEED_FAQS;
    }
    const raw = localStorage.getItem(STORAGE_KEY_FAQS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_FAQS, JSON.stringify(SEED_FAQS));
      return SEED_FAQS;
    }
    return JSON.parse(raw) as AdminFaq[];
  } catch (err) {
    console.error('Failed to load FAQs:', err);
    return SEED_FAQS;
  }
}

export function saveFaqs(faqs: AdminFaq[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_FAQS, JSON.stringify(faqs));
    }
  } catch (err) {
    console.error('Failed to save FAQs:', err);
  }
}

export function getFaqById(id: string): AdminFaq | undefined {
  const faqs = getFaqs();
  return faqs.find(f => f.id === id);
}

export function addFaq(data: Omit<AdminFaq, 'id' | 'views' | 'helpfulCount' | 'createdAt' | 'updatedAt'>): AdminFaq {
  const faqs = getFaqs();
  const now = new Date().toISOString();
  const newFaq: AdminFaq = {
    ...data,
    id: `faq-${Date.now().toString(36)}`,
    views: 0,
    helpfulCount: 0,
    createdAt: now,
    updatedAt: now
  };

  const updated = [...faqs, newFaq];
  saveFaqs(updated);

  logAdminActivity({
    title: 'নতুন সাধারণ জিজ্ঞাসা (FAQ) তৈরি',
    description: `"${newFaq.question}" প্রশ্নটি FAQ তালিকায় যুক্ত করা হয়েছে।`,
    category: 'faq',
    level: 'success',
    targetName: newFaq.question,
    targetId: newFaq.id
  });

  return newFaq;
}

export function updateFaq(id: string, updates: Partial<Omit<AdminFaq, 'id' | 'views' | 'helpfulCount' | 'createdAt'>>): AdminFaq {
  const faqs = getFaqs();
  const index = faqs.findIndex(f => f.id === id);
  if (index === -1) throw new Error('FAQ পাওয়া যায়নি।');

  const updatedFaq: AdminFaq = {
    ...faqs[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };

  faqs[index] = updatedFaq;
  saveFaqs(faqs);

  logAdminActivity({
    title: 'FAQ প্রশ্ন ও উত্তর সম্পাদনা',
    description: `"${updatedFaq.question}" FAQ আপডেট করা হয়েছে।`,
    category: 'faq',
    level: 'info',
    targetName: updatedFaq.question,
    targetId: updatedFaq.id
  });

  return updatedFaq;
}

export function updateFaqStatus(id: string, newStatus: FaqStatus): AdminFaq {
  const faqs = getFaqs();
  const index = faqs.findIndex(f => f.id === id);
  if (index === -1) throw new Error('FAQ পাওয়া যায়নি।');

  const faq = faqs[index];
  faq.status = newStatus;
  faq.updatedAt = new Date().toISOString();
  faqs[index] = faq;
  saveFaqs(faqs);

  logAdminActivity({
    title: `FAQ স্ট্যাটাস পরিবর্তন: ${newStatus === 'published' ? 'প্রকাশিত' : 'খসড়া'}`,
    description: `"${faq.question}" FAQ-টি ${newStatus === 'published' ? 'প্রকাশিত' : 'খসড়া'} করা হয়েছে।`,
    category: 'faq',
    level: newStatus === 'published' ? 'success' : 'info',
    targetName: faq.question,
    targetId: faq.id
  });

  return faq;
}

export function deleteFaq(id: string): void {
  const faqs = getFaqs();
  const target = faqs.find(f => f.id === id);
  if (!target) throw new Error('FAQ পাওয়া যায়নি।');

  const updated = faqs.filter(f => f.id !== id);
  saveFaqs(updated);

  logAdminActivity({
    title: 'FAQ অপসারিত',
    description: `"${target.question}" প্রশ্নটি FAQ তালিকা থেকে মুছে ফেলা হয়েছে।`,
    category: 'faq',
    level: 'warning',
    targetName: target.question,
    targetId: target.id
  });
}

/**
 * Live API integration helpers
 */
export async function fetchFaqsFromApi(filter?: any): Promise<AdminFaq[]> {
  try {
    const list = await faqsApi.getFaqs(filter);
    if (Array.isArray(list) && list.length > 0) {
      saveFaqs(list);
      return list;
    }
  } catch (err) {
    console.warn('Backend FAQs fetch notice:', err);
  }
  return getFaqs();
}

export async function fetchFaqCategoriesFromApi(): Promise<FaqCategory[]> {
  try {
    const list = await faqsApi.getCategories();
    if (Array.isArray(list) && list.length > 0) {
      saveFaqCategories(list);
      return list;
    }
  } catch (err) {
    console.warn('Backend FAQ categories fetch notice:', err);
  }
  return getFaqCategories();
}

