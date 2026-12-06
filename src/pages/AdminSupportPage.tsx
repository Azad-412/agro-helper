import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../components/common/Toast';
import {
  SupportTicket,
  UserFeedback,
  TicketStatus,
  TicketPriority,
  TicketCategory
} from '../types/support';
import {
  getSupportTickets,
  getFeedbacks,
  updateTicketStatus,
  updateTicketPriority,
  addTicketResolutionNote,
  toggleFeedbackAttention,
  TICKET_CATEGORY_LABELS_BN,
  TICKET_STATUS_LABELS_BN,
  TICKET_PRIORITY_LABELS_BN
} from '../services/supportStorage';
import {
  LifeBuoy,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  Filter,
  RotateCcw,
  Eye,
  Check,
  X,
  Phone,
  Mail,
  User,
  Star,
  ChevronRight,
  ArrowLeft,
  Calendar,
  Send,
  Sparkles,
  AlertCircle,
  HelpCircle,
  Flag,
  FileText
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

export const AdminSupportPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const { id: paramTicketId } = useParams<{ id?: string }>();

  // Sub-views
  const isFeedbackView = location.pathname.endsWith('/feedback');
  const isDetailView = !isFeedbackView && Boolean(paramTicketId);

  // Storage states
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [feedbacks, setFeedbacks] = useState<UserFeedback[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Filters for Tickets
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TicketStatus>(() => {
    if (location.pathname.endsWith('/open')) return 'open';
    if (location.pathname.endsWith('/in-progress')) return 'in-progress';
    if (location.pathname.endsWith('/resolved')) return 'resolved';
    return 'all';
  });
  const [categoryFilter, setCategoryFilter] = useState<'all' | TicketCategory>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TicketPriority>('all');

  // Filters for Feedback
  const [feedbackSearch, setFeedbackSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState<'all' | number>('all');
  const [attentionOnly, setAttentionOnly] = useState(false);

  // Selected for Modal Actions
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [statusModalTicket, setStatusModalTicket] = useState<SupportTicket | null>(null);
  const [targetStatus, setTargetStatus] = useState<TicketStatus>('resolved');
  const [resolutionNoteInput, setResolutionNoteInput] = useState('');
  const [internalNoteInput, setInternalNoteInput] = useState('');
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);

  // Sync with URL sub-routes
  useEffect(() => {
    if (location.pathname.endsWith('/open')) setStatusFilter('open');
    else if (location.pathname.endsWith('/in-progress')) setStatusFilter('in-progress');
    else if (location.pathname.endsWith('/resolved')) setStatusFilter('resolved');
    else if (location.pathname.endsWith('/all')) setStatusFilter('all');
  }, [location.pathname]);

  // Load data
  useEffect(() => {
    const loadedTickets = getSupportTickets();
    const loadedFeedbacks = getFeedbacks();
    setTickets(loadedTickets);
    setFeedbacks(loadedFeedbacks);
  }, [refreshTrigger]);

  // Sync ticket param
  useEffect(() => {
    if (paramTicketId) {
      const match = tickets.find(t => t.id === paramTicketId);
      if (match) {
        setSelectedTicket(match);
      }
    } else {
      setSelectedTicket(null);
    }
  }, [paramTicketId, tickets]);

  // Overview Counts
  const totalTicketsCount = tickets.length;
  const openTicketsCount = tickets.filter(t => t.status === 'open').length;
  const inProgressTicketsCount = tickets.filter(t => t.status === 'in-progress').length;
  const resolvedTicketsCount = tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length;

  // Filtered Tickets
  const filteredTickets = useMemo(() => {
    return tickets.filter(t => {
      // Search
      const search = searchTerm.trim().toLowerCase();
      if (search) {
        const matchSubject = t.subject.toLowerCase().includes(search);
        const matchName = t.userName.toLowerCase().includes(search);
        const matchPhone = (t.userPhone || '').includes(search);
        const matchId = t.id.toLowerCase().includes(search);
        if (!matchSubject && !matchName && !matchPhone && !matchId) return false;
      }
      // Status
      if (statusFilter !== 'all' && t.status !== statusFilter) {
        return false;
      }
      // Category
      if (categoryFilter !== 'all' && t.category !== categoryFilter) {
        return false;
      }
      // Priority
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) {
        return false;
      }
      return true;
    });
  }, [tickets, searchTerm, statusFilter, categoryFilter, priorityFilter]);

  // Filtered Feedbacks
  const filteredFeedbacks = useMemo(() => {
    return feedbacks.filter(f => {
      // Search
      const search = feedbackSearch.trim().toLowerCase();
      if (search) {
        const matchMsg = f.message.toLowerCase().includes(search);
        const matchUser = f.userName.toLowerCase().includes(search);
        const matchLoc = (f.userLocation || '').toLowerCase().includes(search);
        if (!matchMsg && !matchUser && !matchLoc) return false;
      }
      // Rating
      if (ratingFilter !== 'all' && f.rating !== ratingFilter) {
        return false;
      }
      // Attention
      if (attentionOnly && !f.needsAttention) {
        return false;
      }
      return true;
    });
  }, [feedbacks, feedbackSearch, ratingFilter, attentionOnly]);

  // Handle Status Update
  const handleConfirmStatusChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalTicket) return;

    try {
      const updated = updateTicketStatus(statusModalTicket.id, targetStatus, resolutionNoteInput);
      showToast(`টিকেট #${updated.id}-এর স্ট্যাটাস পরিবর্তন সফল হয়েছে।`, 'success');
      setRefreshTrigger(prev => prev + 1);
      setStatusModalTicket(null);
      setResolutionNoteInput('');
      if (selectedTicket?.id === updated.id) {
        setSelectedTicket(updated);
      }
    } catch (err: any) {
      showToast(err?.message || 'স্ট্যাটাস আপডেট ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Handle Priority Update
  const handleUpdatePriority = (newPriority: TicketPriority) => {
    if (!selectedTicket) return;
    try {
      const updated = updateTicketPriority(selectedTicket.id, newPriority);
      showToast(`অগ্রাধিকার পরিবর্তন করে "${TICKET_PRIORITY_LABELS_BN[newPriority]}" করা হয়েছে।`, 'success');
      setSelectedTicket(updated);
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'অগ্রাধিকার পরিবর্তন ব্যর্থ হয়েছে।', 'error');
    }
  };

  // Add Internal Note to Ticket
  const handleAddInternalNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !internalNoteInput.trim()) return;

    setIsSubmittingNote(true);
    try {
      const updated = addTicketResolutionNote(selectedTicket.id, internalNoteInput.trim());
      showToast('অভ্যন্তরীণ সমাধান পর্যবেক্ষণ নোট যুক্ত হয়েছে।', 'success');
      setSelectedTicket(updated);
      setInternalNoteInput('');
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'নোট সংরক্ষণ ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsSubmittingNote(false);
    }
  };

  // Toggle Attention on Feedback
  const handleToggleAttention = (id: string) => {
    try {
      const updated = toggleFeedbackAttention(id);
      showToast(
        updated.needsAttention
          ? 'মতামতটি "বিশেষ দৃষ্টি আকর্ষণ" হিসেবে চিহ্নিত করা হয়েছে।'
          : 'মতামতের দৃষ্টি আকর্ষণ ফ্ল্যাগ সরানো হয়েছে।',
        'info'
      );
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      showToast(err?.message || 'ব্যর্থ হয়েছে।', 'error');
    }
  };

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
                {t('সহায়তা ও প্রতিক্রিয়া', 'Support & Feedback')}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <LifeBuoy className="w-8 h-8 text-orange-600" />
              {t('সহায়তা ও প্রতিক্রিয়া ব্যবস্থাপনা', 'Helpdesk & Feedback Management')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t(
                'AgroHelper ব্যবহারকারীদের সহায়তার অনুরোধ, অভিযোগ এবং মূল্যবান মতামত এক জায়গা থেকে পরিচালনা করুন।',
                'Resolve user support inquiries, technical tickets, and review farmer/expert feedback.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/admin/support/feedback"
              className={`px-3.5 py-2 rounded-lg text-sm font-medium border flex items-center gap-2 transition-colors ${
                isFeedbackView
                  ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700 text-orange-700 dark:text-orange-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              <Star className="w-4 h-4 text-amber-500" />
              {t('ব্যবহারকারীর মতামত', 'User Feedback')}
            </Link>
          </div>
        </div>

        {/* 1. Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/admin/support/all"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-orange-200 dark:hover:border-orange-800 transition-colors block"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t('মোট Support Request', 'Total Tickets')}
                </p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {toBnDigits(totalTicketsCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-950/50 flex items-center justify-center text-orange-600">
                <LifeBuoy className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 mt-2">
              কৃষক ও বিশেষজ্ঞদের সর্বমোট অনুরোধ
            </p>
          </Link>

          <Link
            to="/admin/support/open"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-rose-200 dark:hover:border-rose-800 transition-colors block"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t('নতুন / Open Request', 'Open Tickets')}
                </p>
                <h3 className="text-2xl font-bold text-rose-600 mt-1">
                  {toBnDigits(openTicketsCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center text-rose-600">
                <AlertCircle className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 mt-2">
              অবিলম্বে সমাধানের অপেক্ষায় রয়েছে
            </p>
          </Link>

          <Link
            to="/admin/support/in-progress"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-amber-200 dark:hover:border-amber-800 transition-colors block"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t('সমাধানাধীন / In-Progress', 'In-Progress')}
                </p>
                <h3 className="text-2xl font-bold text-amber-600 mt-1">
                  {toBnDigits(inProgressTicketsCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600">
                <Clock className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 mt-2">
              টিম কর্তৃক যাচাই ও তদন্ত চলমান
            </p>
          </Link>

          <Link
            to="/admin/support/resolved"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors block"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t('সমাধানকৃত Request', 'Resolved Tickets')}
                </p>
                <h3 className="text-2xl font-bold text-emerald-600 mt-1">
                  {toBnDigits(resolvedTicketsCount)} <span className="text-xs font-normal text-slate-500">টি</span>
                </h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[12px] text-slate-500 mt-2">
              সফলভাবে সমাধান ও উত্তর সম্পন্ন
            </p>
          </Link>
        </div>

        {/* Navigation Tabs between Tickets & Feedback */}
        <div className="border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/admin/support"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                !isFeedbackView
                  ? 'border-orange-600 text-orange-600 bg-orange-50/50 dark:bg-orange-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <LifeBuoy className="w-4 h-4" />
              {t('সাপোর্ট টিকেট ও অভিযোগ', 'Support Tickets')}
            </Link>

            <Link
              to="/admin/support/feedback"
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-2 ${
                isFeedbackView
                  ? 'border-orange-600 text-orange-600 bg-orange-50/50 dark:bg-orange-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Star className="w-4 h-4 text-amber-500" />
              {t('ব্যবহারকারীর রেটিং ও প্রতিক্রিয়া', 'Feedback & Ratings')}
            </Link>
          </div>
        </div>

        {/* ======================================================== */}
        {/* VIEW 1: SUPPORT TICKETS LIST                             */}
        {/* ======================================================== */}
        {!isFeedbackView && (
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
                    placeholder={t('টিকেট আইডি, বিষয় বা ব্যবহারকারী খুঁজুন...', 'Search ticket ID, subject or user...')}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-orange-500"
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

                {/* Status Filter */}
                <div className="md:col-span-3">
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="all">{t('সকল স্ট্যাটাস', 'All Status')}</option>
                    <option value="open">নতুন (Open)</option>
                    <option value="in-progress">সমাধানাধীন (In-Progress)</option>
                    <option value="resolved">সমাধানকৃত (Resolved)</option>
                    <option value="closed">বন্ধ (Closed)</option>
                  </select>
                </div>

                {/* Category Filter */}
                <div className="md:col-span-3">
                  <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="all">{t('সকল ক্যাটাগরি', 'All Categories')}</option>
                    <option value="account-issue">অ্যাকাউন্ট সমস্যা</option>
                    <option value="login-issue">লগইন সমস্যা</option>
                    <option value="agri-advisory">কৃষি পরামর্শ সংক্রান্ত</option>
                    <option value="expert-related">বিশেষজ্ঞ সেবা সংক্রান্ত</option>
                    <option value="technical">টেকনিক্যাল সমস্যা</option>
                    <option value="other">অন্যান্য</option>
                  </select>
                </div>

                {/* Reset */}
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setStatusFilter('all');
                      setCategoryFilter('all');
                      setPriorityFilter('all');
                    }}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 transition-colors"
                    title={t('ফিল্টার রিসেট', 'Reset Filter')}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Support Tickets Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  {t('সাপোর্ট টিকেট তালিকা', 'Support Tickets')} ({toBnDigits(filteredTickets.length)} {t('টি রেকর্ড প্রদর্শিত', 'records displayed')})
                </p>
                <Link
                  to="/admin/support/all"
                  className="text-xs font-medium text-orange-600 hover:underline"
                >
                  {t('তালিকা রিফ্রেশ', 'Refresh Tickets')}
                </Link>
              </div>

              {filteredTickets.length === 0 ? (
                <div className="py-16 text-center">
                  <LifeBuoy className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                  <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                    {t('কোনো সাপোর্ট টিকেট পাওয়া যায়নি', 'No Tickets Found')}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                    {t('আপনার ফিল্টার বা সার্চ শব্দের সাথে মিল রেখে কোনো টিকেট মেলেনি।', 'No tickets match your search criteria.')}
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop Table View */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs uppercase font-semibold">
                        <tr>
                          <th className="py-3 px-4">{t('আইডি ও বিষয়', 'Ticket ID & Subject')}</th>
                          <th className="py-3 px-4">{t('ব্যবহারকারী ও ভূমিকা', 'User & Role')}</th>
                          <th className="py-3 px-4">{t('ক্যাটাগরি', 'Category')}</th>
                          <th className="py-3 px-4 text-center">{t('অগ্রাধিকার', 'Priority')}</th>
                          <th className="py-3 px-4 text-center">{t('স্ট্যাটাস', 'Status')}</th>
                          <th className="py-3 px-4 text-center">{t('তৈরির তারিখ', 'Created Date')}</th>
                          <th className="py-3 px-4 text-right">{t('অ্যাকশন', 'Actions')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {filteredTickets.map(ticket => (
                          <tr
                            key={ticket.id}
                            className="hover:bg-orange-50/40 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="py-3.5 px-4 max-w-md">
                              <span className="text-[11px] font-mono font-bold text-orange-600 bg-orange-50 dark:bg-orange-950/50 px-2 py-0.5 rounded border border-orange-200 dark:border-orange-800 inline-block mb-1">
                                #{ticket.id}
                              </span>
                              <Link
                                to={`/admin/support/${ticket.id}`}
                                className="font-bold text-slate-900 dark:text-white hover:text-orange-600 transition-colors line-clamp-1 block"
                              >
                                {ticket.subject}
                              </Link>
                              <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                                {ticket.description}
                              </p>
                            </td>

                            <td className="py-3.5 px-4 text-xs">
                              <p className="font-semibold text-slate-900 dark:text-white">
                                {ticket.userName}
                              </p>
                              <span
                                className={`inline-block mt-0.5 text-[10px] px-2 py-0.2 rounded-full font-semibold border ${
                                  ticket.userRole === 'farmer'
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-purple-50 text-purple-800 border-purple-200'
                                }`}
                              >
                                {ticket.userRole === 'farmer' ? 'কৃষক' : 'বিশেষজ্ঞ'}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                {TICKET_CATEGORY_LABELS_BN[ticket.category]}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 text-center">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                                  ticket.priority === 'high'
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : ticket.priority === 'medium'
                                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                                    : 'bg-blue-50 text-blue-700 border-blue-200'
                                }`}
                              >
                                {TICKET_PRIORITY_LABELS_BN[ticket.priority]}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  setStatusModalTicket(ticket);
                                  setTargetStatus(ticket.status === 'open' ? 'in-progress' : 'resolved');
                                  setResolutionNoteInput(ticket.resolutionNote || '');
                                }}
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                                  ticket.status === 'resolved' || ticket.status === 'closed'
                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                    : ticket.status === 'in-progress'
                                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                                    : 'bg-rose-100 text-rose-800 border-rose-300'
                                }`}
                              >
                                {TICKET_STATUS_LABELS_BN[ticket.status]}
                              </button>
                            </td>

                            <td className="py-3.5 px-4 text-center text-xs text-slate-500 font-mono">
                              {formatBanglaDateTime(ticket.createdAt)}
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Link
                                  to={`/admin/support/${ticket.id}`}
                                  className="p-1.5 text-slate-500 hover:text-orange-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title={t('বিস্তারিত দেখুন', 'View Details')}
                                >
                                  <Eye className="w-4 h-4" />
                                </Link>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card View */}
                  <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredTickets.map(ticket => (
                      <div key={ticket.id} className="p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                            #{ticket.id}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              ticket.status === 'resolved' || ticket.status === 'closed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ticket.status === 'in-progress'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {TICKET_STATUS_LABELS_BN[ticket.status]}
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                          {ticket.subject}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                          {ticket.description}
                        </p>

                        <div className="text-[11px] text-slate-500 space-y-1 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg">
                          <p>ব্যবহারকারী: {ticket.userName} ({ticket.userRole === 'farmer' ? 'কৃষক' : 'বিশেষজ্ঞ'})</p>
                          <p>ক্যাটাগরি: {TICKET_CATEGORY_LABELS_BN[ticket.category]}</p>
                          <p>তারিখ: {formatBanglaDateTime(ticket.createdAt)}</p>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <Link
                            to={`/admin/support/${ticket.id}`}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            বিস্তারিত ও সমাধান
                          </Link>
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
        {/* VIEW 2: USER FEEDBACK SECTION                            */}
        {/* ======================================================== */}
        {isFeedbackView && (
          <div className="space-y-4">
            {/* Feedback Filter Bar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-6 relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={feedbackSearch}
                    onChange={e => setFeedbackSearch(e.target.value)}
                    placeholder={t('মতামতের বার্তা, ব্যবহারকারী বা এলাকা খুঁজুন...', 'Search feedback message or location...')}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-orange-500"
                  />
                  {feedbackSearch && (
                    <button
                      type="button"
                      onClick={() => setFeedbackSearch('')}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="md:col-span-3">
                  <select
                    value={ratingFilter}
                    onChange={e => setRatingFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="all">সকল রেটিং (All Ratings)</option>
                    <option value="5">৫ স্টার রেটিং (5 Stars)</option>
                    <option value="4">৪ স্টার রেটিং (4 Stars)</option>
                    <option value="3">৩ স্টার রেটিং (3 Stars)</option>
                  </select>
                </div>

                <div className="md:col-span-3 flex items-center gap-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={attentionOnly}
                      onChange={e => setAttentionOnly(e.target.checked)}
                      className="rounded text-orange-600 focus:ring-orange-500"
                    />
                    <span>শুধুমাত্র বিশেষ নজর প্রয়োজন</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Feedback Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFeedbacks.map(fb => (
                <div
                  key={fb.id}
                  className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm space-y-3 transition-colors ${
                    fb.needsAttention
                      ? 'border-orange-300 dark:border-orange-800 bg-orange-50/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-sm">
                        {fb.userName.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                          {fb.userName}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {fb.userRole === 'farmer' ? 'কৃষক' : 'বিশেষজ্ঞ'} {fb.userLocation && `• ${fb.userLocation}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < fb.rating ? 'fill-amber-500' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    "{fb.message}"
                  </p>

                  <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                    <span>তারিখ: {formatBanglaDateTime(fb.createdAt)}</span>

                    <button
                      type="button"
                      onClick={() => handleToggleAttention(fb.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        fb.needsAttention
                          ? 'bg-orange-100 text-orange-800 border border-orange-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <Flag className={`w-3.5 h-3.5 ${fb.needsAttention ? 'fill-orange-600' : ''}`} />
                      {fb.needsAttention ? 'দৃষ্টি আকর্ষণ চিহ্নিত' : 'দৃষ্টি আকর্ষণ করুন'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TICKET DETAILS MODAL (/admin/support/:id)                */}
        {/* ======================================================== */}
        {selectedTicket && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-6 p-6">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs font-mono font-bold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded border border-orange-200">
                      #{selectedTicket.id}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        selectedTicket.status === 'resolved' || selectedTicket.status === 'closed'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-amber-100 text-amber-800 border-amber-300'
                      }`}
                    >
                      {TICKET_STATUS_LABELS_BN[selectedTicket.status]}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {selectedTicket.subject}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/admin/support')}
                  className="p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User and Category info */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-slate-500 block">ব্যবহারকারীর নাম:</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block">{selectedTicket.userName}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">মোবাইল:</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block font-mono">{selectedTicket.userPhone || '—'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">ক্যাটাগরি:</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block">{TICKET_CATEGORY_LABELS_BN[selectedTicket.category]}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1">অগ্রাধিকার পরিবর্তন:</span>
                  <select
                    value={selectedTicket.priority}
                    onChange={e => handleUpdatePriority(e.target.value as TicketPriority)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400 focus:ring-1 focus:ring-orange-500 cursor-pointer"
                  >
                    <option value="high">উচ্চ অগ্রাধিকার</option>
                    <option value="medium">মাঝারি</option>
                    <option value="normal">সাধারণ</option>
                  </select>
                </div>
              </div>

              {/* Issue Description */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  সমস্যার পূর্ণ বিবরণ:
                </h4>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {selectedTicket.description}
                </div>
              </div>

              {/* Resolution Note if resolved */}
              {selectedTicket.resolutionNote && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 space-y-1">
                  <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    প্রদত্ত সমাধান ও করণীয় নির্দেশিকা:
                  </h4>
                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                    {selectedTicket.resolutionNote}
                  </p>
                </div>
              )}

              {/* Ticket Activity Timeline */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-orange-600" />
                  কার্যক্রমের ধারাবাহিক বিবরণী (Timeline):
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedTicket.timeline && selectedTicket.timeline.length > 0 ? (
                    selectedTicket.timeline.map((entry, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 text-xs bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700"
                      >
                        <div className="w-2 h-2 rounded-full bg-orange-500 mt-1 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {entry.action}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono shrink-0">
                              {formatBanglaDateTime(entry.timestamp)}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            সম্পাদনকারী: {entry.actor}
                          </p>
                          {entry.note && (
                            <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                              {entry.note}
                            </p>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">কোনো টাইমলাইন রেকর্ড পাওয়া যায়নি।</p>
                  )}
                </div>
              </div>

              {/* Add Internal Note */}
              <form onSubmit={handleAddInternalNote} className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  অভ্যন্তরীণ সমাধান পর্যবেক্ষণ নোট যোগ করুন
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={internalNoteInput}
                    onChange={e => setInternalNoteInput(e.target.value)}
                    placeholder="যেমন: কারিগরি দলের সাথে কথা বলা হয়েছে, সমাধান প্রক্রিয়াধীন..."
                    className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={isSubmittingNote}
                    className="bg-orange-600 hover:bg-orange-700 text-white text-xs"
                  >
                    নোট যোগ করুন
                  </Button>
                </div>
              </form>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStatusModalTicket(selectedTicket);
                      setTargetStatus(selectedTicket.status === 'resolved' ? 'open' : 'resolved');
                      setResolutionNoteInput(selectedTicket.resolutionNote || '');
                    }}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {selectedTicket.status === 'resolved' ? 'পুনরায় ওপেন করুন' : 'টিকেট সমাধান করুন'}
                  </button>
                </div>

                <Button
                  variant="outline"
                  onClick={() => navigate('/admin/support')}
                >
                  বন্ধ করুন
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Status Change / Resolve Ticket Modal */}
        {statusModalTicket && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                টিকেট স্ট্যাটাস পরিবর্তন
              </h3>
              <p className="text-xs text-slate-500">
                টিকেট #{statusModalTicket.id} ("{statusModalTicket.subject}")-এর জন্য সমাধান নোট যুক্ত করুন।
              </p>

              <form onSubmit={handleConfirmStatusChange} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    নতুন স্ট্যাটাস নির্বাচন করুন
                  </label>
                  <select
                    value={targetStatus}
                    onChange={e => setTargetStatus(e.target.value as TicketStatus)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="open">নতুন (Open)</option>
                    <option value="in-progress">সমাধানাধীন (In-Progress)</option>
                    <option value="resolved">সমাধানকৃত (Resolved)</option>
                    <option value="closed">বন্ধ (Closed)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    সমাধান বিবরণ ও ব্যবহারকারীর করণীয় (Resolution Note)
                  </label>
                  <textarea
                    rows={3}
                    value={resolutionNoteInput}
                    onChange={e => setResolutionNoteInput(e.target.value)}
                    placeholder="সমস্যাটি কীভাবে সমাধান করা হয়েছে তা স্পষ্টভাবে লিখুন..."
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStatusModalTicket(null)}
                  >
                    বাতিল
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                  >
                    সংরক্ষণ করুন
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

