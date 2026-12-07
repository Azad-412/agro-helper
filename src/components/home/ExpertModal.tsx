import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../common/Modal';
import { useLanguage } from '../../context/LanguageContext';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { 
  Award, 
  GraduationCap, 
  Clock, 
  Star, 
  Users, 
  Building2, 
  CheckCircle2, 
  Calendar,
  MessageSquare
} from 'lucide-react';
import { useToast } from '../common/Toast';

export interface DisplayExpert {
  id: string;
  name?: string;
  nameBn?: string;
  nameEn?: string;
  titleBn?: string;
  titleEn?: string;
  qualifications?: string;
  institutionBn?: string;
  institutionEn?: string;
  currentRoleOrg?: string;
  specialization?: string;
  specializationBn?: string;
  specializationEn?: string;
  cropsExpertiseBn?: string[];
  cropsExpertiseEn?: string[];
  cropExpertise?: string[];
  experienceYears?: number;
  yearsExperience?: number;
  totalConsultations?: number;
  totalSolvedCases?: number;
  rating?: number;
  image?: string;
  avatarUrl?: string;
  verified?: boolean;
  expertStatus?: string;
  educationBn?: string;
  educationEn?: string;
  bioBn?: string;
  bioEn?: string;
  availableDaysBn?: string;
  availableDaysEn?: string;
  isDemo?: boolean;
}

interface ExpertModalProps {
  expert: DisplayExpert | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ExpertModal: React.FC<ExpertModalProps> = ({ expert, isOpen, onClose }) => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  if (!expert) return null;

  const expertName = expert.name || t(expert.nameBn || 'কৃষি বিশেষজ্ঞ', expert.nameEn || 'Agricultural Specialist');
  const expertOrg = expert.currentRoleOrg || t(expert.institutionBn || 'কৃষি সম্প্রসারণ ও গবেষণা', expert.institutionEn || 'DAE & Agronomic Research');
  const expertSpec = expert.specialization || t(expert.specializationBn || 'উদ্ভিদ রোগতত্ত্ব ও বালাই ব্যবস্থাপনা', expert.specializationEn || 'Plant Pathology & Pest Management');
  const expertQual = expert.qualifications || t(expert.educationBn || 'কৃষিবিদ (বিএসসি/এমএসসি)', expert.educationEn || 'Agriculturist (B.Sc / M.Sc)');
  const expertExp = expert.yearsExperience ?? expert.experienceYears ?? 5;
  const expertCases = expert.totalSolvedCases ?? expert.totalConsultations ?? 10;
  const expertRating = expert.rating ?? 5.0;
  const cropsList = (expert.cropsExpertiseBn && expert.cropsExpertiseBn.length > 0)
    ? expert.cropsExpertiseBn
    : (expert.cropExpertise && expert.cropExpertise.length > 0)
    ? expert.cropExpertise
    : ['ধান', 'আলু', 'টমেটো'];

  const handleBookConsultation = () => {
    onClose();
    navigate('/dashboard/farmer/diagnosis/new');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${expertName} — ${t('বিশেষজ্ঞ পরিচিতি', 'Expert Profile')}`}
      maxWidth="2xl"
    >
      <div className="space-y-6">
        
        {/* Top Header Card */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-2xl bg-gradient-to-r from-emerald-50/70 to-teal-50/70 dark:from-emerald-950/40 dark:to-slate-900 border border-emerald-100 dark:border-emerald-800/40">
          <div className="relative">
            {expert.avatarUrl || expert.image ? (
              <img
                src={expert.avatarUrl || expert.image}
                alt={expertName}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-emerald-500 shadow-md"
              />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-emerald-100 dark:bg-emerald-900/60 border-2 border-emerald-500 flex items-center justify-center text-3xl font-bold text-emerald-800 dark:text-emerald-300">
                👨‍🌾
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 bg-white dark:bg-slate-900 rounded-full p-0.5 shadow-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100 dark:fill-emerald-950" />
            </div>
          </div>

          <div className="text-center sm:text-left space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{expertName}</h3>
              <Badge variant="verified" size="sm">
                {t('যাচাইকৃত বিশেষজ্ঞ', 'Verified Specialist')}
              </Badge>
            </div>

            <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-400">{expertQual}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center justify-center sm:justify-start gap-1">
              <Building2 className="w-3.5 h-3.5 text-slate-500" />
              <span>{expertOrg}</span>
            </p>

            <div className="pt-2 flex items-center justify-center sm:justify-start gap-3 text-xs text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span>{expertRating}</span>
              </span>
              <span>•</span>
              <span>{expertExp}+ {t('বছরের অভিজ্ঞতা', 'Years Exp')}</span>
              <span>•</span>
              <span>{expertCases}+ {t('পরামর্শ প্রদান', 'Consults')}</span>
            </div>
          </div>
        </div>

        {/* Education & Specialization */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-1">
              <GraduationCap className="w-4 h-4 text-emerald-600" />
              <span>{t('শিক্ষাগত যোগ্যতা ও ডিগ্রি', 'Educational Background')}</span>
            </span>
            <span className="text-slate-600 dark:text-slate-400">{expertQual}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-1">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>{t('প্রধান বিশেষত্ব', 'Key Specialization')}</span>
            </span>
            <span className="text-slate-600 dark:text-slate-400">{expertSpec}</span>
          </div>
        </div>

        {/* Crops Expertise tags */}
        <div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
            {t('বিশেষজ্ঞ ফসল ক্ষেত্রসমূহ', 'Crop Expertise Areas')}
          </h4>
          <div className="flex flex-wrap gap-2">
            {cropsList.map((crop, idx) => (
              <span
                key={idx}
                className="text-xs font-medium px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
              >
                🌾 {t(crop, crop)}
              </span>
            ))}
          </div>
        </div>

        {/* Availability */}
        <div className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/60 flex items-center gap-2.5 text-xs text-emerald-900 dark:text-emerald-300">
          <Clock className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <div>
            <span className="font-bold">{t('পরামর্শের সময়সূচি:', 'Consultation Hours:')} </span>
            <span>{t('প্রতিদিন সকাল ৯:০০ - বিকাল ৫:০০ (অনলাইন পরামর্শ)', 'Daily 9:00 AM - 5:00 PM (Online Consults)')}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" size="sm" onClick={onClose}>
            {t('বন্ধ করুন', 'Close')}
          </Button>

          <Button
            variant="primary"
            size="md"
            icon={<MessageSquare className="w-4 h-4" />}
            onClick={handleBookConsultation}
          >
            {t('ফসলের সমস্যা জানান', 'Report Crop Problem')}
          </Button>
        </div>

      </div>
    </Modal>
  );
};

