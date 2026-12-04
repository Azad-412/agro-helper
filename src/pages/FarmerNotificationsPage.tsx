import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { notificationsApi } from '../services/api';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Clock,
  Sparkles,
  CloudRain,
  Settings,
  Search,
  Filter,
  Check,
  RotateCcw,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Calendar,
  Layers,
  Info
} from 'lucide-react';

export const FarmerNotificationsPage: React.FC = () => {
  const { language } = useLanguage();
  const { isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isBn = language === 'bn';

  // Active Tab
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'read' | 'important' | 'settings'>('all');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'unread') setActiveTab('unread');
    else if (tabParam === 'read') setActiveTab('read');
    else if (tabParam === 'important') setActiveTab('important');
    else if (tabParam === 'settings') setActiveTab('settings');
  }, [location]);

  // Notifications State
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Preferences State
  const [preferences, setPreferences] = useState<{
    weatherAlerts: boolean;
    problemUpdates: boolean;
    cropCareReminders: boolean;
    systemAnnouncements: boolean;
  }>(() => {
    try {
      const saved = localStorage.getItem('agrohelper_notif_prefs');
      return saved ? JSON.parse(saved) : { weatherAlerts: true, problemUpdates: true, cropCareReminders: true, systemAnnouncements: true };
    } catch {
      return { weatherAlerts: true, problemUpdates: true, cropCareReminders: true, systemAnnouncements: true };
    }
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Fetch Notifications
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationsApi.getNotifications();
      const list = Array.isArray(res) ? res : [];
      setNotifications(list);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Mark as Read
  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await notificationsApi.markAsRead(id);
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  // Mark as Unread
  const handleMarkAsUnread = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await notificationsApi.markAsUnread(id);
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, isRead: false } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as unread:', err);
    }
  };

  // Mark All as Read
  const handleMarkAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  // Save Preferences
  const handleSavePreferences = () => {
    try {
      localStorage.setItem('agrohelper_notif_prefs', JSON.stringify(preferences));
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err) {
      console.error('Failed to save preferences:', err);
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = notifications.length;
    const unread = notifications.filter(n => !n.isRead).length;
    const read = notifications.filter(n => n.isRead).length;
    const important = notifications.filter(n => n.type === 'warning' || n.title?.includes('জরুরি') || n.title?.includes('সতর্কতা')).length;
    return { total, unread, read, important };
  }, [notifications]);

  // Filtered Notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      if (activeTab === 'unread' && n.isRead) return false;
      if (activeTab === 'read' && !n.isRead) return false;
      if (activeTab === 'important' && !(n.type === 'warning' || n.title?.includes('জরুরি') || n.title?.includes('সতর্কতা'))) return false;

      if (categoryFilter !== 'all') {
        if (categoryFilter === 'warning' && n.type !== 'warning') return false;
        if (categoryFilter === 'advisory' && n.type !== 'advisory') return false;
        if (categoryFilter === 'system' && n.type !== 'system') return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = n.title?.toLowerCase().includes(q);
        const msgMatch = n.message?.toLowerCase().includes(q);
        if (!titleMatch && !msgMatch) return false;
      }

      return true;
    });
  }, [notifications, activeTab, categoryFilter, searchQuery]);

  // Deep navigation helper
  const handleNotificationClick = (notif: any) => {
    if (!notif.isRead) {
      handleMarkAsRead(notif.id);
    }

    if (notif.link) {
      navigate(notif.link);
      return;
    }

    const titleLower = notif.title?.toLowerCase() || '';
    const msgLower = notif.message?.toLowerCase() || '';

    if (titleLower.includes('প্রেসক্রিপশন') || msgLower.includes('প্রেসক্রিপশন') || titleLower.includes('সমাধান')) {
      navigate('/dashboard/farmer/expert-advice?tab=prescriptions');
    } else if (titleLower.includes('আবহাওয়া') || titleLower.includes('বৃষ্টি') || titleLower.includes('ঝড়') || notif.type === 'warning') {
      navigate('/dashboard/farmer/weather');
    } else if (titleLower.includes('পরিচর্যা') || titleLower.includes('সেচ') || titleLower.includes('সার')) {
      navigate('/dashboard/farmer/crop-care');
    } else if (titleLower.includes('সমস্যা')) {
      navigate('/dashboard/farmer/problems');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ==================================================================== */}
      {/* HEADER SECTION */}
      {/* ==================================================================== */}
      <div className={`p-6 rounded-2xl border transition-all ${
        isDark 
          ? 'bg-slate-900/90 border-slate-800 shadow-xl shadow-emerald-950/20' 
          : 'bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-emerald-100 shadow-sm'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <Bell className="w-3.5 h-3.5" />
                {isBn ? 'বিজ্ঞপ্তি ও অ্যালার্ট কেন্দ্র' : 'Notification Center'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <Bell className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              {isBn ? 'নোটিফিকেশন ও জরুরি বার্তা' : 'Notifications & Agricultural Alerts'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {isBn 
                ? 'প্রেসক্রিপশন আপডেট, আবহাওয়া ঝুঁকি, পরিচর্যা রিমাইন্ডার এবং সিস্টেমের জরুরি বিজ্ঞপ্তি।'
                : 'Prescription updates, micro-climate warnings, crop care reminders, and system alerts.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {stats.unread > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-emerald-600 shadow-sm transition-all"
              >
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{isBn ? 'সবগুলো পড়া হয়েছে' : 'Mark all as read'}</span>
              </button>
            )}

            <button
              onClick={fetchNotifications}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-600 transition-all"
              title={isBn ? 'রিফ্রেশ' : 'Refresh'}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 scrollbar-none border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'all'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isBn ? `সকল বার্তা (${stats.total})` : `All (${stats.total})`}
          </button>
          <button
            onClick={() => setActiveTab('unread')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap relative ${
              activeTab === 'unread'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              {isBn ? 'অপঠিত' : 'Unread'}
              {stats.unread > 0 && (
                <span className="px-1.5 py-0.2 text-xs rounded-full bg-emerald-600 text-white font-bold">
                  {stats.unread}
                </span>
              )}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('read')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'read'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isBn ? `পঠিত (${stats.read})` : `Read (${stats.read})`}
          </button>
          <button
            onClick={() => setActiveTab('important')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'important'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              {isBn ? `জরুরি অ্যালার্ট (${stats.important})` : `Urgent (${stats.important})`}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'settings'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-slate-400" />
              {isBn ? 'নোটিফিকেশন সেটিংস' : 'Settings'}
            </span>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* SEARCH & FILTERS BAR */}
      {/* ==================================================================== */}
      {activeTab !== 'settings' && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isBn ? 'বিজ্ঞপ্তির শিরোনাম বা বিষয়বস্তু লিখে খুঁজুন...' : 'Search notifications by keyword...'}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none text-slate-700 dark:text-slate-300"
            >
              <option value="all">{isBn ? 'সকল ক্যাটাগরি' : 'All Categories'}</option>
              <option value="warning">{isBn ? 'জরুরি ঝুঁকি ও সতর্কতা' : 'Warnings & Alerts'}</option>
              <option value="advisory">{isBn ? 'কৃষি পরামর্শ ও প্রেসক্রিপশন' : 'Advisory & Rx'}</option>
              <option value="system">{isBn ? 'সিস্টেম ঘোষণা' : 'System Announcements'}</option>
            </select>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* NOTIFICATIONS LIST VIEW */}
      {/* ==================================================================== */}
      {activeTab !== 'settings' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          {filteredNotifications.length === 0 ? (
            <div className="p-12 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl">
              <Bell className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                {isBn ? 'কোনো নোটিফিকেশন নেই' : 'No notifications found'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {isBn ? 'নতুন কোনো আপডেট আসলে এখানে দেখতে পাবেন।' : 'You have no notifications matching this filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map(notif => {
                const isWarning = notif.type === 'warning' || notif.title?.includes('জরুরি') || notif.title?.includes('সতর্কতা');

                return (
                  <div
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all cursor-pointer ${
                      notif.isRead
                        ? 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-200/80 dark:border-slate-800 opacity-80 hover:opacity-100 hover:border-slate-300'
                        : isWarning
                        ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900 shadow-sm hover:border-amber-400'
                        : 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 shadow-sm hover:border-emerald-400'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2.5 rounded-xl flex-shrink-0 ${
                        notif.isRead
                          ? 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                          : isWarning
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
                      }`}>
                        {isWarning ? <AlertTriangle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {notif.title}
                          </h4>
                          {!notif.isRead && (
                            <span className="w-2 h-2 rounded-full bg-emerald-500" title={isBn ? 'নতুন' : 'Unread'} />
                          )}
                          <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                            {notif.type}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                          {notif.message}
                        </p>

                        <span className="text-[10px] text-slate-400 mt-1.5 block">
                          {notif.sentAt ? new Date(notif.sentAt).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      {!notif.isRead ? (
                        <button
                          onClick={(e) => handleMarkAsRead(notif.id, e)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-white dark:hover:bg-slate-800 transition-all text-xs flex items-center gap-1"
                          title={isBn ? 'পড়া হয়েছে হিসেবে চিহ্নিত করুন' : 'Mark as read'}
                        >
                          <Check className="w-4 h-4" />
                          <span className="hidden sm:inline">{isBn ? 'পড়া হয়েছে' : 'Read'}</span>
                        </button>
                      ) : (
                        <button
                          onClick={(e) => handleMarkAsUnread(notif.id, e)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-white dark:hover:bg-slate-800 transition-all text-xs flex items-center gap-1"
                          title={isBn ? 'অপঠিত হিসেবে চিহ্নিত করুন' : 'Mark as unread'}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{isBn ? 'অপঠিত' : 'Unread'}</span>
                        </button>
                      )}

                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* NOTIFICATION SETTINGS TAB */}
      {/* ==================================================================== */}
      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm max-w-2xl">
          <div className="flex items-center gap-2 mb-4">
            <Settings className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {isBn ? 'কৃষক নোটিফিকেশন পছন্দসমূহ' : 'Notification Preferences'}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mb-6">
            {isBn ? 'কোন ধরনের আপডেট আপনি ড্যাশবোর্ডে পেতে চান তা নির্ধারণ করুন।' : 'Configure which alert categories you wish to receive in your dashboard.'}
          </p>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  {isBn ? 'আবহাওয়া ও প্রাকৃতিক দুর্যোগ সতর্কতা' : 'Weather & Extreme Event Alerts'}
                </span>
                <span className="text-[11px] text-slate-500">
                  {isBn ? 'ভারী বৃষ্টি, কুয়াশা, তীব্র গরম ও দমকা হাওয়ার জরুরি নোটিফিকেশন।' : 'Notifications for heavy rainfall, heat stress, blight risks, and storms.'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={preferences.weatherAlerts}
                onChange={(e) => setPreferences({ ...preferences, weatherAlerts: e.target.checked })}
                className="w-4 h-4 accent-emerald-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  {isBn ? 'ডিজিটাল প্রেসক্রিপশন ও সমাধান আপডেট' : 'Digital Prescription & Rx Updates'}
                </span>
                <span className="text-[11px] text-slate-500">
                  {isBn ? 'বিশেষজ্ঞ কর্তৃক সমস্যা পর্যবেক্ষণ ও প্রেসক্রিপশন প্রদান করা হলে বার্তা।' : 'Alerts when agricultural specialists review your case or issue prescriptions.'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={preferences.problemUpdates}
                onChange={(e) => setPreferences({ ...preferences, problemUpdates: e.target.checked })}
                className="w-4 h-4 accent-emerald-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  {isBn ? 'ফসল পরিচর্যা সূচি ও সেচ রিমাইন্ডার' : 'Crop Care & Irrigation Reminders'}
                </span>
                <span className="text-[11px] text-slate-500">
                  {isBn ? 'নির্ধারিত দিনে সার ও সেচ প্রয়োগের স্বয়ংক্রিয় তাগিদ।' : 'Scheduled task reminders for irrigation and fertilizer broadcasting.'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={preferences.cropCareReminders}
                onChange={(e) => setPreferences({ ...preferences, cropCareReminders: e.target.checked })}
                className="w-4 h-4 accent-emerald-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  {isBn ? 'সিস্টেম নোটিশ ও সরকারি কৃষি সহায়তা' : 'System Announcements & Subsidies'}
                </span>
                <span className="text-[11px] text-slate-500">
                  {isBn ? 'কৃষি অধিদপ্তরের জরুরি নির্দেশনা ও প্ল্যাটফর্ম ঘোষণা।' : 'Government subsidy news and platform service bulletins.'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={preferences.systemAnnouncements}
                onChange={(e) => setPreferences({ ...preferences, systemAnnouncements: e.target.checked })}
                className="w-4 h-4 accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            {savedSuccess ? (
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4" />
                {isBn ? 'পছন্দসমূহ সংরক্ষিত হয়েছে!' : 'Preferences saved successfully!'}
              </span>
            ) : <span />}

            <button
              onClick={handleSavePreferences}
              className="px-4 py-2 text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl shadow-sm shadow-emerald-600/20 transition-all flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isBn ? 'সংরক্ষণ করুন' : 'Save Preferences'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerNotificationsPage;
