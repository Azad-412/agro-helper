export type TicketStatus = 'open' | 'in-progress' | 'resolved' | 'closed';
export type TicketPriority = 'high' | 'medium' | 'normal';
export type TicketCategory = 
  | 'account-issue'     // অ্যাকাউন্ট সমস্যা
  | 'login-issue'       // লগইন সমস্যা
  | 'agri-advisory'     // কৃষি পরামর্শ
  | 'expert-related'    // বিশেষজ্ঞ সংক্রান্ত
  | 'technical'         // টেকনিক্যাল সমস্যা
  | 'other';            // অন্যান্য

export interface TicketTimelineEntry {
  action: string;
  actor: string;
  timestamp: string;
  note?: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userRole: 'farmer' | 'expert' | 'visitor';
  userPhone?: string;
  userEmail?: string;
  subject: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  resolutionNote?: string;
  resolvedAt?: string;
  timeline: TicketTimelineEntry[];
}

export interface UserFeedback {
  id: string;
  userId: string;
  userName: string;
  userRole: 'farmer' | 'expert' | 'visitor';
  userLocation?: string;
  rating: number; // 1 to 5
  message: string;
  createdAt: string;
  needsAttention: boolean;
}

