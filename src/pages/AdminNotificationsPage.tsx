import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import {
  AdminNotification,
  RecipientType,
  NotificationType,
  NotificationStatus
} from '../types/notification';
import {
  getNotifications,
  createNotification,
  deleteNotification,
  resendNotification,
  RECIPIENT_LABELS_BN,
  NOTIFICATION_TYPE_LABELS_BN,
  NOTIFICATION_STATUS_LABELS_BN
} from '../services/notificationStorage';
import {
  Bell,
  Send,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  X,
  Search,
  Filter,
  RotateCcw,
  Trash2,
  Eye,
  ChevronRight,
  ArrowLeft,
  Users,
  UserCheck,
  ShieldAlert,
  Sparkles,
  Info,
  Check,
  RefreshCw
} from 'lucide-react';
import { Button } from '../components/common/Button';

// Convert English digits to Bengali numerals
const toBnDigits = (num: number | string): string => {
  return num.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

// Format date into human-readable Bengali
const formatBanglaDateTime = (isoString?: string): string => {
  if (!isoString) return 'অনির্দিষ্ট';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const monthsBn = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];
    const day = toBnDigits(d.getDate());
    const month = monthsBn[d.getMonth()];
    const year = toBnDigits(d.getFullYear());
    const hours = toBnDigits(d.getHours().toString().padStart(2, '0'));
    const minutes = toBnDigits(d.getMinutes().toString().padStart(2, '0'));
    return `${day} ${month} ${year}, ${hours}:${minutes}`;
  } catch {
    return isoString;
  }
};

export const AdminNotificationsPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const { id: paramNotifId } = useParams<{ id?: string }>();

  // Sub-views
  const isSendView = location.pathname.endsWith('/send');
  const isHistoryView = location.pathname.endsWith('/history');
  const isDetailView = !isSendView && Boolean(paramNotifId);

  // Storage State
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [recipientFilter, setRecipientFilter] = useState<'all' | RecipientType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | NotificationStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | NotificationType>('all');

  // Selected for Modal Actions
  const [selectedNotif, setSelectedNotif] = useState<AdminNotification | null>(null);
  const [deleteConfirmNotif, setDeleteConfirmNotif] = useState<AdminNotification | null>(null);

  // Form State for Send / Schedule
  const [formTitle, setFormTitle] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formRecipientType, setFormRecipientType] = useState<RecipientType>('all');
  const [formSpecificName, setFormSpecificName] = useState('');
  const [formNotificationType, setFormNotificationType] = useState<NotificationType>('general');
  const [sendTiming, setSendTiming] = useState<'now' | 'schedule'>('now');
  const [scheduleDateTime, setScheduleDateTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load Notifications
  useEffect(() => {
    const loaded = getNotifications();
    setNotifications(loaded);
  }, [refreshTrigger]);

  // Sync with param ID
  useEffect(() => {
    if (paramNotifId) {
      const match = notifications.find(n => n.id === paramNotifId);
      if (match) {
        setSelectedNotif(match);
      }
    } else {
      setSelectedNotif(null);
    }
  }, [paramNotifId, notifications]);

  // Handle Send Form Submission
  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      showToast('নোটিফিকেশনের শিরোনাম লিখুন।', 'error');
      return;
    }
    if (!formMessage.trim()) {
      showToast('বার্তার বিবরণ লিখুন।', 'error');
      return;
    }
    if (sendTiming === 'schedule' && !scheduleDateTime) {
      showToast('নির্ধারিত সময় ও তারিখ নির্বাচন করুন।', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      createNotification(
        {
          title: formTitle.trim(),
          message: formMessage.trim(),
          recipientType: formRecipientType,
          recipientTargetName: formRecipientType === 'specific' ? formSpecificName.trim() : undefined,
          type: formNotificationType,
          status: sendTiming === 'now' ? 'sent' : 'scheduled',
          scheduledFor: sendTiming === 'schedule' ? scheduleDateTime : undefined
        },
        sendTiming === 'now'
      );

      showToast(
        sendTiming === 'now'
          ? 'নোটিফিকেশন সফলভাবে পাঠানো হয়েছে।'
          : 'নোটিফিকেশন সফলভাবে শিডিউল করা হয়েছে।',
        'success'
      );

      setRefreshTrigger(prev => prev + 1);
      // Reset form
      setFormTitle('');
      setFormMessage('');
      setFormRecipientType('all');
      setFormSpecificName('');
      setFormNotificationType('general');
      setSendTiming('now');
      setScheduleDateTime('');
      navigate('/admin/notifications');
    } catch (err: any) {
      showToast(err?.message || 'নোটিফিকেশন প্রেরণ ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resend Notification
  const handleResend = (notif: AdminNotification) => {
    try {
      const resent = resendNotification(notif.id);
      showToast(`"${resent.title}" বার্তাটি পুনরায় প্রেরণ করা হয়েছে।`, 'success');
      setRefreshTrigger(prev => prev + 1);
      if (selectedNotif?.id === notif.id) {
        setSelectedNotif(resent);
      }
    } catch (err: any) {
      showToast(err?.message || 'পুনরায় প্রেরণ ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Delete Notification
  const handleDelete = (notif: AdminNotification) => {
    try {
      deleteNotification(notif.id);
      showToast('নোটিফিকেশন রেকর্ড মুছে ফেলা হয়েছে।', 'success');
      setRefreshTrigger(prev => prev + 1);
      setDeleteConfirmNotif(null);
      if (selectedNotif?.id === notif.id) {
        navigate('/admin/notifications');
      }
    } catch (err: any) {
      showToast(err?.message || 'মুছে ফেলা সম্ভব হয়নি।', 'error');
    }
  };

  // Overview Counts
  const totalCount = notifications.length;
  const sentTodayCount = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return notifications.filter(n => n.sentAt && n.sentAt.slice(0, 10) === today).length;
  }, [notifications]);
  const unreadCount = notifications.filter(n => !n.isRead).length;
  const scheduledCount = notifications.filter(n => n.status === 'scheduled').length;

  // Filtered List
  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      // Search
      const search = searchTerm.trim().toLowerCase();
      if (search) {
        const matchTitle = n.title.toLowerCase().includes(search);
        const matchMsg = n.message.toLowerCase().includes(search);
        const matchTarget = (n.recipientTargetName || '').toLowerCase().includes(search);
        if (!matchTitle && !matchMsg && !matchTarget) return false;
      }
      // Recipient
      if (recipientFilter !== 'all' && n.recipientType !== recipientFilter) {
        return false;
      }
      // Status
      if (statusFilter !== 'all' && n.status !== statusFilter) {
        return false;
      }
      // Type
      if (typeFilter !== 'all' && n.type !== typeFilter) {
        return false;
      }
      return true;
    });
  }, [notifications, searchTerm, recipientFilter, statusFilter, typeFilter]);

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
              <Link to="/admin/dashboard" className="hover:text-emerald-600 transition-colors">
                {t('অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {t('নোটিফিকেশন ব্যবস্থাপনা', 'Notifications')}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Bell className="w-8 h-8 text-emerald-600" />
              {t('নোটিফিকেশন ও মেসেজিং কনসোল', 'Notification & Broadcast Console')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t(
                'কৃষক ও বিশেষজ্ঞদের জন্য জরুরি কৃষি সতর্কতা, আবহাওয়া পূর্বাভাস এবং সিস্টেম আপডেট প্রেরণ।',
                'Send critical alerts, agricultural weather advisories, and system broadcasts.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/admin/notifications/send"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm shadow-emerald-600/20 transition-all hover:shadow"
            >
              <Send className="w-4 h-4" />
              {t('নতুন নোটিফিকেশন পাঠান', 'Broadcast Notification')}
            </Link>
          </div>
        </div>

        {/* 1. Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('মোট নোটিফিকেশন', 'Total Broadcasts')}
                </p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {toBnDigits(totalCount)} <span className="text-xs font-normal text-slate-500">টি বার্তা</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                <Bell className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('সর্বমোট প্রেরিত ও প্রস্তুতকৃত পুশ নোটিফিকেশন', 'All sent and scheduled alerts')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('আজ পাঠানো হয়েছে', 'Sent Today')}
                </p>
                <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {toBnDigits(sentTodayCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
                <Send className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('আজকের দিনে সফলভাবে ডেলিভারকৃত বার্তা', 'Delivered to active users today')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('অদেখা / Unread', 'Unread')}
                </p>
                <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                  {toBnDigits(unreadCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600">
                <AlertCircle className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('ব্যবহারকারী এখনও খোলেননি', 'Pending recipient review')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('নির্ধারিত / Scheduled', 'Scheduled')}
                </p>
                <h3 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                  {toBnDigits(scheduledCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600">
                <Clock className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
              {t('নির্দিষ্ট তারিখে স্বয়ংক্রিয়ভাবে প্রেরিত হবে', 'Queued for future delivery')}
            </p>
          </div>
        </div>

        {/* View Switcher: Send Form vs History/List */}
        {isSendView ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/admin/notifications')}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-600 dark:text-slate-300"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Send className="w-5 h-5 text-emerald-600" />
                    {t('নতুন নোটিফিকেশন প্রেরণ বা শিডিউল করুন', 'Send or Schedule Notification')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('গ্রাহক শ্রেণি এবং নোটিফিকেশনের ধরন নির্ধারণ করে তাৎক্ষণিক পাঠান অথবা সময় নির্ধারণ করুন।', 'Target specific user groups and broadcast instant or scheduled push alerts.')}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSendNotification} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('প্রাপক নির্বাচন (Target Audience) *', 'Target Audience *')}
                  </label>
                  <select
                    value={formRecipientType}
                    onChange={e => setFormRecipientType(e.target.value as RecipientType)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">সকল ব্যবহারকারী (কৃষক ও বিশেষজ্ঞ)</option>
                    <option value="farmers">সকল নিবন্ধিত কৃষক (Farmers Only)</option>
                    <option value="experts">সকল কৃষি বিশেষজ্ঞ (Experts Only)</option>
                    <option value="specific">নির্দিষ্ট কোনো ব্যবহারকারী (Specific User)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('নোটিফিকেশনের ধরন *', 'Notification Type *')}
                  </label>
                  <select
                    value={formNotificationType}
                    onChange={e => setFormNotificationType(e.target.value as NotificationType)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="general">সাধারণ তথ্য (General Info)</option>
                    <option value="warning">গুরুত্বপূর্ণ সতর্কতা (Critical Alert)</option>
                    <option value="advisory">কৃষি পরামর্শ (Crop Advisory)</option>
                    <option value="system">সিস্টেম আপডেট (System Maintenance)</option>
                  </select>
                </div>
              </div>

              {formRecipientType === 'specific' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('নির্দিষ্ট ব্যবহারকারীর নাম ও বিবরণ *', 'Specific User Details *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formSpecificName}
                    onChange={e => setFormSpecificName(e.target.value)}
                    placeholder="যেমন: মো. আব্দুল করিম (শিবগঞ্জ, বগুড়া - ০১৭১১২২৩৩৪)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('নোটিফিকেশনের শিরোনাম *', 'Notification Title *')}
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  placeholder="যেমন: আকস্মিক শৈত্যপ্রবাহ ও রবি ফসলের বিশেষ কুয়াশা সতর্কতা"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('বার্তার মূল বিবরণ *', 'Message Body *')}
                </label>
                <textarea
                  rows={4}
                  required
                  value={formMessage}
                  onChange={e => setFormMessage(e.target.value)}
                  placeholder="স্পষ্ট ও সহজ ভাষায় কৃষকদের জন্য করণীয় বার্তা লিখুন..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 leading-relaxed"
                />
              </div>

              {/* Timing Selection */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 space-y-4">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('প্রেরণের সময় নির্ধারণ (Delivery Timing)', 'Delivery Timing')}
                </label>
                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="timingRadio"
                      checked={sendTiming === 'now'}
                      onChange={() => setSendTiming('now')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-slate-900 dark:text-white font-medium">
                      তাৎক্ষণিক প্রেরণ করুন (Send Immediately)
                    </span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="timingRadio"
                      checked={sendTiming === 'schedule'}
                      onChange={() => setSendTiming('schedule')}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-slate-900 dark:text-white font-medium">
                      নির্দিষ্ট সময়ে শিডিউল করুন (Schedule for Later)
                    </span>
                  </label>
                </div>

                {sendTiming === 'schedule' && (
                  <div className="pt-2">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      তারিখ ও সময় নির্ধারণ করুন
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={scheduleDateTime}
                      onChange={e => setScheduleDateTime(e.target.value)}
                      className="px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/admin/notifications')}
                >
                  {t('বাতিল করুন', 'Cancel')}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  className={sendTiming === 'now' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'}
                >
                  {sendTiming === 'now' ? (
                    <>
                      <Send className="w-4 h-4 mr-1.5" />
                      {t('এখনই পাঠান', 'Send Now')}
                    </>
                  ) : (
                    <>
                      <Clock className="w-4 h-4 mr-1.5" />
                      {t('শিডিউল নিশ্চিত করুন', 'Schedule')}
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                {/* Search */}
                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder={t('শিরোনাম বা বার্তা খুঁজুন...', 'Search title or message body...')}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-emerald-500"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Recipient Filter */}
                <div className="md:col-span-3">
                  <select
                    value={recipientFilter}
                    onChange={e => setRecipientFilter(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">{t('সকল গ্রাহক শ্রেণি', 'All Audiences')}</option>
                    <option value="farmers">{t('সকল কৃষক', 'Farmers')}</option>
                    <option value="experts">{t('সকল বিশেষজ্ঞ', 'Experts')}</option>
                    <option value="specific">{t('নির্দিষ্ট ব্যবহারকারী', 'Specific Users')}</option>
                  </select>
                </div>

                {/* Status Filter */}
                <div className="md:col-span-3">
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">{t('সকল স্ট্যাটাস', 'All Status')}</option>
                    <option value="sent">{t('পাঠানো হয়েছে (Sent)', 'Sent')}</option>
                    <option value="scheduled">{t('নির্ধারিত (Scheduled)', 'Scheduled')}</option>
                    <option value="failed">{t('ব্যর্থ (Failed)', 'Failed')}</option>
                  </select>
                </div>

                {/* Reset Button */}
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setRecipientFilter('all');
                      setStatusFilter('all');
                      setTypeFilter('all');
                    }}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 transition-colors"
                    title={t('ফিল্টার রিসেট', 'Reset Filter')}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Notifications Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  {t('নোটিফিকেশন তালিকা', 'Notification Records')} ({toBnDigits(filteredNotifications.length)} {t('টি রেকর্ড প্রদর্শিত', 'records displayed')})
                </p>
                <Link
                  to="/admin/notifications/history"
                  className="text-xs font-medium text-emerald-600 hover:underline"
                >
                  {t('ইতিহাস রিফ্রেশ', 'Refresh History')}
                </Link>
              </div>

              {filteredNotifications.length === 0 ? (
                <div className="py-16 text-center">
                  <Bell className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                  <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                    {t('কোনো নোটিফিকেশন পাওয়া যায়নি', 'No Notifications Found')}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                    {t('আপনার ফিল্টারের সাথে মিল রেখে কোনো রেকর্ড নেই। নতুন নোটিফিকেশন পাঠাতে ওপরের বাটনে ক্লিক করুন।', 'No alerts match your filter criteria.')}
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop Table View */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs uppercase font-semibold">
                        <tr>
                          <th className="py-3 px-4">{t('শিরোনাম ও সারসংক্ষেপ', 'Title & Message')}</th>
                          <th className="py-3 px-4">{t('ধরন', 'Type')}</th>
                          <th className="py-3 px-4">{t('প্রাপক শ্রেণি', 'Audience')}</th>
                          <th className="py-3 px-4 text-center">{t('ডেলিভারি', 'Delivery')}</th>
                          <th className="py-3 px-4 text-center">{t('স্ট্যাটাস', 'Status')}</th>
                          <th className="py-3 px-4 text-center">{t('তারিখ ও সময়', 'Sent / Scheduled Date')}</th>
                          <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {filteredNotifications.map(n => (
                          <tr
                            key={n.id}
                            className="hover:bg-emerald-50/40 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="py-3.5 px-4 max-w-md">
                              <Link
                                to={`/admin/notifications/${n.id}`}
                                className="font-bold text-slate-900 dark:text-white hover:text-emerald-600 transition-colors line-clamp-1"
                              >
                                {n.title}
                              </Link>
                              <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                                {n.message}
                              </p>
                            </td>

                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                                  n.type === 'warning'
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : n.type === 'advisory'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : n.type === 'system'
                                    ? 'bg-purple-50 text-purple-700 border-purple-200'
                                    : 'bg-blue-50 text-blue-700 border-blue-200'
                                }`}
                              >
                                {NOTIFICATION_TYPE_LABELS_BN[n.type]}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 text-xs">
                              <p className="font-semibold text-slate-900 dark:text-white">
                                {RECIPIENT_LABELS_BN[n.recipientType]}
                              </p>
                              {n.recipientTargetName && (
                                <p className="text-slate-500 text-[11px] truncate max-w-[160px]">
                                  {n.recipientTargetName}
                                </p>
                              )}
                            </td>

                            <td className="py-3.5 px-4 text-center text-xs font-mono">
                              <span className="font-bold text-slate-800 dark:text-slate-200">
                                {toBnDigits(n.deliveryCount)}
                              </span>
                              <p className="text-[10px] text-slate-400">সফল: {n.successRate}</p>
                            </td>

                            <td className="py-3.5 px-4 text-center">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                  n.status === 'sent'
                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                    : n.status === 'scheduled'
                                    ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                                    : 'bg-rose-100 text-rose-800 border-rose-300'
                                }`}
                              >
                                {NOTIFICATION_STATUS_LABELS_BN[n.status]}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 text-center text-xs text-slate-500 font-mono">
                              {formatBanglaDateTime(n.sentAt || n.scheduledFor || n.createdAt)}
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Link
                                  to={`/admin/notifications/${n.id}`}
                                  className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('বিস্তারিত দেখুন', 'View Details')}
                                >
                                  <Eye className="w-4 h-4" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleResend(n)}
                                  className="p-1.5 text-slate-500 hover:text-blue-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('পুনরায় প্রেরণ', 'Resend Broadcast')}
                                >
                                  <RefreshCw className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmNotif(n)}
                                  className="p-1.5 text-slate-500 hover:text-rose-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('মুছে ফেলুন', 'Delete')}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card View */}
                  <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredNotifications.map(n => (
                      <div key={n.id} className="p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              n.type === 'warning'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : n.type === 'advisory'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                          >
                            {NOTIFICATION_TYPE_LABELS_BN[n.type]}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              n.status === 'sent'
                                ? 'bg-emerald-100 text-emerald-800'
                                : n.status === 'scheduled'
                                ? 'bg-indigo-100 text-indigo-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {NOTIFICATION_STATUS_LABELS_BN[n.status]}
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                          {n.title}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                          {n.message}
                        </p>

                        <div className="text-[11px] text-slate-500 space-y-1 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg font-mono">
                          <p>প্রাপক: {RECIPIENT_LABELS_BN[n.recipientType]}</p>
                          <p>ডেলিভারি: {toBnDigits(n.deliveryCount)} টি (সফল: {n.successRate})</p>
                          <p>তারিখ: {formatBanglaDateTime(n.sentAt || n.scheduledFor || n.createdAt)}</p>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <Link
                            to={`/admin/notifications/${n.id}`}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {t('বিস্তারিত', 'Details')}
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleResend(n)}
                            className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium flex items-center gap-1"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            {t('পুনরায় পাঠান', 'Resend')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmNotif(n)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {t('মুছুন', 'Delete')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* NOTIFICATION DETAILS MODAL (/admin/notifications/:id)    */}
        {/* ======================================================== */}
        {selectedNotif && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
              <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      selectedNotif.type === 'warning'
                        ? 'bg-rose-100 text-rose-600'
                        : selectedNotif.type === 'advisory'
                        ? 'bg-emerald-100 text-emerald-600'
                        : 'bg-blue-100 text-blue-600'
                    }`}
                  >
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      {NOTIFICATION_TYPE_LABELS_BN[selectedNotif.type]}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {selectedNotif.title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/admin/notifications')}
                  className="p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Message text */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <p className="text-xs font-semibold text-slate-500 mb-1">বার্তার সম্পূর্ণ বিবরণ:</p>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {selectedNotif.message}
                </p>
              </div>

              {/* Delivery stats */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 rounded-xl border border-emerald-100 dark:border-emerald-900">
                <div>
                  <span className="text-slate-500 block">প্রাপক শ্রেণি:</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block">
                    {RECIPIENT_LABELS_BN[selectedNotif.recipientType]}
                  </strong>
                  {selectedNotif.recipientTargetName && (
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      {selectedNotif.recipientTargetName}
                    </span>
                  )}
                </div>

                <div>
                  <span className="text-slate-500 block">ডেলিভারি স্থিতি:</span>
                  <strong className="text-emerald-700 dark:text-emerald-400 mt-0.5 block font-mono">
                    {toBnDigits(selectedNotif.deliveryCount)} গ্রাহক ({selectedNotif.successRate})
                  </strong>
                </div>

                <div>
                  <span className="text-slate-500 block">বর্তমান স্ট্যাটাস:</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block">
                    {NOTIFICATION_STATUS_LABELS_BN[selectedNotif.status]}
                  </strong>
                </div>

                <div>
                  <span className="text-slate-500 block">প্রেরণের সময়:</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block font-mono text-[11px]">
                    {formatBanglaDateTime(selectedNotif.sentAt || selectedNotif.scheduledFor || selectedNotif.createdAt)}
                  </strong>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleResend(selectedNotif)}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  পুনরায় পাঠান
                </button>

                <Button
                  variant="outline"
                  onClick={() => navigate('/admin/notifications')}
                >
                  বন্ধ করুন
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirmNotif && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                নোটিফিকেশন রেকর্ড মুছুন
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-5">
                "{deleteConfirmNotif.title}" নোটিফিকেশনটি মুছে ফেলতে চান?
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => setDeleteConfirmNotif(null)}
                >
                  বাতিল
                </Button>
                <Button
                  variant="primary"
                  className="bg-rose-600 hover:bg-rose-700 text-white"
                  onClick={() => handleDelete(deleteConfirmNotif)}
                >
                  মুছে ফেলুন
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

