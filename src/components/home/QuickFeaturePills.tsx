import React from 'react';
import { 
  Sparkles, 
  Users, 
  MessageSquare, 
  PhoneCall, 
  FileText, 
  Repeat, 
  Sprout, 
  ShieldCheck 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { Link } from 'react-router-dom';

interface QuickFeaturePillsProps {
  onOpenReportModal?: () => void;
}

export const QuickFeaturePills: React.FC<QuickFeaturePillsProps> = ({ onOpenReportModal }) => {
  const { t } = useLanguage();

  const features = [
    {
      id: 'ai-detection',
      titleBn: 'এআই দ্বারা রোগ শনাক্তকরণ',
      titleEn: 'AI Disease Detection',
      icon: Sparkles,
      bgColor: 'bg-[#dcfce7] dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60',
      iconColor: 'text-emerald-700 dark:text-emerald-400',
      link: '/services'
    },
    {
      id: 'expert-consultation',
      titleBn: 'বিশেষজ্ঞ পরামর্শ',
      titleEn: 'Expert Consultation',
      icon: Users,
      bgColor: 'bg-[#dbeafe] dark:bg-blue-950/40 text-blue-900 dark:text-blue-300 border-blue-200/80 dark:border-blue-800/60',
      iconColor: 'text-blue-700 dark:text-blue-400',
      link: '/experts'
    },
    {
      id: 'ai-chatbot',
      titleBn: 'এআই চ্যাটবট (কৃষি সহকারী)',
      titleEn: 'AI Agri Assistant Chatbot',
      icon: MessageSquare,
      bgColor: 'bg-[#f3e8ff] dark:bg-purple-950/40 text-purple-900 dark:text-purple-300 border-purple-200/80 dark:border-purple-800/60',
      iconColor: 'text-purple-700 dark:text-purple-400',
      link: '/how-it-works'
    },
    {
      id: 'voice-advice',
      titleBn: 'ভয়েস পরামর্শ (বিশেষজ্ঞের সাথে কথা)',
      titleEn: 'Voice Consultation with Expert',
      icon: PhoneCall,
      bgColor: 'bg-[#ffedd5] dark:bg-amber-950/40 text-amber-950 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60',
      iconColor: 'text-amber-700 dark:text-amber-400',
      link: '/contact'
    },
    {
      id: 'care-plan',
      titleBn: 'যত্ন পরিকল্পনা (PDF রিপোর্ট)',
      titleEn: 'Care Plan (PDF Report)',
      icon: FileText,
      bgColor: 'bg-[#fee2e2] dark:bg-rose-950/40 text-rose-950 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60',
      iconColor: 'text-rose-700 dark:text-rose-400',
      link: '/services'
    },
    {
      id: 'case-tracking',
      titleBn: 'কেস ট্র্যাকিং ও ফলোআপ',
      titleEn: 'Case Tracking & Follow-up',
      icon: Repeat,
      bgColor: 'bg-[#e0f2fe] dark:bg-cyan-950/40 text-cyan-950 dark:text-cyan-300 border-cyan-200/80 dark:border-cyan-800/60',
      iconColor: 'text-cyan-700 dark:text-cyan-400',
      link: '/services'
    },
    {
      id: 'bangladesh-agri',
      titleBn: 'বাংলাদেশের কৃষি তথ্যভিত্তিক',
      titleEn: 'Bangladesh Agri Data',
      icon: Sprout,
      bgColor: 'bg-[#ecfccb] dark:bg-lime-950/40 text-lime-950 dark:text-lime-300 border-lime-200/80 dark:border-lime-800/60',
      iconColor: 'text-lime-700 dark:text-lime-400',
      link: '/crops'
    },
    {
      id: 'trusted-experts',
      titleBn: 'নির্ভরযোগ্য বিশেষজ্ঞ',
      titleEn: 'Certified Specialists',
      icon: ShieldCheck,
      bgColor: 'bg-[#e0e7ff] dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/60',
      iconColor: 'text-indigo-700 dark:text-indigo-400',
      link: '/experts'
    }
  ];

  return (
    <section className="bg-white dark:bg-[#0a1114] py-4 sm:py-5 border-b border-slate-100 dark:border-slate-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-2.5">
          {features.map((feat) => {
            const Icon = feat.icon;

            return (
              <Link
                key={feat.id}
                to={feat.link}
                className={`flex flex-col items-center text-center p-3 sm:p-3.5 rounded-2xl border shadow-2xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer group ${feat.bgColor}`}
              >
                <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Icon className={`w-5 h-5 ${feat.iconColor}`} />
                </div>
                <span className="text-[11px] sm:text-xs font-bold leading-tight line-clamp-2">
                  {t(feat.titleBn, feat.titleEn)}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
