import { AdminContent, ContentCategory, ContentStatus } from '../types/content';
import { logAdminActivity } from './auditStorage';
import { contentApi } from './api';

export const STORAGE_KEY_CONTENT = 'agrohelper_admin_content';

export const CONTENT_CATEGORY_LABELS_BN: Record<ContentCategory, string> = {
  'advisory': 'কৃষি পরামর্শ',
  'farming-guide': 'চাষাবাদ গাইড',
  'pest-disease': 'রোগ ও বালাই প্রতিরোধ',
  'fertilizer-soil': 'সার ও মাটি বিষয়ক তথ্য',
  'weather': 'আবহাওয়া পরামর্শ',
  'seasonal-tips': 'মৌসুমি কৃষি টিপস'
};

export const CONTENT_STATUS_LABELS_BN: Record<ContentStatus, string> = {
  'draft': 'খসড়া',
  'pending': 'পর্যালোচনায়',
  'published': 'প্রকাশিত'
};

export const SEED_CONTENTS: AdminContent[] = [
  {
    id: 'cnt-101',
    title: 'বোরো ধানের চারা রোপণ ও প্রাথমিক সার প্রয়োগের পূর্ণাঙ্গ নির্দেশিকা',
    category: 'farming-guide',
    shortDesc: 'বোরো মৌসুমে সুস্থ ও সবল চারা রোপণ এবং ইউরিয়া, ডিএপি ও এমওপি সারের সুষম উপরিপ্রয়োগ সংক্রান্ত বিজ্ঞানসম্মত কৌশল।',
    fullContent: `বোরো মৌসুমে উচ্চফলন পেতে হলে ৩৫-৪০ দিন বয়সের সুস্থ-সবল চারা রোপণ করতে হবে। চারা রোপণের সময় সারি থেকে সারির দূরত্ব ২০ সেমি এবং গোছা থেকে গোছার দূরত্ব ১৫ সেমি বজায় রাখা উত্তম। 

জমি তৈরির শেষ চাষের সময় একর প্রতি ইউরিয়া সার ছাড়া অন্যান্য সব সার (টিএসপি/ডিএপি, এমওপি, জিপসাম ও জিংক সালফেট) মাটির সাথে ভালোভাবে মিশিয়ে দিতে হবে। ইউরিয়া সার সমান তিন কিস্তিতে ভাগ করে প্রয়োগ করতে হবে:
১. প্রথম কিস্তি: চারা রোপণের ১৫-২০ দিন পর (কুশি গজানোর শুরুতে)।
২. দ্বিতীয় কিস্তি: চারা রোপণের ৩৫-৪০ দিন পর (সর্বোচ্চ কুশি পর্যায়ে)।
৩. তৃতীয় কিস্তি: থোড় আসার ৫-৭ দিন আগে (কাইচ থোড় আসার প্রাক্কালে)।

জমিতে ছিপছিপে পানি বজায় রেখে ইউরিয়া সার প্রয়োগ করলে অপচয় কমে এবং কার্যকারিতা বৃদ্ধি পায়।`,
    coverImage: 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=800&q=80',
    relatedCropId: 'crop-rice',
    relatedCropName: 'ধান',
    tags: ['বোরো ধান', 'সার প্রয়োগ', 'চাষাবাদ গাইড', 'কৃষি বিজ্ঞান'],
    authorName: 'ড. তানভীর আহমেদ',
    authorRole: 'জ্যেষ্ঠ কৃষি বিজ্ঞানী (ধান গবেষণা)',
    status: 'published',
    views: 3120,
    publishedAt: '2026-11-05T09:00:00Z',
    createdAt: '2026-11-04T14:30:00Z',
    updatedAt: '2026-11-05T09:00:00Z'
  },
  {
    id: 'cnt-102',
    title: 'কুয়াশাচ্ছন্ন আবহাওয়ায় আলুর নাবি ও আগাম ধসা রোগ প্রতিরোধে জরুরি করণীয়',
    category: 'pest-disease',
    shortDesc: 'শীতকালে ঘন কুয়াশা ও স্যাঁতসেঁতে আবহাওয়ায় আলুর লেট ব্লাইট মহামারী আকারে ছড়িয়ে পড়া রোধে অনুমোদিত ছত্রাকনাশক ও পরিচর্যা।',
    fullContent: `আবহাওয়ায় যখন একটানা মেঘাচ্ছন্ন বা ঘন কুয়াশা থাকে এবং তাপমাত্রা কমে যায়, তখন আলুর নাবি ধসা (Late Blight) রোগের বিস্তার ঘটে। 

লক্ষণসমূহ:
- পাতার কিনারা বা ডগায় প্রথমে জলছাপের মতো দাগ পড়ে।
- ভেজা আবহাওয়ায় দাগ দ্রুত বাদামি থেকে কালো বর্ণ ধারণ করে এবং পাতার নিচের পিঠে সাদা ছত্রাকের জাল দেখা যায়।

প্রতিরোধ ও প্রতিকার:
১. আগাম সতর্কতা হিসেবে রোগ দেখা দেওয়ার পূর্বেই ম্যানকোজেব জাতীয় ছত্রাকনাশক (যেমন: ডাইথেন এম-৪৫) প্রতি লিটার পানিতে ২ গ্রাম হারে স্প্রে করতে হবে।
২. রোগ দেখা দিলে দ্রুত অ্যাক্রোব্যাট এমজেড অথবা সিকিউর ২ গ্রাম/লিটার অথবা রিডোমিল গোল্ড ২ গ্রাম/লিটার হারে ৫-৭ দিন পর পর স্প্রে করতে হবে।
৩. কুয়াশা ভেজা অবস্থায় জমিতে কোনো রাসায়নিক স্প্রে করা উচিত নয়; পাতা কিছুটা শুকানোর পর দুপুরের রোদে স্প্রে করতে হবে।`,
    coverImage: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80',
    relatedCropId: 'crop-potato',
    relatedCropName: 'আলু',
    tags: ['আলু', 'নাবি ধসা', 'ছত্রাকনাশক', 'শীতকালীন রোগ'],
    authorName: 'কৃষিবিদ মোঃ নাজমুল হাসান',
    authorRole: 'উদ্ভিদ রোগতত্ত্ববিদ',
    status: 'published',
    views: 2840,
    publishedAt: '2026-11-08T10:15:00Z',
    createdAt: '2026-11-07T11:00:00Z',
    updatedAt: '2026-11-08T10:15:00Z'
  },
  {
    id: 'cnt-103',
    title: 'টমেটো গাছে অতিরিক্ত ফুল ও গুটি ঝরে পড়া রোধে সুষম পুষ্টি ও হরমোন ব্যবস্থাপনা',
    category: 'advisory',
    shortDesc: 'হাইব্রিড টমেটোতে পরাগায়ন ব্যর্থতা ও ফুল ঝরা রোধে বোরণ ও পিজিআর (PGR) প্রয়োগ মাত্রা সংক্রান্ত বাস্তব অভিজ্ঞতাভিত্তিক পরামর্শ।',
    fullContent: `টমেটো গাছের ফুল ঝরে যাওয়ার অন্যতম প্রধান কারণ হলো রাতে অতি নিম্ন তাপমাত্রা (১৫ ডিগ্রি সেলসিয়াসের নিচে) অথবা দিনে অতিরিক্ত শুষ্কতা এবং বোরণ বা দস্তার ঘাটতি।

করণীয় পদক্ষেপ:
১. ফুল আসার শুরুতে প্রতি লিটার পানিতে ১ গ্রাম সলোবর বোরণ ও ০.৫ গ্রাম চিলেটেড জিংক স্প্রে করুন। এতে পরাগধানী শক্তিশালী হয় এবং ফল ধারন বাড়ে।
২. মাটির আর্দ্রতা নিয়ন্ত্রণে রাখুন; গাছে ফুল ফোটার সময় অতিরিক্ত পানি বা খরা দুটোই সমান ক্ষতিকর।
৩. গুটি বাঁধার পর প্ল্যানোফিক্স অথবা ফ্লোরা প্রতি লিটার পানিতে ০.৫ মিলি হারে স্প্রে করলে ফল বড় ও চকচকে হয়।`,
    coverImage: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
    relatedCropId: 'crop-tomato',
    relatedCropName: 'টমেটো',
    tags: ['টমেটো', 'ফুল ঝরা রোধ', 'বোরণ সার', 'কৃষি পরামর্শ'],
    authorName: 'ড. তানভীর আহমেদ',
    authorRole: 'উদ্যানতত্ত্ব বিশেষজ্ঞ',
    status: 'published',
    views: 1950,
    publishedAt: '2026-11-09T14:00:00Z',
    createdAt: '2026-11-08T16:20:00Z',
    updatedAt: '2026-11-09T14:00:00Z'
  },
  {
    id: 'cnt-104',
    title: 'শীতকালে হলুদ সরিষা ক্ষেতে জাবপোকা (Aphids) দমনে পরিবেশবান্ধব দমন পদ্ধতি',
    category: 'seasonal-tips',
    shortDesc: 'মৌমাছির ক্ষতি না করে সরিষার ফুল আসার সময় জাবপোকা আক্রমণের হাত থেকে ফসল রক্ষার প্রাকৃতিক ও জৈব বালাইনাশক টিপস।',
    fullContent: `সরিষা ক্ষেতে যখন হলুদ ফুল ফোটে, তখন প্রচুর মৌমাছি মধু সংগ্রহ করে যা পরাগায়নে অপরিহার্য ভূমিকা রাখে। এ সময় তীব্র বিষাক্ত কীটনাশক স্প্রে করলে মৌমাছি মারা যায় এবং ফলন ৫০% পর্যন্ত কমে যায়।

পরিবেশবান্ধব দমন কৌশল:
১. প্রাথমিক পর্যায়ে সাবান পানি বা ডিটারজেন্ট পাউডার (প্রতি লিটার পানিতে ৫ গ্রাম) স্প্রে করুন। এটি জাবপোকার কোমল চামড়া গলিয়ে ধ্বংস করে।
২. নিম তেলের নির্যাস (৫ মিলি নিম তেল + ২ মিলি লিকুইড সাবান প্রতি লিটার পানিতে) কার্যকর ফল দেয়।
৩. আক্রমণ অতিরিক্ত হলে বিকেল বেলা যখন মৌমাছি চরে না, তখন ইমিডাক্লোপ্রিড জাতীয় কীটনাশক (যেমন: টিডো বা গেইন) প্রতি লিটার পানিতে ০.৫ মিলি হারে কেবল আক্রান্ত গাছে স্প্রে করতে হবে।`,
    coverImage: 'https://images.unsplash.com/photo-1508746829417-e6f548d8d6ed?auto=format&fit=crop&w=800&q=80',
    relatedCropId: 'crop-mustard',
    relatedCropName: 'সরিষা',
    tags: ['সরিষা', 'জাবপোকা', 'মৌমাছি সুরক্ষা', 'জৈব বালাইনাশক'],
    authorName: 'কৃষিবিদ মোঃ নাজমুল হাসান',
    authorRole: 'আইপিএম বিশেষজ্ঞ',
    status: 'published',
    views: 1470,
    publishedAt: '2026-11-10T08:30:00Z',
    createdAt: '2026-11-09T12:00:00Z',
    updatedAt: '2026-11-10T08:30:00Z'
  },
  {
    id: 'cnt-105',
    title: 'অম্লীয় ও ক্ষারীয় মাটির গুণাগুণ পরীক্ষা এবং জৈব সারের সুষম ব্যবহার বিধি',
    category: 'fertilizer-soil',
    shortDesc: 'মাটির পিএইচ (pH) মাত্রার তারতম্য নির্ণয় এবং মাটির উর্বরতা বাড়াতে কম্পোস্ট ও ট্রাইকো-কম্পোস্ট তৈরির আধুনিক নির্দেশিকা।',
    fullContent: `মাটির স্বাস্থ্য ভালো না থাকলে দামি রাসায়নিক সার ব্যবহার করেও কাঙ্ক্ষিত ফলন পাওয়া সম্ভব নয়। 

মাটির পিএইচ মান ৬.০ থেকে ৭.২ এর মধ্যে থাকলে গাছ সর্বাধিক পুষ্টি উপাদান গ্রহণ করতে পারে। মাটি অতি অম্লীয় (pH < 5.5) হলে ডলোচুন বা কৃষি চুন প্রতি শতকে ১-২ কেজি প্রয়োগ করতে হবে। বিপরীতে ক্ষারীয় মাটিতে জিপসাম সার ও পর্যাপ্ত জৈব সার দিতে হয়। ট্রাইকো-কম্পোস্ট ব্যবহারের মাধ্যমে মাটিতে উপকারি অণুজীবের সংখ্যা বৃদ্ধি পায় যা ক্ষতিকর ছত্রাক ও মাটির জীবাণু দমন করে।`,
    coverImage: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80',
    tags: ['মাটি পরীক্ষা', 'কম্পোস্ট', 'পিএইচ মান', 'উর্বরতা'],
    authorName: 'মোছাঃ সুরাইয়া পারভীন',
    authorRole: 'মৃত্তিকা বিজ্ঞানী',
    status: 'pending',
    views: 520,
    createdAt: '2026-11-10T15:40:00Z',
    updatedAt: '2026-11-11T09:00:00Z'
  },
  {
    id: 'cnt-106',
    title: 'আকস্মিক শৈত্যপ্রবাহ ও রবি ফসলের সুরক্ষায় জরুরি কৃষি আবহাওয়া সতর্কতা',
    category: 'weather',
    shortDesc: 'উত্তরাঞ্চলের জেলাগুলোতে মৃদু থেকে মাঝারি শৈত্যপ্রবাহের সময় বোরো বীজতলা ও শাকসবজির সুরক্ষায় জরুরি টিপস।',
    fullContent: `আবহাওয়া অধিদপ্তরের পূর্বাভাস অনুযায়ী চলতি সপ্তাহে রংপুর ও রাজশাহী বিভাগের বেশ কয়েকটি জেলায় তীব্র শৈত্যপ্রবাহ প্রবাহিত হতে পারে। 

বীজতলা ও ফসলের সুরক্ষায় নির্দেশনা:
১. বোরো ধানের বীজতলায় রাতে পানি প্রবেশ করিয়ে ডুবিয়ে রাখুন এবং সকালে পানি বের করে দিন যাতে চারা ঠান্ডায় না জমে যায়।
২. বীজতলা পলিথিন শিট দিয়ে সকাল ১০টা পর্যন্ত ঢেকে রাখুন যাতে কুয়াশা চারায় সরাসরি না পড়ে।
৩. শীতকালীন সবজির জমিতে সন্ধ্যার পূর্বে হালকা সেচ দিলে মাটির উষ্ণতা বজায় থাকে।`,
    coverImage: 'https://images.unsplash.com/photo-1516715094483-75da7dee9758?auto=format&fit=crop&w=800&q=80',
    tags: ['শৈত্যপ্রবাহ', 'আবহাওয়া সতর্কতা', 'বোরো বীজতলা', 'শাকসবজি'],
    authorName: 'আজাদ (সিস্টেম অ্যাডমিন)',
    authorRole: 'অ্যাগ্রো ক্লাইমেট মনিটরিং ডেস্ক',
    status: 'draft',
    views: 110,
    createdAt: '2026-11-11T12:00:00Z',
    updatedAt: '2026-11-11T12:00:00Z'
  }
];

export function getContents(): AdminContent[] {
  try {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    const raw = localStorage.getItem(STORAGE_KEY_CONTENT);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw) as AdminContent[];
  } catch (err) {
    console.error('Failed to load admin content:', err);
    return [];
  }
}

export function saveContents(contents: AdminContent[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_CONTENT, JSON.stringify(contents));
    }
  } catch (err) {
    console.error('Failed to save admin content:', err);
  }
}

export function getContentById(id: string): AdminContent | undefined {
  const contents = getContents();
  return contents.find(c => c.id === id);
}

export function addContent(data: Omit<AdminContent, 'id' | 'views' | 'createdAt' | 'updatedAt' | 'publishedAt'> & { status: ContentStatus }): AdminContent {
  const contents = getContents();
  const now = new Date().toISOString();
  const newContent: AdminContent = {
    ...data,
    id: `cnt-${Date.now().toString(36)}`,
    views: 0,
    createdAt: now,
    updatedAt: now,
    publishedAt: data.status === 'published' ? now : undefined
  };

  const updated = [newContent, ...contents];
  saveContents(updated);

  logAdminActivity({
    title: 'নতুন কৃষি কনটেন্ট তৈরি',
    description: `"${newContent.title}" শিরোনামে নতুন কনটেন্ট (${CONTENT_CATEGORY_LABELS_BN[newContent.category]}) তৈরি করা হয়েছে।`,
    category: 'content',
    level: 'success',
    targetName: newContent.title,
    targetId: newContent.id
  });

  return newContent;
}

export function updateContent(id: string, updates: Partial<Omit<AdminContent, 'id' | 'views' | 'createdAt'>>): AdminContent {
  const contents = getContents();
  const index = contents.findIndex(c => c.id === id);
  if (index === -1) throw new Error('কনটেন্ট পাওয়া যায়নি।');

  const existing = contents[index];
  const now = new Date().toISOString();
  let publishedAt = existing.publishedAt;
  if (updates.status === 'published' && !existing.publishedAt) {
    publishedAt = now;
  }

  const updatedContent: AdminContent = {
    ...existing,
    ...updates,
    publishedAt,
    updatedAt: now
  };

  contents[index] = updatedContent;
  saveContents(contents);

  logAdminActivity({
    title: 'কৃষি কনটেন্ট আপডেট',
    description: `"${updatedContent.title}" কনটেন্টের তথ্য সফলভাবে আপডেট করা হয়েছে।`,
    category: 'content',
    level: 'info',
    targetName: updatedContent.title,
    targetId: updatedContent.id
  });

  return updatedContent;
}

export function updateContentStatus(id: string, newStatus: ContentStatus): AdminContent {
  const contents = getContents();
  const index = contents.findIndex(c => c.id === id);
  if (index === -1) throw new Error('কনটেন্ট পাওয়া যায়নি।');

  const content = contents[index];
  content.status = newStatus;
  content.updatedAt = new Date().toISOString();
  if (newStatus === 'published' && !content.publishedAt) {
    content.publishedAt = new Date().toISOString();
  }

  contents[index] = content;
  saveContents(contents);

  logAdminActivity({
    title: `কনটেন্ট স্ট্যাটাস পরিবর্তন: ${CONTENT_STATUS_LABELS_BN[newStatus]}`,
    description: `"${content.title}"-এর স্ট্যাটাস পরিবর্তন করে "${CONTENT_STATUS_LABELS_BN[newStatus]}" নির্ধারণ করা হয়েছে।`,
    category: 'content',
    level: newStatus === 'published' ? 'success' : 'info',
    targetName: content.title,
    targetId: content.id
  });

  return content;
}

export function deleteContent(id: string): void {
  const contents = getContents();
  const target = contents.find(c => c.id === id);
  if (!target) throw new Error('কনটেন্ট পাওয়া যায়নি।');

  const updated = contents.filter(c => c.id !== id);
  saveContents(updated);

  logAdminActivity({
    title: 'কৃষি কনটেন্ট অপসারিত',
    description: `"${target.title}" কনটেন্ট সফলভাবে মুছে ফেলা হয়েছে।`,
    category: 'content',
    level: 'warning',
    targetName: target.title,
    targetId: target.id
  });
}

export function incrementContentViews(id: string): void {
  try {
    const contents = getContents();
    const index = contents.findIndex(c => c.id === id);
    if (index !== -1) {
      contents[index].views = (contents[index].views || 0) + 1;
      saveContents(contents);
    }
  } catch {
    // silent
  }
}

/**
 * Live API integration helpers
 */
export async function fetchContentsFromApi(filter?: any): Promise<AdminContent[]> {
  try {
    const list = await contentApi.getContents(filter);
    if (Array.isArray(list) && list.length > 0) {
      saveContents(list);
      return list;
    }
  } catch (err) {
    console.warn('Backend contents fetch notice:', err);
  }
  return getContents();
}

