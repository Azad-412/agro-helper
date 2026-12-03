export interface FaqItem {
  id: string;
  category: 'general' | 'ai' | 'photo' | 'expert' | 'cost';
  categoryLabelBn: string;
  categoryLabelEn: string;
  questionBn: string;
  questionEn: string;
  answerBn: string;
  answerEn: string;
}

export const FAQ_DATA: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'general',
    categoryLabelBn: 'সাধারণ তথ্য',
    categoryLabelEn: 'General',
    questionBn: 'AgroHelper কী এবং এটি কীভাবে কৃষকদের সহায়তা করে?',
    questionEn: 'What is AgroHelper and how does it assist farmers?',
    answerBn: 'AgroHelper হলো বাংলাদেশের কৃষকদের জন্য একটি আধুনিক বাংলা কৃষি পরামর্শ সেবা। কৃষক তার আক্রান্ত ফসলের ছবি তুলে ও সমস্যার বিবরণ লিখে পাঠালে প্রথমে কৃত্রিম বুদ্ধিমত্তা (AI) প্রাথমিক রোগ লক্ষণ স্ক্রিন করে এবং পরবর্তীতে যাচাইকৃত কৃষি বিজ্ঞানীরা চূড়ান্ত ফসল পরিচর্যা পরিকল্পনা ও পরামর্শ প্রদান করেন।',
    answerEn: 'AgroHelper is a specialized Bangla-first agricultural consultation platform for Bangladeshi farmers. Farmers submit crop photos and details; AI performs preliminary anomaly detection, followed by official care plans and expert advice from verified agricultural specialists.'
  },
  {
    id: 'faq-2',
    category: 'ai',
    categoryLabelBn: 'এআই বিশ্লেষণ',
    categoryLabelEn: 'AI Analysis',
    questionBn: 'AI-এর রোগ বিশ্লেষণ কতটা নির্ভুল এবং এটি কি চূড়ান্ত পরামর্শ?',
    questionEn: 'How accurate is the AI diagnostic and is it the final advice?',
    answerBn: 'না, AI বিশ্লেষণ কেবল একটি প্রাথমিক দিকনির্দেশনা (ডেমো / প্রাথমিক উদাহরণ স্ক্রিনিং)। এটি রোগ বা পোকার সম্ভাব্য লক্ষণ শনাক্ত করতে সহায়তা করে যাতে কৃষক তাৎক্ষণিক ধারণা পান। তবে ক্ষতিকারক ওষুধ প্রয়োগের ঝুঁকি এড়াতে প্রতিটি কেস যাচাইকৃত কৃষি বিশেষজ্ঞ দ্বারা পর্যালোচনা করার পরেই চূড়ান্ত পরিচর্যা পরিকল্পনা নিশ্চিত করা হয়।',
    answerEn: 'No, AI analysis is strictly preliminary screening (Demo / Preliminary Example). It offers rapid insight into possible fungal, viral, or pest causes. To prevent incorrect pesticide misuse, every case is reviewed and verified by an agricultural specialist before final care plans are issued.'
  },
  {
    id: 'faq-3',
    category: 'photo',
    categoryLabelBn: 'ছবি তোলার নিয়ম',
    categoryLabelEn: 'Photography Tips',
    questionBn: 'আক্রান্ত ফসলের সঠিক ছবি কীভাবে তুলতে হবে?',
    questionEn: 'How should photos of infected crops be captured for best results?',
    answerBn: '১) দিনের স্বাভাবিক আলোতে পরিষ্কার ছবি তুলুন।\n২) আক্রান্ত পাতার ক্লোজ-আপ এবং পুরো গাছের ১টি সামগ্রিক ছবি নিন।\n৩) পাতার উপরিভাগ ও নিচের পিঠ উভয় দিক দেখানোর চেষ্টা করুন।\n৪) ঝাপসা বা অতিরিক্ত রোদে চকচক করা ছবি এড়িয়ে চলুন।',
    answerEn: '1) Take clear photos in natural daylight.\n2) Capture a close-up of infected leaves/fruits and one broad shot of the plant.\n3) Capture both upper and lower leaf surfaces.\n4) Avoid blurry, out-of-focus, or extreme glare shots.'
  },
  {
    id: 'faq-4',
    category: 'expert',
    categoryLabelBn: 'বিশেষজ্ঞ প্যানেল',
    categoryLabelEn: 'Expert Panel',
    questionBn: 'AgroHelper-এর বিশেষজ্ঞ প্যানেলে কারা রয়েছেন?',
    questionEn: 'Who is on the AgroHelper expert panel?',
    answerBn: 'আমাদের প্যানেলে কৃষি সম্প্রসারণ, উদ্ভিদ রোগতত্ত্ব ও কীটতত্ত্ব বিষয়ের অভিজ্ঞ গবেষক ও কৃষিবিদদের যুক্ত করার পরিকল্পনা রয়েছে। (বর্তমান ডেমো সংস্করণে প্রদর্শিত প্রোফাইলগুলো নমুনা ডেমো প্রোফাইল হিসেবে সংরক্ষিত)। প্রতিটি নিবন্ধিত বিশেষজ্ঞের প্রাতিষ্ঠানিক পরিচয়পত্র ও যোগ্যতা অ্যাডমিন প্যানেল কর্তৃক কঠোরভাবে যাচাই করা হয়।',
    answerEn: 'Our network collaborates with qualified agronomists, plant pathologists, and extension specialists. (Current platform profiles are sample/demo profiles for development demonstration purposes). Every registered specialist undergoes strict credential verification by platform administrators before handling cases.'
  },
  {
    id: 'faq-5',
    category: 'cost',
    categoryLabelBn: 'খরচ ও সেবা',
    categoryLabelEn: 'Pricing & Service',
    questionBn: 'AgroHelper সেবা ব্যবহারের জন্য কি কোনো ফি দিতে হবে?',
    questionEn: 'Is there any fee to use AgroHelper consultation?',
    answerBn: 'বর্তমান প্রাথমিক পর্যায়ে প্রান্তিক কৃষকদের জন্য মৌলিক ফসলি পরামর্শ সেবা সম্পূর্ণ বিনামূল্যে উন্মুক্ত। ভবিষ্যতে বিশেষায়িত অন-ফিল্ড ডায়াগনস্টিক ও জরুরি ভিডিও ভিজিটের জন্য নামমাত্র সরকারি রেটে সেবা ফি চালু হতে পারে।',
    answerEn: 'During initial stages, core crop consultation is accessible free of charge for grassroots farmers. Subsidized nominal fees may apply for future advanced diagnostics or real-time consultations.'
  },
  {
    id: 'faq-6',
    category: 'general',
    categoryLabelBn: 'সাধারণ তথ্য',
    categoryLabelEn: 'General',
    questionBn: 'বর্তমানে কোন কোন ফসল এগ্রোহেল্পারে সমর্থিত?',
    questionEn: 'Which crops are currently supported in AgroHelper?',
    answerBn: 'প্রাথমিক পর্যায়ে আমরা দেশের অন্যতম প্রধান খাদ্যশস্য "ধান", সবজি ফসল "টমেটো" এবং প্রধান শীতকালীন অর্থকরী "আলু" নিয়ে কাজ করছি। শীঘ্রই ভুট্টা, বেগুন, মরিচ এবং আম-লিচু যুক্ত হবে।',
    answerEn: 'In this initial phase, we support major staple "Rice (Paddy)", high-value vegetable "Tomato", and winter tuber "Potato". Maize, brinjal, chili, and horticultural fruits will be onboarded soon.'
  }
];
