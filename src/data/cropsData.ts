export interface Crop {
  id: string;
  nameBn: string;
  nameEn: string;
  botanicalName: string;
  categoryBn: string;
  categoryEn: string;
  image: string;
  shortDescBn: string;
  shortDescEn: string;
  fullDescBn: string;
  fullDescEn: string;
  commonDiseasesBn: string[];
  commonDiseasesEn: string[];
  seasonBn: string;
  seasonEn: string;
  aiCoverageBn: string;
  aiCoverageEn: string;
}

export const CROPS_DATA: Crop[] = [
  {
    id: 'tomato',
    nameBn: 'টমেটো',
    nameEn: 'Tomato',
    botanicalName: 'Solanum lycopersicum',
    categoryBn: 'সবজি ফসল',
    categoryEn: 'Vegetable Crop',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
    shortDescBn: 'বাংলাদেশের জনপ্রিয় অর্থকরী সবজি। ব্লাইট, উইল্ট ও পাতা কোঁকড়ানো রোগ প্রতিরোধে আধুনিক সহায়তা।',
    shortDescEn: 'High-value vegetable crop in Bangladesh. Intelligent support for blight, bacterial wilt, and leaf curl virus.',
    fullDescBn: 'টমেটো বাংলাদেশের রবি ও খরিফ উভয় মৌসুমেই চাষ হয়। তবে শীতকালে রোগবালাই বেশি দেখা যায়। আগাম ও নাবি ধসা রোগ, পাতা কোঁকড়ানো এবং ফল ছিদ্রকারী পোকার দ্রুত সমাধানে এগ্রোহেল্পারের এআই প্রাথমিক বিশ্লেষণ ও বিশেষজ্ঞ প্যানেল সহায়তা করে।',
    fullDescEn: 'Cultivated in both Rabi and Kharif seasons in Bangladesh. High incidence of early/late blight, leaf curl virus, and fruit borer require immediate intervention. AgroHelper offers swift diagnostic alerts and expert care plans.',
    commonDiseasesBn: ['নাবি ধসা (Late Blight)', 'পাতা কোঁকড়ানো রোগ (Leaf Curl Virus)', 'ব্যাকটেরিয়াল উইল্ট (Bacterial Wilt)', 'ফল ছিদ্রকারী পোকা (Fruit Borer)'],
    commonDiseasesEn: ['Late Blight', 'Leaf Curl Virus', 'Bacterial Wilt', 'Fruit Borer'],
    seasonBn: 'কার্তিক – ফাল্গুন (প্রধানত রবি মৌসুম)',
    seasonEn: 'October – March (Rabi season primarily)',
    aiCoverageBn: 'পাতার লক্ষণ ভিত্তিক প্রাথমিক রোগ প্যাটার্ন শনাক্তকরণ সুবিধা (ডেমো / প্রাথমিক উদাহরণ)।',
    aiCoverageEn: 'Preliminary leaf-symptom pattern recognition screening (Demo / Preliminary Example).'
  },
  {
    id: 'rice',
    nameBn: 'ধান',
    nameEn: 'Rice (Paddy)',
    botanicalName: 'Oryza sativa',
    categoryBn: 'প্রধান খাদ্যশস্য',
    categoryEn: 'Major Cereal Grain',
    image: 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=800&q=80',
    shortDescBn: 'আমাদের প্রধান খাদ্যশস্য। ব্লাস্ট, মাজরা পোকা, বাদামি ঘাসফড়িং ও খোলপোড়া রোগের সমন্বিত সমাধান।',
    shortDescEn: 'The staple food grain of Bangladesh. Comprehensive guidance on blast disease, stem borer, brown planthopper, and sheath blight.',
    fullDescBn: 'আউশ, আমন ও বোরো—এই তিন মৌসুমে বিভিন্ন জাতের ধান চাষে বিভিন্ন ধরণের ছত্রাক ও পোকার আক্রমণ হয়। পাতার ব্লাস্ট, শীথ ব্লাইট ও কারেন্ট পোকার লক্ষণের ছবি পাঠালে বিশেষজ্ঞ দ্বারা তৎক্ষণাৎ সমন্বিত পরিচর্যা গাইডলাইন পাওয়া যায়।',
    fullDescEn: 'Grown across Aus, Aman, and Boro cycles. Rice crops face severe yield reductions from blast fungus, bacterial blight, and stem borers. Immediate visual diagnosis and tailored organic/chemical guidance protect harvest yield.',
    commonDiseasesBn: ['ব্লাস্ট রোগ (Leaf & Neck Blast)', 'বাদামি ঘাসফড়িং / কারেন্ট পোকা (BPH)', 'খোলপোড়া রোগ (Sheath Blight)', 'মাজরা পোকা (Stem Borer)'],
    commonDiseasesEn: ['Leaf & Neck Blast', 'Brown Planthopper (BPH)', 'Sheath Blight', 'Yellow Stem Borer'],
    seasonBn: 'বছরব্যাপী (বোরো, আমন, আউশ)',
    seasonEn: 'Year-round (Boro, Aman, Aus)',
    aiCoverageBn: 'পাতা ও কাণ্ডের ক্ষতির ওপর ভিত্তি করে প্রাথমিক লক্ষণ বিশ্লেষণ সক্ষমতা (ডেমো / প্রাথমিক উদাহরণ)।',
    aiCoverageEn: 'Visual symptom matching for leaf and panicle damage (Demo / Preliminary Example).'
  },
  {
    id: 'potato',
    nameBn: 'আলু',
    nameEn: 'Potato',
    botanicalName: 'Solanum tuberosum',
    categoryBn: 'কন্দজাত ও অর্থকরী ফসল',
    categoryEn: 'Tuber & Cash Crop',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80',
    shortDescBn: 'শীতকালীন প্রধান অর্থকরী কন্দ ফসল। লেট ব্লাইট (নাবী ধসা), স্ক্যাব এবং জাবপোকার কার্যকরী প্রতিকার।',
    shortDescEn: 'Crucial winter tuber crop. Specialized prevention against catastrophic late blight, common scab, and aphid infestations.',
    fullDescBn: 'ঘন কুয়াশা ও স্যাঁতসেঁতে আবহাওয়ায় আলুর নাবী ধসা রোগ দ্রুত মহামারী আকারে ছড়িয়ে পড়ে। সঠিক সময়ে লক্ষণ শনাক্তকরণ এবং ছত্রাকনাশকের মাত্রা নির্ধারণ করতে এগ্রোহেল্পারের যাচাইকৃত বিজ্ঞানীরা সার্বক্ষণিক পরিচর্যা পরামর্শ দেন।',
    fullDescEn: 'Dense winter fog triggers catastrophic late blight within 48 hours. AgroHelper pairs rapid visual preliminary AI anomaly detection with verified agronomist care plans to save potato plots across major growing belts.',
    commonDiseasesBn: ['নাবী ধসা / লেইট ব্লাইট (Late Blight)', 'সাধারণ স্ক্যাব (Common Scab)', 'জাব পোকা ও ভাইরাস (Aphids)', 'আগাম ধসা (Early Blight)'],
    commonDiseasesEn: ['Late Blight', 'Common Scab', 'Aphid-transmitted Virus', 'Early Blight'],
    seasonBn: 'কার্তিক – মাঘ (নভেম্বর – ফেব্রুয়ারি)',
    seasonEn: 'November – February (Winter Rabi)',
    aiCoverageBn: 'কুয়াশাজনিত রোগ ও পাতার দাগ বিশ্লেষণে প্রাথমিক স্ক্যান স্ক্রিনিং (ডেমো / প্রাথমিক উদাহরণ)।',
    aiCoverageEn: 'Preliminary visual diagnostic screening on fungal lesions (Demo / Preliminary Example).'
  },
  {
    id: 'brinjal',
    nameBn: 'বেগুন',
    nameEn: 'Brinjal (Eggplant)',
    botanicalName: 'Solanum melongena',
    categoryBn: 'সবজি ফসল',
    categoryEn: 'Vegetable Crop',
    image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80',
    shortDescBn: 'সারাবছর উৎপাদিত জনপ্রিয় সবজি। ডগা ও ফল ছিদ্রকারী পোকা এবং গোড়া পচা রোগের সুনির্দিষ্ট সমাধান।',
    shortDescEn: 'Widely cultivated vegetable across Bangladesh. Targeted solutions for fruit & shoot borer and root rot.',
    fullDescBn: 'বেগুনের সবচেয়ে মারাত্মক ক্ষতি করে ডগা ও ফল ছিদ্রকারী পোকা। এছাড়া ব্যাকটেরিয়াল উইল্ট ও ফোমোপসিস ব্লাইটও দেখা দেয়। সমন্বিত বালাই ব্যবস্থাপনা (IPM) ও ফেরোমোন ফাঁদের সঠিক ব্যবহার সম্পর্কে বিশেষজ্ঞ পরামর্শ দেওয়া হয়।',
    fullDescEn: 'Brinjal fruit and shoot borer is the most devastating pest. IPM strategies, pheromone traps, and bio-friendly sprays protect yield without chemical hazards.',
    commonDiseasesBn: ['ডগা ও ফল ছিদ্রকারী পোকা', 'ব্যাকটেরিয়াল উইল্ট বা ঢলে পড়া', 'ফোমোপসিস ব্লাইট', 'পাতা সুড়ঙ্গকারী পোকা'],
    commonDiseasesEn: ['Fruit & Shoot Borer', 'Bacterial Wilt', 'Phomopsis Blight', 'Leaf Miner'],
    seasonBn: 'সারা বছর (রবি ও খরিফ)',
    seasonEn: 'Year-round (Rabi & Kharif)',
    aiCoverageBn: 'ডগা ও পাতার লক্ষণ দেখে প্রাথমিক পোকা ও রোগ শনাক্তকরণ (ডেমো / প্রাথমিক উদাহরণ)।',
    aiCoverageEn: 'Visual pattern screening for borer entry & wilt symptoms (Demo / Preliminary Example).'
  },
  {
    id: 'chili',
    nameBn: 'মরিচ',
    nameEn: 'Chili (Pepper)',
    botanicalName: 'Capsicum annuum',
    categoryBn: 'মসলা ও অর্থকরী ফসল',
    categoryEn: 'Spice & Cash Crop',
    image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80',
    shortDescBn: 'প্রধান মসলা ফসল। পাতা কোঁকড়ানো (থ্রিপস ও মাইট) এবং অ্যানথ্রাকনোজ (ফল পচা) রোগের দ্রুত নিরাময়।',
    shortDescEn: 'Essential cash spice. Swift diagnosis for chili leaf curl (thrips/mites) and anthracnose fruit rot.',
    fullDescBn: 'মরিচের পাতা কোঁকড়ানো রোগ থ্রিপস ও মাকড়ের আক্রমণে ঘটে থাকে। এছাড়া ডাই-ব্যাক ও অ্যানথ্রাকনোজ ফল নষ্ট করে দেয়। সঠিক কীটনাশক ও মাকড়নাশকের সমন্বিত স্প্রে ডোজের মাধ্যমে সুস্থ মরিচ খেত নিশ্চিত করা যায়।',
    fullDescEn: 'Chili leaf curl complex caused by thrips and yellow mites devastates harvest. Early diagnosis and balanced acaricide/insecticide recommendations restore plot vigor.',
    commonDiseasesBn: ['পাতা কোঁকড়ানো রোগ (Thrips & Mites)', 'অ্যানথ্রাকনোজ / ফল পচা রোগ', 'ডাই-ব্যাক বা ডাল শুকিয়ে যাওয়া', 'ভাইরাসজনিত জটিলতা'],
    commonDiseasesEn: ['Chili Leaf Curl (Thrips/Mites)', 'Anthracnose Fruit Rot', 'Dieback', 'Mosaic Virus'],
    seasonBn: 'রবি ও খরিফ (বিশেষ করে শীতকালীন)',
    seasonEn: 'Rabi & Kharif (Primarily Winter)',
    aiCoverageBn: 'পাতা কোঁকড়ানো ও ফল পচার প্রাথমিক লক্ষণ বিশ্লেষণ (ডেমো / প্রাথমিক উদাহরণ)।',
    aiCoverageEn: 'Leaf deformation and spot pattern screening (Demo / Preliminary Example).'
  },
  {
    id: 'cucumber',
    nameBn: 'শসা',
    nameEn: 'Cucumber',
    botanicalName: 'Cucumis sativus',
    categoryBn: 'সালাদ ও সবজি ফসল',
    categoryEn: 'Salad & Vegetable',
    image: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&w=800&q=80',
    shortDescBn: 'লাভজনক স্বল্পমেয়াদী ফসল। ডাউনি মিলডিউ, পাউডারি মিলডিউ এবং মাছি পোকার আক্রমণ প্রতিরোধে কার্যকর পরামর্শ।',
    shortDescEn: 'High-yield short-rotation crop. Reliable advice for downy mildew, powdery mildew, and fruit fly management.',
    fullDescBn: 'শসা ফসলে পাতার ওপর হলদে কোণাকৃতির দাগ (ডাউনি মিলডিউ) অত্যন্ত সাধারণ। এছাড়া ফল ছিদ্রকারী মাছি পোকা উৎপাদন ব্যাহত করে। সেক্স ফেরোমোন ও নিরাপদ ছত্রাকনাশকের প্রয়োগে স্বাস্থ্যকর ফলন পাওয়া যায়।',
    fullDescEn: 'Downy mildew appears as angular yellow lesions on leaves, rapidly burning foliage. Fruit fly mitigation and organic preventative sprays safeguard commercial output.',
    commonDiseasesBn: ['ডাউনি মিলডিউ (Downy Mildew)', 'পাউডারি মিলডিউ', 'ফল মাছি পোকা (Fruit Fly)', 'ফিউজারিয়াম উইল্ট'],
    commonDiseasesEn: ['Downy Mildew', 'Powdery Mildew', 'Bactrocera Fruit Fly', 'Fusarium Wilt'],
    seasonBn: 'বসন্ত ও গ্রীষ্মকাল (মার্চ – আগস্ট)',
    seasonEn: 'Spring & Summer (March – August)',
    aiCoverageBn: 'পাতার কোণাকৃতি দাগ ও ফলের ক্ষতির প্রাথমিক বিশ্লেষণ (ডেমো / প্রাথমিক উদাহরণ)।',
    aiCoverageEn: 'Leaf lesion screening and fruit damage pattern check (Demo / Preliminary Example).'
  },
  {
    id: 'jute',
    nameBn: 'পাট',
    nameEn: 'Jute (Golden Fiber)',
    botanicalName: 'Corchorus olitorius',
    categoryBn: 'প্রধান আঁশ ও অর্থকরী ফসল',
    categoryEn: 'Golden Fiber & Cash Crop',
    image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
    shortDescBn: 'বাংলাদেশের সোনালী আঁশ। বিছাপোকা, হলুদ মাকড় ও কাণ্ড পচা রোগের কার্যকর প্রতিরোধ ও বালাই ব্যবস্থাপনা।',
    shortDescEn: 'Bangladesh’s iconic Golden Fiber. Timely guidance for jute hairy caterpillar, yellow mite, and stem rot.',
    fullDescBn: 'বর্ষা মৌসুমে পাটের কাণ্ড পচা ও বিছাপোকার আক্রমণ ফসল নষ্ট করে ফেলে। সময়মতো লক্ষণ চিহ্নিতকরণ এবং পরিমিত জৈব বা অনুমোদিত বালাইনাশকের মাধ্যমে আঁশের মান ও ফলন বৃদ্ধি পায়।',
    fullDescEn: 'Jute stems are vulnerable to Macrophomina phaseolina fungal stem rot and Spilosoma obliqua caterpillar infestations. Timely advisory protects fiber quality and yield.',
    commonDiseasesBn: ['বিছাপোকা (Hairy Caterpillar)', 'হলুদ মাকড় (Yellow Mite)', 'কাণ্ড পচা রোগ (Stem Rot)', 'কালো পট্টি রোগ'],
    commonDiseasesEn: ['Jute Hairy Caterpillar', 'Yellow Mite', 'Stem Rot (Macrophomina)', 'Black Band'],
    seasonBn: 'চৈত্র – শ্রাবণ (মার্চ – জুলাই)',
    seasonEn: 'Kharif-1 (March – July)',
    aiCoverageBn: 'পাতা ও কাণ্ডের ক্ষতির প্রাথমিক লক্ষণ স্ক্যান (ডেমো / প্রাথমিক উদাহরণ)।',
    aiCoverageEn: 'Foliar damage and fiber lesion screening (Demo / Preliminary Example).'
  },
  {
    id: 'maize',
    nameBn: 'ভুট্টা',
    nameEn: 'Maize (Corn)',
    botanicalName: 'Zea mays',
    categoryBn: 'খাদ্যশস্য ও পশুখাদ্য ফসল',
    categoryEn: 'Cereal Grain & Fodder',
    image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80',
    shortDescBn: 'দ্রুত বর্ধনশীল প্রধান দানাদার ফসল। ফল আর্মিওয়ার্ম (FAW) এবং পাতার ব্লাইট রোগের প্রতিরোধে কার্যকর পরামর্শ।',
    shortDescEn: 'Fast-expanding high-yield cereal. Effective defense against Fall Armyworm (FAW) and northern corn leaf blight.',
    fullDescBn: 'ভুট্টা খেতের প্রধান শত্রু সর্বগ্রাসী ফল আর্মিওয়ার্ম (Fall Armyworm)। এছাড়া মে দিবস পাতা পোড়া রোগ ফলন কমায়। ফেরোমোন ফাঁদ, জৈব দমন ও সুষম সার প্রয়োগে লাভজনক ভুট্টার উৎপাদন নিশ্চিত করা সম্ভব।',
    fullDescEn: 'Invasive Fall Armyworm (FAW) can decimate maize whorls in days. AgroHelper delivers early whorl damage symptom matching and integrated pest management steps.',
    commonDiseasesBn: ['ফল আর্মিওয়ার্ম (Fall Armyworm - FAW)', 'টার্সিকাম লিফ ব্লাইট (Leaf Blight)', 'কাণ্ড পচা ও উইভিল পোকা', 'মোরচা রোগ (Common Rust)'],
    commonDiseasesEn: ['Fall Armyworm (Spodoptera frugiperda)', 'Turcicum Leaf Blight', 'Stalk Rot', 'Common Rust'],
    seasonBn: 'কার্তিক – বৈশাখ (রবি ও খরিফ)',
    seasonEn: 'November – April (Primary Rabi)',
    aiCoverageBn: 'পাতার খাঁজ ও ডালের ক্ষতির প্রাথমিক প্যাটার্ন স্ক্রিনিং (ডেমো / প্রাথমিক উদাহরণ)।',
    aiCoverageEn: 'Whorl damage and foliar blight screening (Demo / Preliminary Example).'
  }
];
