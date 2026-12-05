import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Sparkles,
  UploadCloud,
  X,
  Camera,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Info,
  Sprout,
  MapPin,
  Calendar,
  HelpCircle
} from 'lucide-react';
import { diagnosisApi } from '../services/api';

const COMMON_CROPS = [
  'ধান (Rice)',
  'গম (Wheat)',
  'ভুট্টা (Maize)',
  'আলু (Potato)',
  'টমেটো (Tomato)',
  'বেগুন (Brinjal)',
  'মরিচ (Chili)',
  'পেঁয়াজ (Onion)',
  'রসুন (Garlic)',
  'পাট (Jute)',
  'সরিষা (Mustard)',
  'আম (Mango)',
  'কলা (Banana)',
  'লিচু (Litchi)',
  'পেঁপে (Papaya)',
  'লাউ / শসা (Gourd/Cucumber)',
  'অন্যান্য ফসল'
];

const AFFECTED_PARTS = [
  'পাতা (Leaves)',
  'কাণ্ড ও ডাল (Stem & Branches)',
  'শিকড় / মূল (Roots)',
  'ফুল (Flowers)',
  'ফল ও দানা (Fruit & Pods/Grains)',
  'সমগ্র গাছ (Whole Plant)'
];

const GROWTH_STAGES = [
  'বীজতলা / অঙ্কুরোদগম (Seedling / Germination)',
  'অঙ্গজ বৃদ্ধি পর্যায় (Vegetative Growth)',
  'ফুল ও কুঁড়ি আসা (Flowering / Budding)',
  'ফল বা দানা গঠন পর্যায় (Fruiting / Grain Filling)',
  'পরিপক্কতা ও ফসল কাটার কাছাকাছি (Maturity / Harvesting)'
];

export const FarmerDiagnosisNewPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State (11 Fields)
  const [cropName, setCropName] = useState('');
  const [customCropName, setCustomCropName] = useState('');
  const [cropVariety, setCropVariety] = useState('');
  const [affectedPart, setAffectedPart] = useState('');
  const [cropAgeStage, setCropAgeStage] = useState('');
  const [affectedArea, setAffectedArea] = useState('');
  const [symptomsDescription, setSymptomsDescription] = useState('');
  const [symptomsStartedAt, setSymptomsStartedAt] = useState('');
  const [previousTreatment, setPreviousTreatment] = useState('');
  const [division, setDivision] = useState('');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  // Images state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    addFiles(files);
  };

  const addFiles = (files: File[]) => {
    setError(null);
    const validExtensions = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const newFiles: File[] = [];
    const newPreviews: string[] = [];

    if (selectedFiles.length + files.length > 5) {
      setError('সর্বোচ্চ ৫টি ছবি আপলোড করা যাবে।');
      return;
    }

    for (const file of files) {
      if (!validExtensions.includes(file.type)) {
        setError(`"${file.name}" সমর্থিত নয়। শুধুমাত্র JPG, PNG বা WEBP ফাইল আপলোড করুন।`);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError(`"${file.name}" ফাইলের সাইজ ১০ মেগাবাইটের বেশি। ছোট সাইজের ছবি দিন।`);
        return;
      }
      newFiles.push(file);
      newPreviews.push(URL.createObjectURL(file));
    }

    setSelectedFiles(prev => [...prev, ...newFiles]);
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const actualCrop = cropName === 'অন্যান্য ফসল' ? customCropName : cropName;
    if (!actualCrop || !actualCrop.trim()) {
      setError('অনুগ্রহ করে ফসলের নাম সিলেক্ট বা লিখুন।');
      return;
    }

    if (!affectedPart) {
      setError('আক্রান্ত অংশ নির্বাচন করুন।');
      return;
    }

    if (!symptomsDescription.trim()) {
      setError('সমস্যা বা রোগের লক্ষণের বিবরণ প্রদান করুন।');
      return;
    }

    if (selectedFiles.length === 0) {
      setError('সঠিক রোগ নির্ণয়ের জন্য অন্তত একটি স্পষ্ট ছবি আপলোড করা আবশ্যক।');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('cropName', actualCrop);
      if (cropVariety) formData.append('cropVariety', cropVariety);
      formData.append('affectedPart', affectedPart);
      if (cropAgeStage) formData.append('cropAgeStage', cropAgeStage);
      if (affectedArea) formData.append('affectedArea', affectedArea);
      formData.append('symptomsDescription', symptomsDescription);
      if (symptomsStartedAt) formData.append('symptomsStartedAt', symptomsStartedAt);
      if (previousTreatment) formData.append('previousTreatment', previousTreatment);
      if (division) formData.append('division', division);
      if (district) formData.append('district', district);
      if (upazila) formData.append('upazila', upazila);
      if (additionalNotes) formData.append('additionalNotes', additionalNotes);

      for (const file of selectedFiles) {
        formData.append('images', file);
      }

      const res = await diagnosisApi.createCase(formData);

      if (res.success && res.data?.caseId) {
        navigate(`/dashboard/farmer/diagnosis/${res.data.caseId}/tracking`);
      } else {
        setError(res.message || 'আবেদন জমা দিতে সমস্যা হয়েছে।');
      }
    } catch (err: any) {
      setError(err?.message || 'আবেদন জমা দিতে সমস্যা হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Back button */}
      <div>
        <Link
          to="/dashboard/farmer/diagnosis"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-emerald-600 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          পূর্ববর্তী তালিকায় ফিরুন
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-emerald-100 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-sm mb-1">
          <Sparkles className="w-4 h-4" />
          কৃত্রিম বুদ্ধিমত্তা ও বিশেষজ্ঞ রোগ নির্ণয় সেবা
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          নতুন ফসলের রোগ নির্ণয় আবেদন
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          আপনার ফসলের আক্রান্ত অংশের স্পষ্ট ছবি এবং বিস্তারিত তথ্য দিন। এআই প্রাথমিক পর্যালোচনা শেষে নিবন্ধিত কৃষি বিশেষজ্ঞ চূড়ান্ত প্রেসক্রিপশন প্রদান করবেন।
        </p>
      </div>

      {/* Photography Guide Alert */}
      <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs flex gap-3">
        <Info className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">সঠিক ছবি তোলার টিপস:</p>
          <ul className="list-disc pl-4 space-y-0.5">
            <li>পর্যাপ্ত প্রাকৃতিক আলোতে স্পষ্ট ফোকাসে ছবি তুলুন। ঝাপসা বা দূরবর্তী ছবি এড়িয়ে চলুন।</li>
            <li>আক্রান্ত পাতা বা ফলের কাছাকাছি (Close-up) ছবি তুলুন যাতে দাগ বা ক্ষত পরিষ্কার বোঝা যায়।</li>
            <li>সম্ভব হলে সুস্থ অংশের সাথে আক্রান্ত অংশের তুলনামূলক ছবি অন্তর্ভুক্ত করুন।</li>
            <li>সর্বোচ্চ ৫টি ছবি যুক্ত করা যাবে (প্রতিটি ১০ মেগাবাইট পর্যন্ত)।</li>
          </ul>
        </div>
      </div>

      {/* Submission Form */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-8 shadow-xs">
        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Section 1: Crop Details */}
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <Sprout className="w-5 h-5 text-emerald-600" />
            ১. ফসল ও আক্রান্ত অংশের তথ্য
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Crop Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                ফসলের নাম <span className="text-red-500">*</span>
              </label>
              <select
                value={cropName}
                onChange={e => setCropName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">ফসল নির্বাচন করুন</option>
                {COMMON_CROPS.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Custom Crop if Other */}
            {cropName === 'অন্যান্য ফসল' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ফসলের নাম লিখুন <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={customCropName}
                  onChange={e => setCustomCropName(e.target.value)}
                  placeholder="যেমন: সজনে, চিচিঙ্গা, স্ট্রবেরি..."
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            )}

            {/* Crop Variety */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                ফসলের জাত (যদি জানা থাকে)
              </label>
              <input
                type="text"
                value={cropVariety}
                onChange={e => setCropVariety(e.target.value)}
                placeholder="যেমন: ব্রি ধান-২৮, ডায়মন্ড আলু..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Affected Part */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                গাছের আক্রান্ত অংশ <span className="text-red-500">*</span>
              </label>
              <select
                value={affectedPart}
                onChange={e => setAffectedPart(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">আক্রান্ত অঙ্গ সিলেক্ট করুন</option>
                {AFFECTED_PARTS.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Growth Stage */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                ফসলের বর্তমান বয়স / বৃদ্ধির পর্যায়
              </label>
              <select
                value={cropAgeStage}
                onChange={e => setCropAgeStage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">পর্যায় নির্বাচন করুন</option>
                {GROWTH_STAGES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Affected Area */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                আক্রান্ত জমির পরিমাণ বা ব্যাপ্তি
              </label>
              <input
                type="text"
                value={affectedArea}
                onChange={e => setAffectedArea(e.target.value)}
                placeholder="যেমন: ১০ শতক, প্রায় ২৫% গাছ আক্রান্ত..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Symptoms & History */}
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-emerald-600" />
            ২. দৃশ্যমান লক্ষণ ও পূর্ব ইতিহাস
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                দৃশ্যমান লক্ষণ বা সমস্যার বিস্তারিত বিবরণ <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                value={symptomsDescription}
                onChange={e => setSymptomsDescription(e.target.value)}
                required
                placeholder="পাতায় হলুদ বা বাদামি ছোপ ছোপ দাগ, ডাল শুকিয়ে যাওয়া, পাতা কুঁকড়ে যাওয়া বা পোকার আক্রমণ ইত্যাদি স্পষ্ট ভাষায় বর্ণনা করুন..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  সমস্যাটি কবে থেকে শুরু হয়েছে?
                </label>
                <input
                  type="text"
                  value={symptomsStartedAt}
                  onChange={e => setSymptomsStartedAt(e.target.value)}
                  placeholder="যেমন: ২ দিন আগে, গত সপ্তাহ থেকে..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  পূর্বে কোনো কীটনাশক/ছত্রাকনাশক ব্যবহার করেছেন?
                </label>
                <input
                  type="text"
                  value={previousTreatment}
                  onChange={e => setPreviousTreatment(e.target.value)}
                  placeholder="যেমন: ৩ দিন আগে ম্যানকোজেব স্প্রে করেছিলাম..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Location */}
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-emerald-600" />
            ৩. খামার বা জমির অবস্থান
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                বিভাগ
              </label>
              <input
                type="text"
                value={division}
                onChange={e => setDivision(e.target.value)}
                placeholder="যেমন: রাজশাহী"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                জেলা
              </label>
              <input
                type="text"
                value={district}
                onChange={e => setDistrict(e.target.value)}
                placeholder="যেমন: বগুড়া"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                উপজেলা
              </label>
              <input
                type="text"
                value={upazila}
                onChange={e => setUpazila(e.target.value)}
                placeholder="যেমন: শিবগঞ্জ"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Image Upload Dropzone */}
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center justify-between mb-2">
            <span className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-emerald-600" />
              ৪. ফসলের ছবি আপলোড (১ থেকে ৫টি) <span className="text-red-500">*</span>
            </span>
            <span className="text-xs font-normal text-slate-500">
              {selectedFiles.length} / ৫ টি নির্বাচিত
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            সমস্যার স্পষ্ট লক্ষণযুক্ত ছবি সংযুক্ত করুন। (সর্বোচ্চ ১০ মেগাবাইট প্রতি ছবি)
          </p>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
          />

          {/* Dropzone Box */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-emerald-300 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-600 bg-emerald-50/50 dark:bg-slate-800/40 rounded-2xl p-6 text-center cursor-pointer transition-colors"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              ছবি আপলোড করতে ক্লিক করুন অথবা ফাইল টেনে এনে ড্রপ করুন
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              সাপোর্টেড ফরম্যাট: JPG, PNG, WEBP (সর্বোচ্চ ১০MB প্রতিটি)
            </p>
          </div>

          {/* Previews Grid */}
          {previews.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
              {previews.map((preview, index) => (
                <div
                  key={index}
                  className="relative group rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 aspect-square bg-slate-100 dark:bg-slate-800"
                >
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(index);
                    }}
                    className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white rounded-full opacity-90 hover:opacity-100 transition-opacity"
                    title="মুছে ফেলুন"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <span className="absolute bottom-1.5 left-1.5 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
                    ছবি #{index + 1}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Action */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            * তথ্য ও ছবি আপলোড সম্পন্ন হলে এআই প্রাথমিক বিশ্লেষণ স্বয়ংক্রিয়ভাবে আরম্ভ হবে।
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>আপলোড ও বিশ্লেষণ শুরু হচ্ছে...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>রোগ নির্ণয়ের জন্য জমা দিন</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
export default FarmerDiagnosisNewPage;
