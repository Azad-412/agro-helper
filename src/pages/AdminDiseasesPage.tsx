import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import { cropsApi } from '../services/api';
import {
  Bug,
  Search,
  Filter,
  Plus,
  AlertTriangle,
  ShieldCheck,
  Sprout,
  Activity,
  Layers,
  Thermometer,
  CloudRain,
  Beaker,
  CheckCircle2,
  X,
  ExternalLink,
  Info
} from 'lucide-react';
import { Button } from '../components/common/Button';

export interface DiseaseRecord {
  id: string;
  nameBn: string;
  nameEn: string;
  scientificName: string;
  type: 'fungal' | 'bacterial' | 'insect' | 'viral';
  crops: string[];
  severity: 'critical' | 'high' | 'medium';
  symptomsBn: string;
  weatherTriggersBn: string;
  activeIngredientsBn: string;
  ipmOrganicBn: string;
  status: 'active' | 'under_review';
}

const INITIAL_DISEASES: DiseaseRecord[] = [
  {
    id: 'dis-1',
    nameBn: 'নাবি ধসা (লেট ব্লাইট)',
    nameEn: 'Late Blight',
    scientificName: 'Phytophthora infestans',
    type: 'fungal',
    crops: ['আলু', 'টমেটো'],
    severity: 'critical',
    symptomsBn: 'পাতায় পানিভেজা বাদামী বা কালচে দাগ, পাতার নিচে সাদা পাউডারের মতো ছত্রাকের উপস্থিতি এবং দ্রুত পুরো গাছ পচে যাওয়া।',
    weatherTriggersBn: 'টানা কুয়াশাচ্ছন্ন আর্দ্র আবহাওয়া, তাপমাত্রা ১২-২২° সেলসিয়াস এবং শিশির জমে থাকা।',
    activeIngredientsBn: 'ম্যানকোজেব (Mancozeb 64%) + মেটালেক্সিল (Metalaxyl 8%) অথবা সাইমোক্সানিল মিশ্রণ স্প্রে।',
    ipmOrganicBn: 'রোগমুক্ত প্রত্যয়িত বীজ ব্যবহার, সুষম পটাশ সার এবং অতিরিক্ত সেচ নিয়ন্ত্রণ।',
    status: 'active'
  },
  {
    id: 'dis-2',
    nameBn: 'ধানের ব্লাস্ট রোগ (পাতা ও নেক ব্লাস্ট)',
    nameEn: 'Rice Blast',
    scientificName: 'Magnaporthe oryzae',
    type: 'fungal',
    crops: ['ধান'],
    severity: 'critical',
    symptomsBn: 'পাতায় দুপ্রান্ত চোখা বা নৌকার আকৃতির বাদামী দাগ যার মাঝখানে ছাই রঙ এবং শিষের গোড়া কালো হয়ে শিষ মরে চিটা হওয়া।',
    weatherTriggersBn: 'রাতে ঠাণ্ডা এবং দিনে গরম, কুয়াশা ও গুঁড়ি গুঁড়ি বৃষ্টি এবং জমিতে অতিরিক্ত ইউরিয়া সার প্রয়োগ।',
    activeIngredientsBn: 'ট্রাইসাইক্লাজল (Tricyclazole 75 WP) অথবা ট্রাইফ্লক্সিস্ট্রবিন + টেবুকোনাজল।',
    ipmOrganicBn: 'ইউরিয়ার উপরিপ্রয়োগ সীমিত রাখা, জমি শুকানো এবং আক্রমণ প্রতিরোধী ব্রি জাত চাষ।',
    status: 'active'
  },
  {
    id: 'dis-3',
    nameBn: 'ধানের মাজরা পোকা',
    nameEn: 'Yellow Stem Borer',
    scientificName: 'Scirpophaga incertulas',
    type: 'insect',
    crops: ['ধান'],
    severity: 'high',
    symptomsBn: 'কুশি অবস্থায় মাঝের কুশি শুকিয়ে মরা ডিগ (Dead heart) এবং শিষ বের হওয়ার সময় চিটা বা সাদা শিষ (White head)।',
    weatherTriggersBn: 'উষ্ণ ও আর্দ্র জলবায়ু, বিশেষ করে রোপা আমন ও বোরো মৌসুমে কুশি আসার সময়ে।',
    activeIngredientsBn: 'ক্লোরান্ট্রানিলিপ্রোল (Chlorantraniliprole 0.4% GR) অথবা কার্বোফিউরান অনুমোদিত মাত্রায়।',
    ipmOrganicBn: 'জমিতে ডালপালা পুঁতে পার্চিং (পাখি বসার ব্যবস্থা) এবং ডিমের গাদা সংগ্রহ করে ধ্বংস করা।',
    status: 'active'
  },
  {
    id: 'dis-4',
    nameBn: 'বাদামী গাছফড়িং (কারেন্ট পোকা / বিপিএইচ)',
    nameEn: 'Brown Plant Hopper (BPH)',
    scientificName: 'Nilaparvata lugens',
    type: 'insect',
    crops: ['ধান'],
    severity: 'critical',
    symptomsBn: 'গাছের গোড়ায় দলবদ্ধভাবে রস চুষে খায়, জমিতে গোল গোল হয়ে ধানগাছ পুড়ে যাওয়ার মতো শুকিয়ে পড়ে যায় (Hopper burn)।',
    weatherTriggersBn: 'ঘন রোপণ, ছায়াযুক্ত জমি, অতিরিক্ত আর্দ্রতা এবং নির্বিচারে রাসায়নিক প্রয়োগে উপকারী পোকা ধ্বংস হলে।',
    activeIngredientsBn: 'পাইমেট্রোজিন (Pymetrozine 50 WG) অথবা ডাইনোটেফিউরান (Dinotefuran 20 SG)।',
    ipmOrganicBn: 'জমির পানি সরিয়ে ৩-৪ দিন শুকানো, আলোক ফাঁদ স্থাপন এবং নির্দিষ্ট দূরত্বে বিলি কাটা (আলোক আলো বাতাস)।',
    status: 'active'
  },
  {
    id: 'dis-5',
    nameBn: 'ব্যাকটেরিয়াল লিফ ব্লাইট (বিএলবি)',
    nameEn: 'Bacterial Leaf Blight',
    scientificName: 'Xanthomonas oryzae',
    type: 'bacterial',
    crops: ['ধান'],
    severity: 'high',
    symptomsBn: 'পাতার শীর্ষভাগ বা কিনারা থেকে ঢেউ খেলানো হলুদ দাগ শুকিয়ে তামাকের রঙের মতো সাদাটে হওয়া।',
    weatherTriggersBn: 'ঝড়ো বাতাসসহ প্রবল বৃষ্টিপাত, জলাবদ্ধতা এবং নাইট্রোজেনের আধিক্য।',
    activeIngredientsBn: 'কপার অক্সিক্লোরাইড অথবা কপার হাইড্রোক্সাইড অনুমোদিত অনুপাতে স্প্রে।',
    ipmOrganicBn: 'ইউরিয়া বন্ধ রেখে বিঘাপ্রতি ৫ কেজি অতিরিক্ত পটাশ সার প্রয়োগ ও নিষ্কাশন ব্যবস্থা।',
    status: 'active'
  },
  {
    id: 'dis-6',
    nameBn: 'বেগুনের ডগা ও ফল ছিদ্রকারী পোকা',
    nameEn: 'Brinjal Shoot & Fruit Borer',
    scientificName: 'Leucinodes orbonalis',
    type: 'insect',
    crops: ['বেগুন'],
    severity: 'high',
    symptomsBn: 'কচি ডগার ভেতর শুঁয়োপোকা ঢুকে কুরে কুরে খায় ফলে ডগা নেতিয়ে শুকিয়ে যায় এবং ফলে ছিদ্র দেখা যায়।',
    weatherTriggersBn: 'উষ্ণ ও আর্দ্র আবহাওয়ায় সারা বছরই আক্রমণ হতে পারে।',
    activeIngredientsBn: 'এমামেক্টিন বেনজোয়েট (Emamectin Benzoate 5 SG) অথবা স্পাইনোস্যাড (Spinosad)।',
    ipmOrganicBn: 'সেক্স ফেরোমন ফাঁদ ব্যবহার, আক্রান্ত ডগা ও ফল হাত দিয়ে কেটে ধ্বংস করা।',
    status: 'active'
  },
  {
    id: 'dis-7',
    nameBn: 'টমেটোর আর্লি ব্লাইট (আগাম ধসা)',
    nameEn: 'Early Blight',
    scientificName: 'Alternaria solani',
    type: 'fungal',
    crops: ['টমেটো', 'আলু'],
    severity: 'medium',
    symptomsBn: 'নিচের পাতায় সমকেন্দ্রিক বৃত্তাকার রিংযুক্ত বাদামী দাগ (Target board effect) এবং পাতা শুকিয়ে ঝরে পড়া।',
    weatherTriggersBn: 'উষ্ণ আবহাওয়া ও ঘন ঘন বৃষ্টিপাতের ফলে উচ্চ আর্দ্রতা।',
    activeIngredientsBn: 'অ্যাজোক্সিস্ট্রবিন + ডাইফেনোকোনাজল অথবা প্রোপিনেব স্প্রে।',
    ipmOrganicBn: 'গাছের গোড়ায় মালচিং করা এবং রোগাক্রান্ত নিচের পাতা কেটে ফেলা।',
    status: 'active'
  },
  {
    id: 'dis-8',
    nameBn: 'সরিষার জাব পোকা (এফিড)',
    nameEn: 'Mustard Aphid',
    scientificName: 'Lipaphis erysimi',
    type: 'insect',
    crops: ['সরিষা'],
    severity: 'high',
    symptomsBn: 'ফুল ও কচি ফলে শত শত ক্ষুদ্র পোকা দলবেঁধে রস চুষে খায়, গাছ চিটা হয়ে বীজ অপুষ্ট থাকে।',
    weatherTriggersBn: 'শীতকালে মেঘলা বা কুয়াশাচ্ছন্ন আবহাওয়া অব্যাহত থাকলে দ্রুত বংশবৃদ্ধি ঘটে।',
    activeIngredientsBn: 'ইমিডাক্লোপ্রিড (Imidacloprid 20 SL) অথবা অ্যাসিটামিপ্রিড স্প্রে।',
    ipmOrganicBn: 'আগেভাগে সরিষা বপন করা এবং হলুদ আঠালো ফাঁদ (Yellow sticky trap) স্থাপন।',
    status: 'active'
  }
];

export const AdminDiseasesPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [diseases, setDiseases] = useState<DiseaseRecord[]>(() => {
    const saved = localStorage.getItem('agrohelper_diseases_db');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return INITIAL_DISEASES;
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCrop, setSelectedCrop] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedDetail, setSelectedDetail] = useState<DiseaseRecord | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Disease Form State
  const [formNameBn, setFormNameBn] = useState('');
  const [formNameEn, setFormNameEn] = useState('');
  const [formScientific, setFormScientific] = useState('');
  const [formType, setFormType] = useState<'fungal' | 'bacterial' | 'insect' | 'viral'>('fungal');
  const [formCrops, setFormCrops] = useState('');
  const [formSeverity, setFormSeverity] = useState<'critical' | 'high' | 'medium'>('high');
  const [formSymptoms, setFormSymptoms] = useState('');
  const [formTriggers, setFormTriggers] = useState('');
  const [formActiveIngredients, setFormActiveIngredients] = useState('');
  const [formIpm, setFormIpm] = useState('');

  // Persist to local storage
  const saveDiseases = (updated: DiseaseRecord[]) => {
    setDiseases(updated);
    localStorage.setItem('agrohelper_diseases_db', JSON.stringify(updated));
  };

  const handleAddDisease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNameBn.trim()) {
      showToast(t('বাংলা নাম আবশ্যক!', 'Bangla name is required!'), 'error');
      return;
    }

    const newRecord: DiseaseRecord = {
      id: `dis-${Date.now().toString(36)}`,
      nameBn: formNameBn,
      nameEn: formNameEn || formNameBn,
      scientificName: formScientific || 'Scientific agent recorded',
      type: formType,
      crops: formCrops.split(',').map(s => s.trim()).filter(Boolean),
      severity: formSeverity,
      symptomsBn: formSymptoms,
      weatherTriggersBn: formTriggers,
      activeIngredientsBn: formActiveIngredients,
      ipmOrganicBn: formIpm,
      status: 'active'
    };

    const updated = [newRecord, ...diseases];
    saveDiseases(updated);
    setIsAddModalOpen(false);

    // Reset Form
    setFormNameBn('');
    setFormNameEn('');
    setFormScientific('');
    setFormCrops('');
    setFormSymptoms('');
    setFormTriggers('');
    setFormActiveIngredients('');
    setFormIpm('');

    showToast(t('নতুন বালাই/রোগ ডাটাবেজে যুক্ত হয়েছে!', 'New pest/disease added to database!'), 'success');
  };

  // Filtered List
  const filtered = diseases.filter(d => {
    const matchesSearch = 
      d.nameBn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.scientificName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.crops.some(c => c.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = selectedType === 'all' || d.type === selectedType;
    const matchesCrop = selectedCrop === 'all' || d.crops.includes(selectedCrop);
    const matchesSeverity = selectedSeverity === 'all' || d.severity === selectedSeverity;

    return matchesSearch && matchesType && matchesCrop && matchesSeverity;
  });

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">

        {/* Header Banner */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <Bug className="w-5 h-5 text-emerald-600" />
              <span>{t('কৃষি ও ফসল সুরক্ষা ডাটাবেজ', 'Crop Protection & Pathology Database')}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">
              {t('বালাই ও রোগ ডাটাবেজ (Disease & Pest Database)', 'Crop Pest & Disease Database')}
            </h1>
            <p className="text-slate-500 text-xs mt-1">
              {t(
                'বাংলাদেশের প্রধান প্রধান ফসলের রোগ ও ক্ষতিকর বালাইয়ের বৈজ্ঞানিক বিবরণ, পরিবেশগত উদ্দীপক ও আধুনিক আইপিএম ব্যবস্থাপনা।',
                'Comprehensive plant pathology repository featuring etiology, symptomology, agro-climatic triggers, and IPM chemical therapeutics.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsAddModalOpen(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              {t('নতুন রোগ/বালাই যোগ করুন', 'Add Disease/Pest')}
            </Button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500">{t('মোট নথিভুক্ত বালাই', 'Total Records')}</span>
            <p className="text-2xl font-black text-slate-900 mt-1">{diseases.length}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-rose-600">{t('মারাত্মক (Critical)', 'Critical Severity')}</span>
            <p className="text-2xl font-black text-rose-600 mt-1">
              {diseases.filter(d => d.severity === 'critical').length}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-amber-600">{t('ছত্রাকজনিত রোগ', 'Fungal Diseases')}</span>
            <p className="text-2xl font-black text-amber-600 mt-1">
              {diseases.filter(d => d.type === 'fungal').length}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-emerald-600">{t('কীটশত্রু / পোকা', 'Insect Pests')}</span>
            <p className="text-2xl font-black text-emerald-600 mt-1">
              {diseases.filter(d => d.type === 'insect').length}
            </p>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center gap-3">
          
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t('রোগের নাম, বৈজ্ঞানিক নাম বা ফসল লিখে খুঁজুন...', 'Search by disease name, pathogen, or crop...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold focus:outline-hidden"
            >
              <option value="all">{t('সকল ধরন (All Types)', 'All Types')}</option>
              <option value="fungal">{t('ছত্রাকজনিত (Fungal)', 'Fungal')}</option>
              <option value="bacterial">{t('ব্যাকটেরিয়াজনিত (Bacterial)', 'Bacterial')}</option>
              <option value="insect">{t('কীটশত্রু (Insect Pest)', 'Insect Pest')}</option>
              <option value="viral">{t('ভাইরাসজনিত (Viral)', 'Viral')}</option>
            </select>

            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold focus:outline-hidden"
            >
              <option value="all">{t('সকল ফসল (All Crops)', 'All Crops')}</option>
              <option value="ধান">ধান (Rice)</option>
              <option value="আলু">আলু (Potato)</option>
              <option value="টমেটো">টমেটো (Tomato)</option>
              <option value="বেগুন">বেগুন (Brinjal)</option>
              <option value="সরিষা">সরিষা (Mustard)</option>
            </select>

            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold focus:outline-hidden"
            >
              <option value="all">{t('সকল তীব্রতা', 'All Severity')}</option>
              <option value="critical">{t('মারাত্মক (Critical)', 'Critical')}</option>
              <option value="high">{t('উচ্চ (High)', 'High')}</option>
              <option value="medium">{t('মাঝারি (Medium)', 'Medium')}</option>
            </select>
          </div>

        </div>

        {/* Disease Records Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                    item.type === 'fungal' ? 'bg-amber-100 text-amber-800' :
                    item.type === 'bacterial' ? 'bg-blue-100 text-blue-800' :
                    item.type === 'insect' ? 'bg-rose-100 text-rose-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {item.type}
                  </span>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    item.severity === 'critical' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                    item.severity === 'high' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {item.severity}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base mt-2">{item.nameBn}</h3>
                <p className="text-xs text-slate-500 font-mono italic">{item.scientificName}</p>

                <div className="flex flex-wrap gap-1 mt-2.5">
                  {item.crops.map((c, i) => (
                    <span key={i} className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md">
                      {c}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                  {item.symptomsBn}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-mono">ID: {item.id}</span>
                <button
                  type="button"
                  onClick={() => setSelectedDetail(item)}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                >
                  <span>{t('বিস্তারিত প্রতিকার', 'View Remedies')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Bug className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-600 font-bold text-sm">{t('কোনো বালাই বা রোগ তথ্য পাওয়া যায়নি।', 'No pest or disease records found.')}</p>
            <p className="text-slate-400 text-xs mt-1">{t('অনুসন্ধান বা ফিল্টার পরিবর্তন করে দেখুন।', 'Try adjusting your search terms or filters.')}</p>
          </div>
        )}

      </div>

      {/* Details Modal */}
      {selectedDetail && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto space-y-4 shadow-xl">
            
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] uppercase font-bold text-emerald-700 tracking-wider">
                  {selectedDetail.type} • {selectedDetail.severity}
                </span>
                <h2 className="text-xl font-black text-slate-900 mt-0.5">{selectedDetail.nameBn}</h2>
                <p className="text-xs text-slate-500 font-mono italic">{selectedDetail.scientificName} ({selectedDetail.nameEn})</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                  <Sprout className="w-4 h-4 text-emerald-600" />
                  <span>{t('আক্রান্ত ফসলসমূহ:', 'Affected Host Crops:')}</span>
                </h4>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {selectedDetail.crops.map((c, i) => (
                    <span key={i} className="px-2.5 py-1 bg-emerald-50 text-emerald-800 font-semibold rounded-lg border border-emerald-200">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-rose-600" />
                  <span>{t('রোগের লক্ষণ ও শনাক্তকরণ:', 'Symptomology & Identification:')}</span>
                </h4>
                <p className="text-slate-700 mt-1 leading-relaxed">{selectedDetail.symptomsBn}</p>
              </div>

              <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200">
                <h4 className="font-bold text-amber-900 flex items-center gap-1.5">
                  <CloudRain className="w-4 h-4 text-amber-700" />
                  <span>{t('পরিবেশগত ও আবহাওয়া উদ্দীপক:', 'Agro-Climatic Triggers:')}</span>
                </h4>
                <p className="text-amber-800 mt-1 leading-relaxed">{selectedDetail.weatherTriggersBn}</p>
              </div>

              <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200">
                <h4 className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <Beaker className="w-4 h-4 text-emerald-700" />
                  <span>{t('প্রস্তাবিত রাসায়নিক প্রতিকার (Active Ingredients):', 'Chemical Therapeutics:')}</span>
                </h4>
                <p className="text-emerald-800 mt-1 leading-relaxed font-medium">{selectedDetail.activeIngredientsBn}</p>
              </div>

              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200">
                <h4 className="font-bold text-blue-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  <span>{t('সমন্বিত বালাই ব্যবস্থাপনা (IPM) ও জৈব পদ্ধতি:', 'IPM & Cultural Prevention:')}</span>
                </h4>
                <p className="text-blue-800 mt-1 leading-relaxed">{selectedDetail.ipmOrganicBn}</p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setSelectedDetail(null)}>
                {t('বন্ধ করুন', 'Close')}
              </Button>
            </div>

          </div>
        </div>
      )}

      {/* Add New Disease Record Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-slate-900 text-lg">
                {t('নতুন রোগ বা বালাই নথিভুক্তকরণ', 'Register New Pest / Disease')}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDisease} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t('বাংলা নাম *', 'Bangla Name *')}</label>
                  <input
                    type="text"
                    required
                    value={formNameBn}
                    onChange={(e) => setFormNameBn(e.target.value)}
                    placeholder="যেমন: ধানের ব্লাস্ট"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t('ইংরেজি নাম', 'English Name')}</label>
                  <input
                    type="text"
                    value={formNameEn}
                    onChange={(e) => setFormNameEn(e.target.value)}
                    placeholder="e.g. Rice Blast"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t('রোগের ধরন', 'Pathogen Type')}</label>
                  <select
                    value={formType}
                    onChange={(e: any) => setFormType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    <option value="fungal">ছত্রাকজনিত (Fungal)</option>
                    <option value="bacterial">ব্যাকটেরিয়াজনিত (Bacterial)</option>
                    <option value="insect">কীটশত্রু (Insect Pest)</option>
                    <option value="viral">ভাইরাসজনিত (Viral)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t('ঝুঁকির তীব্রতা', 'Severity Level')}</label>
                  <select
                    value={formSeverity}
                    onChange={(e: any) => setFormSeverity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    <option value="critical">মারাত্মক (Critical)</option>
                    <option value="high">উচ্চ (High)</option>
                    <option value="medium">মাঝারি (Medium)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{t('আক্রান্ত ফসলসমূহ (কমা দিয়ে পৃথক করুন)', 'Host Crops (comma separated)')}</label>
                <input
                  type="text"
                  value={formCrops}
                  onChange={(e) => setFormCrops(e.target.value)}
                  placeholder="ধান, আলু, গম"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{t('রোগের মূল লক্ষণ ও শনাক্তকরণ', 'Symptoms')}</label>
                <textarea
                  rows={2}
                  value={formSymptoms}
                  onChange={(e) => setFormSymptoms(e.target.value)}
                  placeholder="পাতায় নৌকার মতো দাগ..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{t('প্রস্তাবিত রাসায়নিক প্রতিকার (Active Ingredients)', 'Chemical Treatment')}</label>
                <input
                  type="text"
                  value={formActiveIngredients}
                  onChange={(e) => setFormActiveIngredients(e.target.value)}
                  placeholder="Tricyclazole 75 WP..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsAddModalOpen(false)}>
                  {t('বাতিল', 'Cancel')}
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  {t('সংরক্ষণ করুন', 'Save Record')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
};
