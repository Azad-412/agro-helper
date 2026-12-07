import { AdminCrop, CropCategory, CropStatus } from '../types/crop';
import { logAdminActivity } from './auditStorage';
import { cropsApi } from './api';

export const STORAGE_KEY_CROPS = 'agrohelper_admin_crops';
export const STORAGE_KEY_CROP_CATEGORIES = 'agrohelper_crop_categories';

export const SEED_CATEGORIES: CropCategory[] = [
  {
    id: 'cat-cereal',
    nameBn: 'শস্য',
    nameEn: 'Cereals & Grains',
    descriptionBn: 'ধান, গম, ভুট্টা ইত্যাদি প্রধান খাদ্যশস্য জাতীয় ফসল।',
    status: 'active',
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'cat-vegetable',
    nameBn: 'সবজি',
    nameEn: 'Vegetables',
    descriptionBn: 'টমেটো, আলু, বেগুন, বাঁধাকপি ইত্যাদি পুষ্টিকর সবজি।',
    status: 'active',
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'cat-fruit',
    nameBn: 'ফল',
    nameEn: 'Fruits',
    descriptionBn: 'আম, পেয়ারা, কলা, মাল্টা ইত্যাদি মৌসুমি ও বারোমাসি ফল।',
    status: 'active',
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'cat-pulse',
    nameBn: 'ডাল',
    nameEn: 'Pulses',
    descriptionBn: 'মসুর, মুগ, খেসারি, ছোলা ইত্যাদি প্রোটিনসমৃদ্ধ ডাল ফসল।',
    status: 'active',
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'cat-spice',
    nameBn: 'মসলা',
    nameEn: 'Spices',
    descriptionBn: 'মরিচ, পেঁয়াজ, রসুন, আদা, হলুদ ইত্যাদি কৃষিপণ্য।',
    status: 'active',
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'cat-oilseed',
    nameBn: 'তেলবীজ',
    nameEn: 'Oilseeds',
    descriptionBn: 'সরিষা, সূর্যমুখী, তিল, চিনাবাদাম ইত্যাদি তৈলবীজ ফসল।',
    status: 'active',
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'cat-flower',
    nameBn: 'ফুল',
    nameEn: 'Flowers',
    descriptionBn: 'গাঁদা, গোলাপ, রজনীগন্ধা, গ্লাডিওলাস ইত্যাদি বাণিজ্যিক ফুল।',
    status: 'active',
    createdAt: '2026-10-01T08:00:00Z'
  },
  {
    id: 'cat-other',
    nameBn: 'অন্যান্য',
    nameEn: 'Others',
    descriptionBn: 'পাট, পান, তামাক ও অন্যান্য বিশেষ অর্থকরী ফসল।',
    status: 'active',
    createdAt: '2026-10-01T08:00:00Z'
  }
];

export const SEED_CROPS: AdminCrop[] = [
  {
    id: 'crop-rice',
    nameBn: 'ধান',
    nameEn: 'Rice (Paddy)',
    botanicalName: 'Oryza sativa',
    categoryId: 'cat-cereal',
    categoryBn: 'শস্য',
    categoryEn: 'Cereals & Grains',
    image: 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=800&q=80',
    seasonBn: 'বছরব্যাপী (বোরো, আমন, আউশ)',
    seasonEn: 'Year-round (Boro, Aman, Aus)',
    cultivationPeriodBn: '১২০ - ১৫০ দিন',
    soilTypeBn: 'দোআঁশ ও এঁটেল দোআঁশ মাটি',
    shortDescBn: 'আমাদের প্রধান খাদ্যশস্য। ব্লাস্ট, মাজরা পোকা ও খোলপোড়া রোগের সমন্বিত সমাধান।',
    fullDescBn: 'আউশ, আমন ও বোরো—এই তিন মৌসুমে বিভিন্ন জাতের ধান চাষে বিভিন্ন ধরণের ছত্রাক ও পোকার আক্রমণ হয়। পাতার ব্লাস্ট, শীথ ব্লাইট ও কারেন্ট পোকার লক্ষণের ছবি পাঠালে বিশেষজ্ঞ দ্বারা তৎক্ষণাৎ সমন্বিত পরিচর্যা গাইডলাইন পাওয়া যায়।',
    fertilizerAndIrrigationBn: 'ইউরিয়া, টিএসপি, এমওপি এবং জিপসাম সুষম মাত্রায় প্রয়োগ করতে হবে। শিষ বের হওয়া ও দানায় দুধ আসার সময় জমিতে ২-৩ ইঞ্চি পানি ধরে রাখা আবশ্যক।',
    commonDiseasesBn: ['ব্লাস্ট রোগ (Leaf & Neck Blast)', 'বাদামি ঘাসফড়িং / কারেন্ট পোকা (BPH)', 'খোলপোড়া রোগ (Sheath Blight)', 'মাজরা পোকা (Stem Borer)'],
    status: 'active',
    views: 4820,
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: '2026-11-10T12:00:00Z'
  },
  {
    id: 'crop-potato',
    nameBn: 'আলু',
    nameEn: 'Potato',
    botanicalName: 'Solanum tuberosum',
    categoryId: 'cat-vegetable',
    categoryBn: 'সবজি',
    categoryEn: 'Vegetables',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80',
    seasonBn: 'কার্তিক – ফাল্গুন (রবি মৌসুম)',
    seasonEn: 'October – March (Rabi season)',
    cultivationPeriodBn: '৮৫ - ১০০ দিন',
    soilTypeBn: 'হালকা বেলে দোআঁশ ও উর্বর মাটি',
    shortDescBn: 'শীতকালীন প্রধান অর্থকরী কন্দ ফসল। লেট ব্লাইট (নাবী ধসা), স্ক্যাব এবং জাবপোকার কার্যকরী প্রতিকার।',
    fullDescBn: 'ঘন কুয়াশা ও স্যাঁতসেঁতে আবহাওয়ায় আলুর নাবী ধসা রোগ দ্রুত মহামারী আকারে ছড়িয়ে পড়ে। সঠিক সময়ে লক্ষণ শনাক্তকরণ এবং ছত্রাকনাশকের মাত্রা নির্ধারণ করতে এগ্রোহেল্পারের যাচাইকৃত বিজ্ঞানীরা সার্বক্ষণিক পরিচর্যা পরামর্শ দেন।',
    fertilizerAndIrrigationBn: 'জমিতে পর্যাপ্ত গোবর সার দিতে হবে। বপনের পর ৩-৪টি হালকা সেচ এবং কুয়াশার পূর্বাভাস থাকলে আগাম ছত্রাকনাশক স্প্রে করা প্রয়োজন।',
    commonDiseasesBn: ['নাবী ধসা (Late Blight)', 'আগাম ধসা (Early Blight)', 'স্ক্যাব ও দাঁদ রোগ (Common Scab)', 'জাবপোকা (Aphids)'],
    status: 'active',
    views: 3950,
    createdAt: '2026-10-12T09:30:00Z',
    updatedAt: '2026-11-09T15:20:00Z'
  },
  {
    id: 'crop-tomato',
    nameBn: 'টমেটো',
    nameEn: 'Tomato',
    botanicalName: 'Solanum lycopersicum',
    categoryId: 'cat-vegetable',
    categoryBn: 'সবজি',
    categoryEn: 'Vegetables',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
    seasonBn: 'কার্তিক – চৈত্র (রবি ও গ্রীষ্মকালীন)',
    seasonEn: 'October – April',
    cultivationPeriodBn: '৯০ - ১২০ দিন',
    soilTypeBn: 'জৈব পদার্থ সমৃদ্ধ উর্বর দোআঁশ মাটি',
    shortDescBn: 'জনপ্রিয় অর্থকরী সবজি। ব্লাইট, ব্যাকটেরিয়াল উইল্ট ও পাতা কোঁকড়ানো রোগ প্রতিরোধে আধুনিক সহায়তা।',
    fullDescBn: 'টমেটো রবি ও খরিফ উভয় মৌসুমেই চাষ হয়। তবে শীতকালে রোগবালাই বেশি দেখা যায়। আগাম ও নাবি ধসা রোগ, পাতা কোঁকড়ানো এবং ফল ছিদ্রকারী পোকার দ্রুত সমাধানে এগ্রোহেল্পারের এআই প্রাথমিক বিশ্লেষণ ও বিশেষজ্ঞ প্যানেল সহায়তা করে।',
    fertilizerAndIrrigationBn: 'গাছের বৃদ্ধি ও ফলনের জন্য পটাশ ও বোরণ সারের নিয়মিত সরবরাহ দরকার। ফুল আসার পর মাটিতে আর্দ্রতা সমভাবে বজায় রাখতে নিয়মিত সেচ প্রদান করতে হয়।',
    commonDiseasesBn: ['নাবি ধসা (Late Blight)', 'পাতা কোঁকড়ানো রোগ (Leaf Curl Virus)', 'ব্যাকটেরিয়াল উইল্ট (Bacterial Wilt)', 'ফল ছিদ্রকারী পোকা (Fruit Borer)'],
    status: 'active',
    views: 3410,
    createdAt: '2026-10-15T11:00:00Z',
    updatedAt: '2026-11-08T14:00:00Z'
  },
  {
    id: 'crop-wheat',
    nameBn: 'গম',
    nameEn: 'Wheat',
    botanicalName: 'Triticum aestivum',
    categoryId: 'cat-cereal',
    categoryBn: 'শস্য',
    categoryEn: 'Cereals & Grains',
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
    seasonBn: 'অগ্রহায়ণ – ফাল্গুন (রবি মৌসুম)',
    seasonEn: 'November – March',
    cultivationPeriodBn: '১০০ - ১১৫ দিন',
    soilTypeBn: 'উঁচু ও মাঝারি উঁচু উর্বর দোআঁশ মাটি',
    shortDescBn: 'দ্বিতীয় প্রধান দানা শস্য। ব্লাস্ট, মরিচা রোগ ও পাতার দাগ সমস্যার প্রতিরোধমূলক ব্যবস্থাপনা।',
    fullDescBn: 'শীতকালের আবহাওয়ায় গম দ্রুত বেড়ে ওঠে। হঠাৎ বৃষ্টি বা অতিরিক্ত কুয়াশায় পাতার মরিচা রোগ দেখা দিতে পারে। গম ব্লাস্টের আগাম ঝুঁকি মূল্যায়নে এগ্রোহেল্পারের সতর্কবার্তা কার্যকরী ভূমিকা রাখে।',
    fertilizerAndIrrigationBn: 'বপনের ১৭-২১ দিন পর প্রথম সেচ (মুকুট শিকড় গজানো অবস্থায়), ৪৫-৫৫ দিনে দ্বিতীয় এবং ৭৫-৮০ দিনে তৃতীয় সেচ দেওয়া আবশ্যক।',
    commonDiseasesBn: ['গম ব্লাস্ট (Wheat Blast)', 'পাতার মরিচা রোগ (Leaf Rust)', 'পাতার ঝলসানো রোগ (Bipolaris Leaf Blight)'],
    status: 'active',
    views: 2150,
    createdAt: '2026-10-18T14:00:00Z',
    updatedAt: '2026-11-07T11:15:00Z'
  },
  {
    id: 'crop-mustard',
    nameBn: 'সরিষা',
    nameEn: 'Mustard',
    botanicalName: 'Brassica campestris',
    categoryId: 'cat-oilseed',
    categoryBn: 'তেলবীজ',
    categoryEn: 'Oilseeds',
    image: 'https://images.unsplash.com/photo-1508746829417-e6f548d8d6ed?auto=format&fit=crop&w=800&q=80',
    seasonBn: 'কার্তিক – মাঘ (রবি মৌসুম)',
    seasonEn: 'October – February',
    cultivationPeriodBn: '৭৫ - ৮৫ দিন',
    soilTypeBn: 'বেলে দোআঁশ ও পলি দোআঁশ মাটি',
    shortDescBn: 'দেশের প্রধান ভোজ্য তেল ফসল। জাবপোকা ও অলটারনারিয়া ব্লাইট নিয়ন্ত্রণে নির্ভরযোগ্য দিকনির্দেশনা।',
    fullDescBn: 'স্বল্পমেয়াদী তেল ফসল হিসেবে আমন ধান কাটার পর সরিষা চাষ খুবই লাভজনক। ফুল আসার সময় জাবপোকা মারাত্মক ক্ষতি করে থাকে যা সময়মতো দমন করলে আশানুরূপ ফলন পাওয়া যায়।',
    fertilizerAndIrrigationBn: 'সরিষা ফসলে গন্ধক (সালফার) ও বোরণ সার অত্যন্ত প্রয়োজনীয়। ফুল ফোটার পূর্বে একবার এবং ফল ধরার পর একটি হালকা সেচ ফলন বহুলাংশে বৃদ্ধি করে।',
    commonDiseasesBn: ['জাবপোকা (Aphids)', 'অলটারনারিয়া পাতার দাগ (Alternaria Blight)', 'ডাউনি মিলডিউ (Downy Mildew)'],
    status: 'active',
    views: 1890,
    createdAt: '2026-10-20T08:45:00Z',
    updatedAt: '2026-11-06T16:30:00Z'
  },
  {
    id: 'crop-chilli',
    nameBn: 'মরিচ',
    nameEn: 'Chilli',
    botanicalName: 'Capsicum annuum',
    categoryId: 'cat-spice',
    categoryBn: 'মসলা',
    categoryEn: 'Spices',
    image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80',
    seasonBn: 'সারা বছর (রবি ও খরিফ)',
    seasonEn: 'Year-round',
    cultivationPeriodBn: '১৫০ - ১৮০ দিন',
    soilTypeBn: 'পানি জমে না এমন সুনিষ্কাশিত দোআঁশ মাটি',
    shortDescBn: 'জরুরি মসলা ও অর্থকরী ফসল। ডাই-ব্যাক (ডগা মরা), অ্যানথ্রাকনোজ ও থ্রিপস পোকার নিরাময় কৌশল।',
    fullDescBn: 'কাঁচা ও শুকনো মরিচ উভয় বাজারেই ব্যাপক চাহিদা রয়েছে। অতিরিক্ত আর্দ্রতা বা বৃষ্টির পর ছত্রাকজনিত ডগা মরা রোগ দেখা দেয়। এগ্রোহেল্পারের পরামর্শে সঠিক সময় ছত্রাকনাশক স্প্রে করে ফলন সুরক্ষিত রাখা যায়।',
    fertilizerAndIrrigationBn: 'গোবর সার ও সুষম রাসায়নিক সারের পাশাপাশি পর্যাপ্ত জৈব সার দিলে মরিচের উজ্জ্বলতা বাড়ে। জলাবদ্ধতা সহ্য করতে পারে না, তাই নালা দিয়ে সেচ দিতে হয়।',
    commonDiseasesBn: ['ডাল মরা / ডাই-ব্যাক (Die-back)', 'অ্যানথ্রাকনোজ / ফল পচা (Anthracnose)', 'পাতার দাগ রোগ (Cercospora Leaf Spot)', 'থ্রিপস ও মাকড় (Thrips & Mites)'],
    status: 'active',
    views: 1670,
    createdAt: '2026-10-22T13:20:00Z',
    updatedAt: '2026-11-05T10:00:00Z'
  },
  {
    id: 'crop-brinjal',
    nameBn: 'বেগুন',
    nameEn: 'Brinjal / Eggplant',
    botanicalName: 'Solanum melongena',
    categoryId: 'cat-vegetable',
    categoryBn: 'সবজি',
    categoryEn: 'Vegetables',
    image: 'https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?auto=format&fit=crop&w=800&q=80',
    seasonBn: 'রবি ও খরিফ (বছরব্যাপী)',
    seasonEn: 'Year-round',
    cultivationPeriodBn: '১৩০ - ১৬০ দিন',
    soilTypeBn: 'উর্বর পলি দোআঁশ মাটি',
    shortDescBn: 'জনপ্রিয় ও দীর্ঘমেয়াদী সবজি ফসল। ডগা ও ফল ছিদ্রকারী পোকা এবং গোড়া পচা রোগ দমন কৌশল।',
    fullDescBn: 'বেগুন চাষে ডগা ও ফল ছিদ্রকারী পোকা সবচেয়ে ক্ষতিকর। যৌনমিলন ফাঁদ (ফেরোমোন ফাঁদ) ও আইপিএম কৌশল ব্যবহারের মাধ্যমে কীটনাশকের ব্যবহার কমিয়ে নিরাপদ বেগুন উৎপাদন করা যায়।',
    fertilizerAndIrrigationBn: 'প্রতি শতকে ইউরিয়া ও পটাশ সার কিস্তিতে উপরিপ্রয়োগ করতে হবে। খরা মৌসুমে ৮-১০ দিন পরপর সেচ প্রদান করা দরকার।',
    commonDiseasesBn: ['ডগা ও ফল ছিদ্রকারী পোকা (Fruit & Shoot Borer)', 'গোড়া পচা রোগ (Foot and Root Rot)', 'ক্ষুদে পাতা রোগ (Little Leaf)'],
    status: 'active',
    views: 1420,
    createdAt: '2026-10-24T16:00:00Z',
    updatedAt: '2026-11-04T09:40:00Z'
  },
  {
    id: 'crop-maize',
    nameBn: 'ভুট্টা',
    nameEn: 'Maize / Corn',
    botanicalName: 'Zea mays',
    categoryId: 'cat-cereal',
    categoryBn: 'শস্য',
    categoryEn: 'Cereals & Grains',
    image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80',
    seasonBn: 'কার্তিক – ফাল্গুন (রবি ও খরিফ)',
    seasonEn: 'October – March',
    cultivationPeriodBn: '১৩০ - ১৫০ দিন',
    soilTypeBn: 'সুনিষ্কাশিত বেলে দোআঁশ ও পলি মাটি',
    shortDescBn: 'উচ্চফলনশীল পুষ্টিকর খাদ্য ও পশুখাদ্য শস্য। ফল আর্মিওয়ার্ম ও পাতা ঝলসানো রোগ দমন নির্দেশিকা।',
    fullDescBn: 'পোল্ট্রি ও মাছের খাদ্যের চাহিদার কারণে দেশে ভুট্টা চাষ দ্রুত বৃদ্ধি পাচ্ছে। ফল আর্মিওয়ার্মের আক্রমণ প্রাথমিক পর্যায়েই চিহ্নিত করে ফেরোমোন ফাঁদ ও বায়োপেস্টিসাইড প্রয়োগ জরুরি।',
    fertilizerAndIrrigationBn: 'ভুট্টাতে অন্যান্য খাদ্যশস্যের চেয়ে নাইট্রোজেন ও জিংক সারের প্রয়োজনীয়তা বেশি। হাঁটু সমান উচ্চতায় এবং মোচা বের হওয়ার সময় পর্যাপ্ত সেচ দিতে হবে।',
    commonDiseasesBn: ['ফল আর্মিওয়ার্ম (Fall Armyworm)', 'টার্সিকাম পাতা ঝলসানো রোগ (Turcicum Leaf Blight)', 'কাণ্ড পচা রোগ (Stalk Rot)'],
    status: 'inactive',
    views: 980,
    createdAt: '2026-10-28T11:15:00Z',
    updatedAt: '2026-11-03T14:50:00Z'
  }
];

// --- Categories Storage Operations ---

export function getCropCategories(): CropCategory[] {
  try {
    if (typeof localStorage === 'undefined') {
      return SEED_CATEGORIES;
    }
    const raw = localStorage.getItem(STORAGE_KEY_CROP_CATEGORIES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_CROP_CATEGORIES, JSON.stringify(SEED_CATEGORIES));
      return SEED_CATEGORIES;
    }
    return JSON.parse(raw) as CropCategory[];
  } catch (err) {
    console.error('Failed to load crop categories:', err);
    return SEED_CATEGORIES;
  }
}

export function saveCropCategories(categories: CropCategory[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_CROP_CATEGORIES, JSON.stringify(categories));
    }
  } catch (err) {
    console.error('Failed to save crop categories:', err);
  }
}

export function addCropCategory(catData: Omit<CropCategory, 'id' | 'createdAt'>): CropCategory {
  const categories = getCropCategories();
  const newCat: CropCategory = {
    ...catData,
    id: `cat-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString()
  };
  const updated = [...categories, newCat];
  saveCropCategories(updated);

  logAdminActivity({
    title: 'নতুন ফসলের ক্যাটাগরি তৈরি',
    description: `"${newCat.nameBn}" (${newCat.nameEn}) ক্যাটাগরি সফলভাবে যুক্ত করা হয়েছে।`,
    category: 'crop',
    level: 'success',
    targetName: newCat.nameBn,
    targetId: newCat.id
  });

  return newCat;
}

export function updateCropCategory(id: string, updates: Partial<Omit<CropCategory, 'id' | 'createdAt'>>): CropCategory {
  const categories = getCropCategories();
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) {
    throw new Error('ক্যাটাগরি পাওয়া যায়নি।');
  }
  const updatedCat = { ...categories[index], ...updates };
  categories[index] = updatedCat;
  saveCropCategories(categories);

  logAdminActivity({
    title: 'ফসলের ক্যাটাগরি আপডেট',
    description: `"${updatedCat.nameBn}" ক্যাটাগরির তথ্য আপডেট করা হয়েছে।`,
    category: 'crop',
    level: 'info',
    targetName: updatedCat.nameBn,
    targetId: updatedCat.id
  });

  return updatedCat;
}

export function deleteCropCategory(id: string): void {
  const categories = getCropCategories();
  const target = categories.find(c => c.id === id);
  if (!target) throw new Error('ক্যাটাগরি পাওয়া যায়নি।');

  // Check if any crop uses this category
  const crops = getCrops();
  const assignedCrop = crops.find(c => c.categoryId === id);
  if (assignedCrop) {
    throw new Error(`এই ক্যাটাগরিতে "${assignedCrop.nameBn}" সহ অন্যান্য ফসল যুক্ত থাকায় এটি মুছে ফেলা যাবে না। আগে ফসলের ক্যাটাগরি পরিবর্তন করুন।`);
  }

  const updated = categories.filter(c => c.id !== id);
  saveCropCategories(updated);

  logAdminActivity({
    title: 'ফসলের ক্যাটাগরি অপসারিত',
    description: `"${target.nameBn}" ক্যাটাগরি সফলভাবে অপসারিত হয়েছে।`,
    category: 'crop',
    level: 'warning',
    targetName: target.nameBn,
    targetId: target.id
  });
}

export function toggleCropCategoryStatus(id: string): CropCategory {
  const categories = getCropCategories();
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) throw new Error('ক্যাটাগরি পাওয়া যায়নি।');

  const cat = categories[index];
  cat.status = cat.status === 'active' ? 'inactive' : 'active';
  categories[index] = cat;
  saveCropCategories(categories);

  logAdminActivity({
    title: `ক্যাটাগরি স্ট্যাটাস পরিবর্তন: ${cat.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'}`,
    description: `"${cat.nameBn}" ক্যাটাগরি ${cat.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'} করা হয়েছে।`,
    category: 'crop',
    level: 'info',
    targetName: cat.nameBn,
    targetId: cat.id
  });

  return cat;
}

// --- Crops Storage Operations ---

export function getCrops(): AdminCrop[] {
  try {
    if (typeof localStorage === 'undefined') {
      return SEED_CROPS;
    }
    const raw = localStorage.getItem(STORAGE_KEY_CROPS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_CROPS, JSON.stringify(SEED_CROPS));
      return SEED_CROPS;
    }
    return JSON.parse(raw) as AdminCrop[];
  } catch (err) {
    console.error('Failed to load admin crops:', err);
    return SEED_CROPS;
  }
}

export function saveCrops(crops: AdminCrop[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_CROPS, JSON.stringify(crops));
    }
  } catch (err) {
    console.error('Failed to save admin crops:', err);
  }
}

export function getCropById(id: string): AdminCrop | undefined {
  const crops = getCrops();
  return crops.find(c => c.id === id);
}

export function addCrop(cropData: Omit<AdminCrop, 'id' | 'views' | 'createdAt' | 'updatedAt'>): AdminCrop {
  const crops = getCrops();
  const newCrop: AdminCrop = {
    ...cropData,
    id: `crop-${Date.now().toString(36)}`,
    views: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const updated = [newCrop, ...crops];
  saveCrops(updated);

  try {
    cropsApi.createCrop(newCrop).catch(err => {
      console.warn('Backend crop creation sync notice:', err?.message || err);
    });
  } catch {}

  logAdminActivity({
    title: 'নতুন ফসল যুক্তকরণ',
    description: `"${newCrop.nameBn}" (${newCrop.nameEn}) ফসল ডেটাবেজে যুক্ত করা হয়েছে।`,
    category: 'crop',
    level: 'success',
    targetName: newCrop.nameBn,
    targetId: newCrop.id
  });

  return newCrop;
}

export function updateCrop(id: string, updates: Partial<Omit<AdminCrop, 'id' | 'views' | 'createdAt'>>): AdminCrop {
  const crops = getCrops();
  const index = crops.findIndex(c => c.id === id);
  if (index === -1) {
    throw new Error('ফসলটি পাওয়া যায়নি।');
  }

  const updatedCrop: AdminCrop = {
    ...crops[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };

  crops[index] = updatedCrop;
  saveCrops(crops);

  logAdminActivity({
    title: 'ফসলের তথ্য আপডেট',
    description: `"${updatedCrop.nameBn}" ফসলের বিস্তারিত তথ্য আপডেট করা হয়েছে।`,
    category: 'crop',
    level: 'info',
    targetName: updatedCrop.nameBn,
    targetId: updatedCrop.id
  });

  return updatedCrop;
}

export function deleteCrop(id: string): void {
  const crops = getCrops();
  const target = crops.find(c => c.id === id);
  if (!target) throw new Error('ফসলটি পাওয়া যায়নি।');

  const updated = crops.filter(c => c.id !== id);
  saveCrops(updated);

  logAdminActivity({
    title: 'ফসল অপসারিত',
    description: `"${target.nameBn}" ফসল সফলভাবে ডেটাবেজ থেকে মুছে ফেলা হয়েছে।`,
    category: 'crop',
    level: 'warning',
    targetName: target.nameBn,
    targetId: target.id
  });
}

export function toggleCropStatus(id: string): AdminCrop {
  const crops = getCrops();
  const index = crops.findIndex(c => c.id === id);
  if (index === -1) throw new Error('ফসলটি পাওয়া যায়নি।');

  const crop = crops[index];
  crop.status = crop.status === 'active' ? 'inactive' : 'active';
  crop.updatedAt = new Date().toISOString();
  crops[index] = crop;
  saveCrops(crops);

  logAdminActivity({
    title: `ফসলের স্ট্যাটাস পরিবর্তন: ${crop.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'}`,
    description: `"${crop.nameBn}" ফসলের স্ট্যাটাস ${crop.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'} করা হয়েছে।`,
    category: 'crop',
    level: 'info',
    targetName: crop.nameBn,
    targetId: crop.id
  });

  return crop;
}

export function incrementCropViews(id: string): void {
  try {
    const crops = getCrops();
    const index = crops.findIndex(c => c.id === id);
    if (index !== -1) {
      crops[index].views = (crops[index].views || 0) + 1;
      saveCrops(crops);
    }
  } catch {
    // silent view count
  }
}

/**
 * Live API integration helpers
 */
export async function fetchCropsFromApi(filter?: any): Promise<AdminCrop[]> {
  try {
    const list = await cropsApi.getCrops(filter);
    if (Array.isArray(list) && list.length > 0) {
      saveCrops(list);
      return list;
    }
  } catch (err) {
    console.warn('Backend crops fetch notice:', err);
  }
  return getCrops();
}

export async function fetchCropCategoriesFromApi(): Promise<CropCategory[]> {
  try {
    const list = await cropsApi.getCategories();
    if (Array.isArray(list) && list.length > 0) {
      saveCropCategories(list);
      return list;
    }
  } catch (err) {
    console.warn('Backend crop categories fetch notice:', err);
  }
  return getCropCategories();
}

