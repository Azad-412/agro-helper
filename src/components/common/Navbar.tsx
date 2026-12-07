import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, 
  X, 
  Globe, 
  User as UserIcon, 
  LogOut, 
  LayoutDashboard, 
  ChevronDown,
  KeyRound,
  Home,
  Briefcase,
  Layers,
  Users,
  HelpCircle,
  PhoneCall,
  Info,
  Sun,
  Moon
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { UnifiedAuthModal } from '../auth/UnifiedAuthModal';
import { Logo } from './Logo';

export const Navbar: React.FC = () => {
  const { language, toggleLanguage, t } = useLanguage();
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>('login');
  
  const userMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change or outside click
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const openAuth = (tab: 'login' | 'register' = 'login') => {
    setAuthInitialTab(tab);
    setIsAuthModalOpen(true);
    setIsMobileMenuOpen(false);
  };

  // Strictly ordered dedicated pages as requested
  const navLinks = [
    { to: '/', labelBn: 'হোম', labelEn: 'Home', icon: Home },
    { to: '/services', labelBn: 'আমাদের সেবা', labelEn: 'Our Services', icon: Briefcase },
    { to: '/crops', labelBn: 'ফসলের তালিকা', labelEn: 'Crop List', icon: Layers },
    { to: '/experts', labelBn: 'বিশেষজ্ঞদের তালিকা', labelEn: 'Experts Directory', icon: Users },
    { to: '/how-it-works', labelBn: 'কীভাবে কাজ করে', labelEn: 'How It Works', icon: HelpCircle },
    { to: '/contact', labelBn: 'যোগাযোগ', labelEn: 'Contact', icon: PhoneCall },
    { to: '/about', labelBn: 'সম্পর্কে', labelEn: 'About', icon: Info },
  ];

  return (
    <>
      <header 
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled 
            ? 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xs border-b border-emerald-100/90 dark:border-slate-800 py-2.5' 
            : 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs border-b border-slate-100 dark:border-slate-800/80 py-3'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            
            {/* Left Brand & Navigation Group: Logo on left, next to Home button with clear gap */}
            <div className="flex items-center gap-6 xl:gap-8 min-w-0">
              <Logo size="md" linkTo="/" />

              {/* Desktop Navigation Links */}
              <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5">
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.to;
                  const Icon = link.icon;

                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`px-3 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 ${
                        isActive 
                          ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 shadow-xs' 
                          : 'text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`} />
                      <span>{t(link.labelBn, link.labelEn)}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Right Action Items */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              
              {/* 1. Light Mode / Dark Mode Switcher */}
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-amber-400 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer shadow-2xs"
                title={isDark ? t('লাইট মোড চালু করুন', 'Switch to Light Mode') : t('ডার্ক মোড চালু করুন', 'Switch to Dark Mode')}
                aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 rotate-0 hover:rotate-45" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-600 transition-transform duration-300 hover:-rotate-12" />
                )}
              </button>

              {/* 2. Language Switcher (বাংলা is default, toggle to English) */}
              <button
                type="button"
                onClick={toggleLanguage}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-emerald-800 dark:hover:text-emerald-400 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 transition-all cursor-pointer shadow-2xs"
                title={t('ভাষা পরিবর্তন করুন', 'Switch Language')}
              >
                <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{language === 'bn' ? 'বাংলা ▾' : 'English ▾'}</span>
              </button>

              {/* 3. Authentication Profile Avatar (Compact Icon-Only Design) */}
              {isAuthenticated && user ? (
                <div className="relative pl-1 sm:pl-1.5" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer overflow-hidden border shadow-xs focus:outline-hidden focus:ring-2 ${
                      user.role === 'admin'
                        ? 'bg-purple-100 dark:bg-purple-950/80 hover:bg-purple-200 dark:hover:bg-purple-900 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800 focus:ring-purple-500/20'
                        : user.role === 'expert'
                        ? 'bg-blue-100 dark:bg-blue-950/80 hover:bg-blue-200 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 focus:ring-blue-500/20'
                        : 'bg-emerald-100 dark:bg-emerald-950/80 hover:bg-emerald-200 dark:hover:bg-emerald-900 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 focus:ring-emerald-500/20'
                    }`}
                    title={user.name}
                    aria-label="User Account Menu"
                  >
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-bold text-xs">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </button>

                  {/* Dropdown Menu */}
                  {isUserDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800">
                        <p className="font-bold text-slate-900 dark:text-white text-xs truncate leading-snug">{user.name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">{user.phone}</p>
                        <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize ${
                          user.role === 'admin'
                            ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800'
                            : user.role === 'expert'
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        }`}>
                          {user.role === 'farmer' ? t('কৃষক', 'Farmer') : user.role === 'expert' ? t('কৃষি বিশেষজ্ঞ', 'Expert') : t('সুপার অ্যাডমিন', 'Super Admin')}
                        </span>
                      </div>

                      <div className="py-1">
                        <Link
                          to={user.role === 'admin' ? '/admin/dashboard' : `/dashboard/${user.role}`}
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-800 dark:hover:text-emerald-400 transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span>{t('ড্যাশবোর্ড', 'Dashboard')}</span>
                        </Link>

                        <Link
                          to="/dashboard/profile"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-800 dark:hover:text-emerald-400 transition-colors"
                        >
                          <UserIcon className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                          <span>{t('প্রোফাইল', 'Profile')}</span>
                        </Link>

                        <Link
                          to={user.role === 'admin' ? '/admin/settings/security' : '/dashboard/profile'}
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-800 dark:hover:text-emerald-400 transition-colors"
                        >
                          <KeyRound className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                          <span>{t('পাসওয়ার্ড পরিবর্তন', 'Change Password')}</span>
                        </Link>
                      </div>

                      <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserDropdownOpen(false);
                            handleLogout();
                          }}
                          className="w-full text-left flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>{t('লগআউট', 'Sign Out')}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => openAuth('login')}
                    className="px-3 py-1.5 rounded-xl border border-emerald-600 dark:border-emerald-500 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 bg-white dark:bg-slate-800/80 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                  >
                    {t('লগইন', 'Sign In')}
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuth('register')}
                    className="hidden sm:inline-flex px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-xs shadow-emerald-600/20 cursor-pointer"
                  >
                    {t('নিবন্ধন করুন', 'Register')}
                  </button>
                </div>
              )}

              {/* Mobile Hamburger Toggle Button */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                aria-label="Toggle Navigation"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

            </div>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 dark:border-slate-800 bg-white/98 dark:bg-slate-900/98 backdrop-blur-md px-4 pt-3 pb-6 shadow-xl animate-in slide-in-from-top-3 duration-200">
            {/* Mobile Brand Header */}
            <div className="pb-3 mb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <Logo size="sm" linkTo="/" />
            </div>
            <div className="flex flex-col gap-1 pb-3">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.to;
                const Icon = link.icon;

                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`px-3.5 py-2.5 text-sm font-semibold rounded-xl transition-colors flex items-center gap-2.5 ${
                      isActive
                        ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`} />
                    <span>{t(link.labelBn, link.labelEn)}</span>
                  </Link>
                );
              })}
            </div>

            {/* Mobile Account Section */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
              {isAuthenticated && user ? (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm">{user.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user.role} • {user.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>

                  <Link
                    to={user.role === 'admin' ? '/admin/dashboard' : `/dashboard/${user.role}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full block py-2.5 text-center rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-sm"
                  >
                    {t('আমার ড্যাশবোর্ড', 'My Dashboard')}
                  </Link>

                  <Link
                    to="/dashboard/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full block py-2 text-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs"
                  >
                    {t('আমার প্রোফাইল', 'My Profile')}
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openAuth('login')}
                    className="py-2.5 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    {t('লগইন করুন', 'Sign In')}
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuth('register')}
                    className="py-2.5 px-3 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500 transition-colors shadow-sm cursor-pointer"
                  >
                    {t('নিবন্ধন করুন', 'Register')}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Global Unified Authentication Modal */}
      <UnifiedAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialTab={authInitialTab}
      />
    </>
  );
};
