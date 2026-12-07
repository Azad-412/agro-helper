import {
  SupportTicket,
  UserFeedback,
  TicketStatus,
  TicketPriority,
  TicketCategory
} from '../types/support';
import { logAdminActivity } from './auditStorage';
import { supportApi } from './api';

export const STORAGE_KEY_TICKETS = 'agrohelper_support_tickets';
export const STORAGE_KEY_FEEDBACK = 'agrohelper_user_feedback';

export const TICKET_CATEGORY_LABELS_BN: Record<TicketCategory, string> = {
  'account-issue': 'অ্যাকাউন্ট সমস্যা',
  'login-issue': 'লগইন সমস্যা',
  'agri-advisory': 'কৃষি পরামর্শ সংক্রান্ত',
  'expert-related': 'বিশেষজ্ঞ সেবা সংক্রান্ত',
  'technical': 'টেকনিক্যাল সমস্যা',
  'other': 'অন্যান্য'
};

export const TICKET_STATUS_LABELS_BN: Record<TicketStatus, string> = {
  'open': 'নতুন / Open',
  'in-progress': 'সমাধানাধীন',
  'resolved': 'সমাধানকৃত',
  'closed': 'বন্ধ / Closed'
};

export const TICKET_PRIORITY_LABELS_BN: Record<TicketPriority, string> = {
  'high': 'উচ্চ অগ্রাধিকার',
  'medium': 'মাঝারি',
  'normal': 'সাধারণ'
};

export const SEED_TICKETS: SupportTicket[] = [
  {
    id: 'tkt-101',
    userId: 'user-farmer-01',
    userName: 'মো. আব্দুল করিম',
    userRole: 'farmer',
    userPhone: '01700000001',
    userEmail: 'farmer.karim@example.com',
    subject: 'শিবগঞ্জ এলাকায় লগইন ওটিপি কোড আসতে বিলম্ব হচ্ছে',
    description: 'মোবাইল নম্বরে ভেরিফিকেশন ওটিপি পেতে প্রায় ৫ থেকে ১০ মিনিট সময় লেগে যাচ্ছে। নেটওয়ার্ক ফুল থাকা সত্ত্বেও এসএমএস দেরিতে পৌঁছায়।',
    category: 'account-issue',
    priority: 'high',
    status: 'open',
    createdAt: '2026-11-11T14:30:00Z',
    updatedAt: '2026-11-11T14:30:00Z',
    timeline: [
      {
        action: 'টিকেট দাখিল করা হয়েছে',
        actor: 'মো. আব্দুল করিম (কৃষক)',
        timestamp: '2026-11-11T14:30:00Z'
      }
    ]
  },
  {
    id: 'tkt-102',
    userId: 'user-farmer-02',
    userName: 'মোসাঃ রহিমা খাতুন',
    userRole: 'farmer',
    userPhone: '01711223344',
    subject: 'আলু ক্ষেতের পাতার ছবি আপলোড করতে গিয়ে এরর দেখাচ্ছে',
    description: '৫ মেগাবাইটের বেশি ছবি আপলোড করার সময় সিস্টেম হ্যাং করছে। মোবাইল ব্রাউজার থেকে ছবি কম্প্রেস হয়ে স্বয়ংক্রিয় আপলোড হওয়া দরকার।',
    category: 'technical',
    priority: 'medium',
    status: 'in-progress',
    createdAt: '2026-11-10T11:00:00Z',
    updatedAt: '2026-11-11T09:15:00Z',
    timeline: [
      {
        action: 'টিকেট তৈরি হয়েছে',
        actor: 'মোসাঃ রহিমা খাতুন',
        timestamp: '2026-11-10T11:00:00Z'
      },
      {
        action: 'কারিগরি দলের পর্যালোচনা শুরু',
        actor: 'আজাদ (সিস্টেম অ্যাডমিন)',
        timestamp: '2026-11-11T09:15:00Z',
        note: 'ইমেজ অপ্টিমাইজার কম্পোনেন্ট পরীক্ষা করা হচ্ছে।'
      }
    ]
  },
  {
    id: 'tkt-103',
    userId: 'user-expert-03',
    userName: 'কৃষিবিদ মোঃ নাজমুল হাসান',
    userRole: 'expert',
    userPhone: '01700000003',
    subject: 'বিশেষজ্ঞ প্যানেল প্রোফাইলে নতুন এমএস ডিগ্রি সংযোজন',
    description: 'বাংলাদেশ কৃষি বিশ্ববিদ্যালয় থেকে হর্টিকালচারে অর্জিত স্নাতকোত্তর ডিগ্রির সনদটি আমার প্রোফাইলে যুক্ত করার অনুরোধ জানাচ্ছি।',
    category: 'expert-related',
    priority: 'normal',
    status: 'in-progress',
    createdAt: '2026-11-09T16:20:00Z',
    updatedAt: '2026-11-10T14:00:00Z',
    timeline: [
      {
        action: 'অনুরোধ দাখিল',
        actor: 'কৃষিবিদ মোঃ নাজমুল হাসান',
        timestamp: '2026-11-09T16:20:00Z'
      }
    ]
  },
  {
    id: 'tkt-104',
    userId: 'user-farmer-04',
    userName: 'সুভাষ চন্দ্র বর্মন',
    userRole: 'farmer',
    userPhone: '01919887766',
    subject: 'পাসওয়ার্ড ভুলে গিয়েছি এবং অ্যাকাউন্ট রিকভারি সফল হয়েছে',
    description: 'পুরোনো পাসওয়ার্ড মনে ছিল না। হেল্পডেস্কে ফোন দিয়ে নতুন পাসওয়ার্ড রিসেট লিংক চেয়েছিলাম।',
    category: 'login-issue',
    priority: 'high',
    status: 'resolved',
    createdAt: '2026-11-08T10:00:00Z',
    updatedAt: '2026-11-08T11:30:00Z',
    resolvedAt: '2026-11-08T11:30:00Z',
    resolutionNote: 'নিবন্ধিত ফোন নম্বরে ওটিপি পাঠিয়ে পাসওয়ার্ড সফলভাবে রিসেট করে দেওয়া হয়েছে এবং কৃষক সফলভাবে লগইন করেছেন।',
    timeline: [
      {
        action: 'টিকেট উন্মুক্ত',
        actor: 'সুভাষ চন্দ্র বর্মন',
        timestamp: '2026-11-08T10:00:00Z'
      },
      {
        action: 'সমস্যার সমাধান সম্পন্ন',
        actor: 'আজাদ (সিস্টেম অ্যাডমিন)',
        timestamp: '2026-11-08T11:30:00Z',
        note: 'পাসওয়ার্ড সফলভাবে রিসেট সম্পন্ন।'
      }
    ]
  },
  {
    id: 'tkt-105',
    userId: 'user-farmer-03',
    userName: 'আবুল কালাম আজাদ',
    userRole: 'farmer',
    userPhone: '01812345678',
    subject: 'হাইব্রিড টমেটোতে বোরণ সারের সঠিক মাত্রা নিশ্চিতকরণ',
    description: 'প্রতি শতকে কতটুকু বোরণ সার কোন সময়ে প্রয়োগ করতে হবে সে বিষয়ে বিস্তারিত ক্যালকুলেশন চার্ট প্রয়োজন।',
    category: 'agri-advisory',
    priority: 'normal',
    status: 'open',
    createdAt: '2026-11-11T16:00:00Z',
    updatedAt: '2026-11-11T16:00:00Z',
    timeline: [
      {
        action: 'টিকেট তৈরি হয়েছে',
        actor: 'আবুল কালাম আজাদ (কৃষক)',
        timestamp: '2026-11-11T16:00:00Z'
      }
    ]
  },
  {
    id: 'tkt-106',
    userId: 'user-farmer-05',
    userName: 'মো. শফিকুল ইসলাম',
    userRole: 'farmer',
    userPhone: '01615544332',
    subject: 'সরিষার জাবপোকা দমন সংক্রান্ত প্রেসক্রিপশন সফলভাবে কার্যকর হয়েছে',
    description: 'বিশেষজ্ঞের পরামর্শ অনুযায়ী নিম তেলের স্প্রে প্রয়োগে সরিষার জাবপোকা সম্পূর্ণ নিয়ন্ত্রণে এসেছে। ধন্যবাদ।',
    category: 'expert-related',
    priority: 'normal',
    status: 'closed',
    createdAt: '2026-11-07T09:00:00Z',
    updatedAt: '2026-11-08T15:00:00Z',
    resolvedAt: '2026-11-08T15:00:00Z',
    resolutionNote: 'কৃষক সন্তুষ্টি প্রকাশ করায় কেসটি সফলভাবে ক্লোজ করা হয়েছে।',
    timeline: [
      {
        action: 'টিকেট ক্লোজড',
        actor: 'আজাদ (সিস্টেম অ্যাডমিন)',
        timestamp: '2026-11-08T15:00:00Z'
      }
    ]
  }
];

export const SEED_FEEDBACK: UserFeedback[] = [
  {
    id: 'fb-101',
    userId: 'user-farmer-01',
    userName: 'মো. আব্দুল করিম',
    userRole: 'farmer',
    userLocation: 'শিবগঞ্জ, বগুড়া',
    rating: 5,
    message: 'আমার বোরো ধানের চারা রোপণের পর গোড়া পচা সমস্যা হয়েছিল। এগ্রোহেল্পারের মাধ্যমে ছবি পাঠিয়ে ৩ ঘণ্টার মধ্যে সঠিক ছত্রাকনাশকের মাত্রা জানতে পেরেছি। ধান এখন সুস্থ।',
    createdAt: '2026-11-11T10:15:00Z',
    needsAttention: false
  },
  {
    id: 'fb-102',
    userId: 'user-expert-02',
    userName: 'ড. তানভীর আহমেদ',
    userRole: 'expert',
    userLocation: 'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট',
    rating: 5,
    message: 'বিশেষজ্ঞ হিসেবে কৃষকদের সমস্যা পর্যবেক্ষণ ও প্রেসক্রিপশন দেওয়ার ড্যাশবোর্ডটি অত্যন্ত গোছানো ও আধুনিক। মাঠের তথ্য দ্রুত হাতে আসে।',
    createdAt: '2026-11-10T14:40:00Z',
    needsAttention: false
  },
  {
    id: 'fb-103',
    userId: 'user-farmer-02',
    userName: 'মোসাঃ রহিমা খাতুন',
    userRole: 'farmer',
    userLocation: 'বীরগঞ্জ, দিনাজপুর',
    rating: 4,
    message: 'অ্যাপটি আমাদের মতো নারী কৃষকদের জন্য অনেক সহায়ক। তবে ভয়েস মেসেজ দিয়ে সমস্যা বর্ণনা করার সুবিধা থাকলে বয়স্ক কৃষকদের অনেক সুবিধা হতো।',
    createdAt: '2026-11-09T11:20:00Z',
    needsAttention: false
  },
  {
    id: 'fb-104',
    userId: 'user-farmer-03',
    userName: 'আবুল কালাম আজাদ',
    userRole: 'farmer',
    userLocation: 'চান্দিনা, কুমিল্লা',
    rating: 3,
    message: 'টমেটোর ফুল ঝরা নিয়ে প্রশ্ন করার পর উত্তর পেতে কিছুটা দেরি হয়েছে। পিক সিজনে বিশেষজ্ঞদের সক্রিয়তা আরও বৃদ্ধি করা প্রয়োজন।',
    createdAt: '2026-11-08T16:00:00Z',
    needsAttention: true
  },
  {
    id: 'fb-105',
    userId: 'user-expert-03',
    userName: 'কৃষিবিদ মোঃ নাজমুল হাসান',
    userRole: 'expert',
    userLocation: 'কৃষি সম্প্রসারণ অধিদপ্তর',
    rating: 5,
    message: 'আবহাওয়া ও স্প্রে অ্যালার্ট ফিচারটি দারুণ। কুয়াশা ও বৃষ্টির আগে কৃষকদের সতর্ক করায় ফসলের বিরাট ক্ষয়ক্ষতি রোধ করা সম্ভব হচ্ছে।',
    createdAt: '2026-11-07T12:30:00Z',
    needsAttention: false
  },
  {
    id: 'fb-106',
    userId: 'user-farmer-04',
    userName: 'সুভাষ চন্দ্র বর্মন',
    userRole: 'farmer',
    userLocation: 'ঝিকরগাছা, যশোর',
    rating: 4,
    message: 'গমের জমিতে জলাবদ্ধতার সমাধান পেয়েছি। পরবর্তীতে স্থানীয় সরকার অনুমোদিত সার বিক্রেতাদের ফোন নম্বর ও মূল্য তালিকা দিলে আরও ভালো হয়।',
    createdAt: '2026-11-06T09:45:00Z',
    needsAttention: false
  }
];

export function getSupportTickets(): SupportTicket[] {
  try {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    const raw = localStorage.getItem(STORAGE_KEY_TICKETS);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw) as SupportTicket[];
  } catch (err) {
    console.error('Failed to load support tickets:', err);
    return [];
  }
}

export function saveSupportTickets(tickets: SupportTicket[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(tickets));
    }
  } catch (err) {
    console.error('Failed to save support tickets:', err);
  }
}

export function getTicketById(id: string): SupportTicket | undefined {
  const tickets = getSupportTickets();
  return tickets.find(t => t.id === id);
}

export function updateTicketStatus(
  id: string,
  newStatus: TicketStatus,
  resolutionNote?: string
): SupportTicket {
  const tickets = getSupportTickets();
  const index = tickets.findIndex(t => t.id === id);
  if (index === -1) throw new Error('টিকেট পাওয়া যায়নি।');

  const ticket = tickets[index];
  const now = new Date().toISOString();
  ticket.status = newStatus;
  ticket.updatedAt = now;

  if (newStatus === 'resolved') {
    ticket.resolvedAt = now;
    if (resolutionNote) ticket.resolutionNote = resolutionNote.trim();
  }

  ticket.timeline.push({
    action: `স্ট্যাটাস পরিবর্তন: ${TICKET_STATUS_LABELS_BN[newStatus]}`,
    actor: 'আজাদ (সিস্টেম অ্যাডমিন)',
    timestamp: now,
    note: resolutionNote
  });

  tickets[index] = ticket;
  saveSupportTickets(tickets);

  logAdminActivity({
    title: `সাপোর্ট টিকেট স্ট্যাটাস পরিবর্তন: ${TICKET_STATUS_LABELS_BN[newStatus]}`,
    description: `টিকেট #${ticket.id} ("${ticket.subject}")-এর স্ট্যাটাস পরিবর্তন করে "${TICKET_STATUS_LABELS_BN[newStatus]}" করা হয়েছে।`,
    category: 'support',
    level: newStatus === 'resolved' ? 'success' : 'info',
    targetName: ticket.userName,
    targetId: ticket.id
  });

  return ticket;
}

export function updateTicketPriority(id: string, newPriority: TicketPriority): SupportTicket {
  const tickets = getSupportTickets();
  const index = tickets.findIndex(t => t.id === id);
  if (index === -1) throw new Error('টিকেট পাওয়া যায়নি।');

  const ticket = tickets[index];
  const now = new Date().toISOString();
  ticket.priority = newPriority;
  ticket.updatedAt = now;

  ticket.timeline.push({
    action: `অগ্রাধিকার পরিবর্তন: ${TICKET_PRIORITY_LABELS_BN[newPriority]}`,
    actor: 'আজাদ (সিস্টেম অ্যাডমিন)',
    timestamp: now
  });

  tickets[index] = ticket;
  saveSupportTickets(tickets);

  logAdminActivity({
    title: `টিকেট অগ্রাধিকার পরিবর্তন: ${TICKET_PRIORITY_LABELS_BN[newPriority]}`,
    description: `টিকেট #${ticket.id}-এর অগ্রাধিকার "${TICKET_PRIORITY_LABELS_BN[newPriority]}" নির্ধারণ করা হয়েছে।`,
    category: 'support',
    level: newPriority === 'high' ? 'warning' : 'info',
    targetName: ticket.userName,
    targetId: ticket.id
  });

  return ticket;
}

export function addTicketResolutionNote(id: string, note: string): SupportTicket {
  const tickets = getSupportTickets();
  const index = tickets.findIndex(t => t.id === id);
  if (index === -1) throw new Error('টিকেট পাওয়া যায়নি।');

  const ticket = tickets[index];
  const now = new Date().toISOString();
  ticket.resolutionNote = note.trim();
  ticket.updatedAt = now;

  ticket.timeline.push({
    action: 'অভ্যন্তরীণ সমাধান নোট যুক্ত করা হয়েছে',
    actor: 'আজাদ (সিস্টেম অ্যাডমিন)',
    timestamp: now,
    note: note.trim()
  });

  tickets[index] = ticket;
  saveSupportTickets(tickets);

  logAdminActivity({
    title: 'টিকেট সমাধান নোট সংযোজন',
    description: `টিকেট #${ticket.id}-এ অ্যাডমিন কর্তৃক অভ্যন্তরীণ পর্যবেক্ষণ নোট যুক্ত করা হয়েছে।`,
    category: 'support',
    level: 'info',
    targetName: ticket.userName,
    targetId: ticket.id
  });

  return ticket;
}

// --- Feedback Operations ---

export function getFeedbacks(): UserFeedback[] {
  try {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    const raw = localStorage.getItem(STORAGE_KEY_FEEDBACK);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw) as UserFeedback[];
  } catch (err) {
    console.error('Failed to load feedback:', err);
    return [];
  }
}

export function saveFeedbacks(feedbacks: UserFeedback[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_FEEDBACK, JSON.stringify(feedbacks));
    }
  } catch (err) {
    console.error('Failed to save feedback:', err);
  }
}

export function toggleFeedbackAttention(id: string): UserFeedback {
  const feedbacks = getFeedbacks();
  const index = feedbacks.findIndex(f => f.id === id);
  if (index === -1) throw new Error('মতামত পাওয়া যায়নি।');

  const fb = feedbacks[index];
  fb.needsAttention = !fb.needsAttention;
  feedbacks[index] = fb;
  saveFeedbacks(feedbacks);

  logAdminActivity({
    title: fb.needsAttention ? 'মতামত "বিশেষ নজর প্রয়োজন" হিসেবে চিহ্নিত' : 'মতামতের নজরদারি সমাপ্ত',
    description: `"${fb.userName}"-এর প্রতিক্রিয়ায় অ্যাডমিন দৃষ্টি আকর্ষণ ফ্ল্যাগ ${fb.needsAttention ? 'যোগ' : 'অপসারণ'} করা হয়েছে।`,
    category: 'support',
    level: fb.needsAttention ? 'warning' : 'info',
    targetName: fb.userName,
    targetId: fb.id
  });

  return fb;
}

/**
 * Live API integration helpers
 */
export async function fetchSupportTicketsFromApi(filter?: any): Promise<SupportTicket[]> {
  try {
    const list = await supportApi.getTickets(filter);
    if (Array.isArray(list) && list.length > 0) {
      saveSupportTickets(list);
      return list;
    }
  } catch (err) {
    console.warn('Backend support tickets fetch notice:', err);
  }
  return getSupportTickets();
}

export async function fetchFeedbacksFromApi(filter?: any): Promise<UserFeedback[]> {
  try {
    const list = await supportApi.getFeedbacks(filter);
    if (Array.isArray(list) && list.length > 0) {
      saveFeedbacks(list);
      return list;
    }
  } catch (err) {
    console.warn('Backend feedbacks fetch notice:', err);
  }
  return getFeedbacks();
}

