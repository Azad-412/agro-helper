import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '../components/common/Button';
import { useLanguage } from '../context/LanguageContext';
import { Logo } from '../components/common/Logo';

export const NotFoundPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 text-center">
      <div className="max-w-md mx-auto space-y-6">
        <div className="flex justify-center">
          <Logo size="xl" showText={false} linkTo="/" />
        </div>
        <h1 className="text-6xl font-extrabold text-slate-900 font-mono">404</h1>
        <h2 className="text-2xl font-bold text-slate-800">
          {t('কাঙ্ক্ষিত পাতাটি পাওয়া যায়নি', 'Page Not Found')}
        </h2>
        <p className="text-sm text-slate-500">
          {t(
            'আপনি যে পাতাটি খুঁজছেন তা স্থানান্তরিত হয়েছে অথবা ভুল লিংক ব্যবহার করা হয়েছে।',
            'The link you followed may be broken or the page has been moved.'
          )}
        </p>
        <div>
          <Link to="/">
            <Button variant="primary" icon={<Home className="w-4 h-4" />}>
              {t('মূল পাতায় ফিরে যান', 'Return to Home')}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

