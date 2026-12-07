import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HeroSlider } from '../components/home/HeroSlider';
import { HowItWorks } from '../components/home/HowItWorks';
import { SupportedCrops } from '../components/home/SupportedCrops';
import { WhyAgroHelper } from '../components/home/WhyAgroHelper';
import { ExpertPreview } from '../components/home/ExpertPreview';
import { CtaSection } from '../components/home/CtaSection';
import { UnifiedAuthModal } from '../components/auth/UnifiedAuthModal';

export const HomePage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>('login');

  const handleOpenAuth = (tab: 'login' | 'register' = 'login') => {
    setAuthInitialTab(tab);
    setIsAuthModalOpen(true);
  };

  /**
   * Universal crop problem submission handler:
   * - If signed in as farmer: directly open the real crop problem submission form.
   * - If signed in as non-farmer (expert/admin): navigate to form (ProtectedRoute enforces role permissions).
   * - If signed out: redirect to login flow with return path so farmer lands on form upon successful login.
   */
  const handleReportProblem = () => {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('agrohelper_login_redirect', '/dashboard/farmer/diagnosis/new');
    }

    if (isAuthenticated && user?.role === 'farmer') {
      navigate('/dashboard/farmer/diagnosis/new');
    } else if (isAuthenticated && user?.role !== 'farmer') {
      navigate('/dashboard/farmer/diagnosis/new');
    } else {
      navigate('/login', { state: { from: { pathname: '/dashboard/farmer/diagnosis/new' } } });
    }
  };

  return (
    <div>
      {/* Full-width Responsive Hero Banner Slider */}
      <HeroSlider 
        onOpenReportModal={handleReportProblem}
        onOpenAuthModal={() => handleOpenAuth('login')}
      />

      {/* Process Section Preview */}
      <HowItWorks />

      {/* Supported Crops Preview Section */}
      <SupportedCrops onOpenReportModal={handleReportProblem} />

      {/* Why AgroHelper 4 Core Benefit Cards */}
      <WhyAgroHelper />

      {/* Verified Experts Preview Section */}
      <ExpertPreview />

      {/* Call to Action Section */}
      <CtaSection />

      {/* Unified Auth Modal */}
      <UnifiedAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialTab={authInitialTab}
      />
    </div>
  );
};

export default HomePage;
