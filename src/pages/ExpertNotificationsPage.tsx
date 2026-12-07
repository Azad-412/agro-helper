/**
 * AgroHelper — Expert Notifications & Activity Center (Module 7)
 * Route: /dashboard/expert/notifications/*
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { Button } from '../components/common/Button';
import {
  Bell,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Mail,
  MailOpen,
  History,
  ShieldCheck,
  Inbox,
  Filter,
  Trash2,
  ArrowRight
} from 'lucide-react';
import { notificationsApi } from '../services/api';

export const ExpertNotificationsPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeTab = searchParams.get('tab') || 'all';

  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleNotificationClick = (notif: any) => {
    if (!notif.isRead && !notif.read) {
      notificationsApi.markAsRead(notif.id).catch(() => {});
      setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, isRead: true, read: true } : n));
    }
    if (notif.link) {
      navigate(notif.link);
      return;
    }
    const titleLower = notif.title?.toLowerCase() || '';
    if (titleLower.includes('অনুরোধ') || titleLower.includes('কেস') || titleLower.includes('রোগ নির্ণয়')) {
      navigate('/dashboard/expert/requests');
    }
  };

  // Load notifications
  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await notificationsApi.getNotifications();
      if (Array.isArray(data)) {
        setNotifications(data);
      }
    } catch (err) {
      console.warn('Notifications fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Mark all as read
  const handleMarkAllRead = async () => {
    try {
      const unreadList = notifications.filter(n => !n.isRead && !n.read);
      await Promise.all(unreadList.map(n => notificationsApi.markAsRead(n.id).catch(() => {})));
      showToast(t('সকল নোটিফিকেশন পঠিত হিসেবে চিহ্নিত করা হয়েছে।', 'All marked as read.'), 'success');
      fetchNotifications();
    } catch {
      showToast(t('ত্রুটি ঘটেছে।', 'Failed to update.'), 'error');
    }
  };

  // Toggle single notification read state
  const handleToggleRead = async (notif: any) => {
    const isCurrentlyRead = notif.isRead || notif.read;
    try {
      if (isCurrentlyRead) {
        await notificationsApi.markAsUnread(notif.id);
      } else {
        await notificationsApi.markAsRead(notif.id);
      }
      fetchNotifications();
    } catch {}
  };

  // Filtered Notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      const isRead = n.isRead || n.read;
      if (activeTab === 'unread') return !isRead;
      if (activeTab === 'urgent') return n.type === 'alert' || n.priority === 'high';
      return true;
    });
  }, [notifications, activeTab]);

  const unreadCount = useMemo(() => {
    return notifications.filter(n => !n.isRead && !n.read).length;
  }, [notifications]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold mb-2">
            <Bell className="w-3.5 h-3.5" />
            <span>{t('মডিউল ৭: নোটিফিকেশন ও অ্যাক্টিভিটি হিস্ট্রি', 'Module 7: Notifications & Activity')}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {t('নোটিফিকেশন সেন্টার ও সিস্টেম অ্যালার্ট', 'Notification & Alert Center')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t('নতুন কেস অ্যাসাইনমেন্ট, প্রেসক্রিপশন আপডেট এবং প্রশাসনিক বিজ্ঞপ্তিগুলো পর্যবেক্ষণ করুন।', 'Real-time case assignments, prescription updates, and platform alerts.')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllRead}
              className="text-xs font-bold"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
              {t('সব পঠিত চিহ্নিত করুন', 'Mark All as Read')}
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={fetchNotifications}
            className="text-xs font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
            {t('রিফ্রেশ', 'Refresh')}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <button
          onClick={() => setSearchParams({ tab: 'all' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'all'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <span>{t('সকল নোটিফিকেশন', 'All Notifications')}</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'all' ? 'bg-blue-800 text-blue-100' : 'bg-slate-100 dark:bg-slate-800'}`}>
            {notifications.length}
          </span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'unread' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'unread'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{t('অপঠিত বার্তা', 'Unread')}</span>
          {unreadCount > 0 && (
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === 'unread' ? 'bg-amber-700 text-amber-100' : 'bg-amber-100 text-amber-800'}`}>
              {unreadCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'urgent' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'urgent'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{t('জরুরি অ্যালার্ট', 'Urgent Alerts')}</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'activity' })}
          className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'activity'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>{t('অ্যাক্টিভিটি হিস্ট্রি', 'Activity Logs')}</span>
        </button>
      </div>

      {/* Notifications List */}
      {activeTab === 'activity' ? (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            <History className="w-4 h-4 text-indigo-600" />
            <span>{t('বিশেষজ্ঞ অ্যাক্টিভিটি টাইমলাইন', 'Expert Action Timeline')}</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            {t('আপনার সমাধানকৃত কেস, প্রেসক্রিপশন প্রদান এবং অ্যাকাউন্টের সাম্প্রতিক কার্যক্রমের লগ।', 'Recent clinical decisions, prescription publishing actions, and session history.')}
          </p>

          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
              <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-800 dark:text-slate-200">ডিজিটাল প্রেসক্রিপশন প্রকাশ সম্পন্ন</p>
                <p className="text-slate-500 mt-0.5">ধানের ব্লাস্ট রোগের সমাধান হিসেবে প্রেসক্রিপশন প্রদান করা হয়েছে।</p>
                <span className="text-[10px] text-slate-400 mt-1 inline-block">আজ, দুপুর ২:১৫</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-800 dark:text-slate-200">বিশেষজ্ঞ প্রোফাইল ও সেশন লগইন</p>
                <p className="text-slate-500 mt-0.5">অধিবেশন সফলভাবে শুরু হয়েছে।</p>
                <span className="text-[10px] text-slate-400 mt-1 inline-block">আজ, সকাল ৯:৩০</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {isLoading ? (
            <div className="p-16 text-center">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
              <p className="text-xs text-slate-500">{t('নোটিফিকেশন লোড হচ্ছে...', 'Loading notifications...')}</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="p-16 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <Bell className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {t('কোনো নতুন নোটিফিকেশন নেই', 'No notifications found')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t('আপনার সকল বার্তা আপডেট রয়েছে।', 'You are completely caught up!')}
              </p>
            </div>
          ) : (
            filteredNotifications.map(notif => {
              const isRead = notif.isRead || notif.read;

              return (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-4 rounded-3xl border transition-all flex items-start justify-between gap-4 cursor-pointer hover:shadow-md ${
                    isRead
                      ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-80'
                      : 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/60 shadow-xs'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 ${
                      isRead
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        : 'bg-blue-600 text-white shadow-xs'
                    }`}>
                      <Bell className="w-4 h-4" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                          {notif.title}
                        </h4>
                        {!isRead && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                        )}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {notif.message}
                      </p>

                      <div className="flex items-center gap-3 text-[10px] text-slate-400 pt-1">
                        <span>{new Date(notif.sentAt || notif.createdAt || Date.now()).toLocaleString('bn-BD')}</span>
                        {notif.type && <span className="capitalize">• {notif.type}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleRead(notif);
                      }}
                      className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      title={isRead ? t('অপঠিত হিসেবে চিহ্নিত করুন', 'Mark as Unread') : t('পঠিত হিসেবে চিহ্নিত করুন', 'Mark as Read')}
                    >
                      {isRead ? <Mail className="w-4 h-4" /> : <MailOpen className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default ExpertNotificationsPage;
