/**
 * AgroHelper Centralized REST API Service Registry (Phase 11)
 * 
 * Provides typed frontend accessors to all 18 backend REST modules
 * with graceful fallback to localStorage when offline.
 */

import { apiClient, setAuthToken, removeAuthToken } from './apiClient';

// ============================================================================
// 1. Authentication API
// ============================================================================
export const authApi = {
  async login(identifier: string, passwordPlain: string, role?: string) {
    const res = await apiClient.post<{ user: any; token: string }>('/auth/login', {
      identifier,
      phone: identifier,
      username: identifier,
      email: identifier,
      password: passwordPlain,
      role,
      expectedRole: role
    });
    if (res.data?.token) {
      setAuthToken(res.data.token);
    }
    return res.data;
  },

  async adminLogin(usernameOrPhone: string, passwordPlain: string) {
    const res = await apiClient.post<{ user: any; token: string }>('/auth/admin/login', {
      identifier: usernameOrPhone,
      username: usernameOrPhone,
      password: passwordPlain
    });
    if (res.data?.token) {
      setAuthToken(res.data.token);
    }
    return res.data;
  },

  async registerFarmer(dto: any) {
    const res = await apiClient.post<{ user: any; token: string }>('/auth/register/farmer', dto);
    if (res.data?.token) {
      setAuthToken(res.data.token);
    }
    return res.data;
  },

  async registerExpert(dto: any) {
    const res = await apiClient.post<{ user: any; token: string }>('/auth/register/expert', dto);
    if (res.data?.token) {
      setAuthToken(res.data.token);
    }
    return res.data;
  },

  async getMe() {
    const res = await apiClient.get<any>('/auth/me');
    return res.data;
  },

  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      removeAuthToken();
    }
  }
};

// ============================================================================
// 2. Users & Expert Verification API
// ============================================================================
export const usersApi = {
  async getFarmers(params?: { status?: string; search?: string }) {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    const res = await apiClient.get<any[]>(`/users/farmers?${query.toString()}`);
    return res.data;
  },

  async getExperts(params?: { status?: string; search?: string }) {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    const res = await apiClient.get<any[]>(`/users/experts?${query.toString()}`);
    return res.data;
  },

  async getPublicExperts() {
    const res = await apiClient.get<any[]>('/users/public/experts');
    return res.data;
  },

  async getAllUsers(params?: { role?: string; status?: string; search?: string }) {
    const query = new URLSearchParams();
    if (params?.role) query.set('role', params.role);
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    const res = await apiClient.get<any[]>(`/users?${query.toString()}`);
    return res.data;
  },

  async getUserById(id: string) {
    const res = await apiClient.get<any>(`/users/${id}`);
    return res.data;
  },

  async getUserDetails(id: string) {
    const res = await apiClient.get<any>(`/admin/users/${id}/details`);
    return res.data;
  },

  async resetUserPassword(id: string, payload: { newPassword?: string; generateRandom?: boolean }) {
    const res = await apiClient.post<any>(`/admin/users/${id}/reset-password`, payload);
    return res.data;
  },

  async removeUser(id: string) {
    const res = await apiClient.delete<any>(`/admin/users/${id}`);
    return res.data;
  },

  async permanentlyDeleteUser(id: string) {
    const res = await apiClient.delete<any>(`/admin/users/${id}/permanent`);
    return res.data;
  },

  async permanentlyDeleteFarmer(id: string) {
    const res = await apiClient.delete<{ success: boolean; message: string; deletedFarmerId: string }>(`/users/farmers/${id}`);
    return res.data;
  },

  async setExpertVerification(id: string, status: 'verified' | 'pending' | 'rejected', rejectionReason?: string) {
    const res = await apiClient.patch<any>(`/users/${id}/verify`, { status, rejectionReason });
    return res.data;
  },

  async setUserAccountStatus(id: string, status: 'active' | 'inactive' | 'suspended') {
    const res = await apiClient.patch<any>(`/users/${id}/status`, { status });
    return res.data;
  },

  async updateProfile(details: any) {
    const res = await apiClient.put<any>('/users/profile', details);
    return res.data;
  },

  async updateExpertProfile(id: string, details: any) {
    const res = await apiClient.put<any>(`/users/${id}/profile`, details);
    return res.data;
  },

  async changePassword(data: { currentPassword: string; newPassword: string }) {
    const res = await apiClient.post<any>('/users/change-password', data);
    return res.data;
  }
};

// ============================================================================
// 3. Agricultural Problems & Prescriptions API
// ============================================================================
export const problemsApi = {
  async getProblems(filter?: { status?: string; priority?: string; category?: string; farmerId?: string; expertId?: string; search?: string }) {
    const query = new URLSearchParams();
    if (filter?.status) query.set('status', filter.status);
    if (filter?.priority) query.set('priority', filter.priority);
    if (filter?.category) query.set('category', filter.category);
    if (filter?.farmerId) query.set('farmerId', filter.farmerId);
    if (filter?.expertId) query.set('expertId', filter.expertId);
    if (filter?.search) query.set('search', filter.search);
    const res = await apiClient.get<any[]>(`/problems?${query.toString()}`);
    return res.data;
  },

  async getProblemById(id: string) {
    const res = await apiClient.get<any>(`/problems/${id}`);
    return res.data;
  },

  async createProblem(dto: any) {
    const res = await apiClient.post<any>('/problems', dto);
    return res.data;
  },

  async uploadProblemImage(file: File) {
    const formData = new FormData();
    formData.append('image', file);
    const res = await apiClient.postFormData<any>('/problems/upload-image', formData);
    return res.data;
  },

  async assignExpert(problemId: string, expertId: string, expertName?: string, note?: string) {
    const res = await apiClient.patch<any>(`/problems/${problemId}/assign`, { expertId, expertName, note });
    return res.data;
  },

  async updateStatus(problemId: string, status: string, solutionNote?: string) {
    const res = await apiClient.patch<any>(`/problems/${problemId}/status`, { status, solutionNote });
    return res.data;
  },

  async updatePriority(problemId: string, priority: string) {
    const res = await apiClient.patch<any>(`/problems/${problemId}/priority`, { priority });
    return res.data;
  },

  async resolveWithPrescription(problemId: string, prescriptionData: any) {
    const res = await apiClient.post<any>(`/problems/${problemId}/resolve`, prescriptionData);
    return res.data;
  },

  async getMyPrescriptions(filter?: { search?: string; cropName?: string }) {
    const query = new URLSearchParams();
    if (filter?.search) query.set('search', filter.search);
    if (filter?.cropName) query.set('cropName', filter.cropName);
    const res = await apiClient.get<any[]>(`/problems/prescriptions/my?${query.toString()}`);
    return res.data;
  },

  async getExpertPrescriptions(filter?: { search?: string; cropName?: string }) {
    const query = new URLSearchParams();
    if (filter?.search) query.set('search', filter.search);
    if (filter?.cropName) query.set('cropName', filter.cropName);
    const res = await apiClient.get<any[]>(`/problems/prescriptions/expert?${query.toString()}`);
    return res.data;
  },

  async acceptProblem(problemId: string) {
    const res = await apiClient.post<any>(`/problems/${problemId}/accept`, {});
    return res.data;
  },

  async submitFeedback(problemId: string, payload: { feedback: string; additionalInfoNeeded?: boolean }) {
    const res = await apiClient.post<any>(`/problems/${problemId}/feedback`, payload);
    return res.data;
  }
};

// ============================================================================
// 3.1. Crop Care Planning & Agricultural Activity Calendar API
// ============================================================================
export const cropCareApi = {
  async getActivities(filter?: {
    cropName?: string;
    activityType?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
  }) {
    const query = new URLSearchParams();
    if (filter?.cropName) query.set('cropName', filter.cropName);
    if (filter?.activityType) query.set('activityType', filter.activityType);
    if (filter?.status) query.set('status', filter.status);
    if (filter?.dateFrom) query.set('dateFrom', filter.dateFrom);
    if (filter?.dateTo) query.set('dateTo', filter.dateTo);
    if (filter?.search) query.set('search', filter.search);
    const res = await apiClient.get<any[]>(`/crop-care?${query.toString()}`);
    return res.data;
  },

  async getStats(cropName?: string) {
    const query = cropName ? `?cropName=${encodeURIComponent(cropName)}` : '';
    const res = await apiClient.get<{
      total: number;
      todayCount: number;
      completedCount: number;
      pendingCount: number;
      overdueCount: number;
      inProgressCount: number;
    }>(`/crop-care/stats${query}`);
    return res.data;
  },

  async getActivityById(id: string) {
    const res = await apiClient.get<any>(`/crop-care/${id}`);
    return res.data;
  },

  async createActivity(dto: any) {
    const res = await apiClient.post<any>('/crop-care', dto);
    return res.data;
  },

  async updateActivity(id: string, dto: any) {
    const res = await apiClient.put<any>(`/crop-care/${id}`, dto);
    return res.data;
  },

  async updateStatus(id: string, status: string, completionNotes?: string) {
    const res = await apiClient.patch<any>(`/crop-care/${id}/status`, { status, completionNotes });
    return res.data;
  },

  async deleteActivity(id: string) {
    const res = await apiClient.delete<any>(`/crop-care/${id}`);
    return res.data;
  }
};

// ============================================================================
// 4. Crop Catalog API
// ============================================================================
export const cropsApi = {
  async getCrops(filter?: { category?: string; season?: string; search?: string }) {
    const query = new URLSearchParams();
    if (filter?.category) query.set('category', filter.category);
    if (filter?.season) query.set('season', filter.season);
    if (filter?.search) query.set('search', filter.search);
    const res = await apiClient.get<any[]>(`/crops?${query.toString()}`);
    return res.data;
  },

  async getCategories() {
    const res = await apiClient.get<any[]>('/crops/categories');
    return res.data;
  },

  async getCropById(id: string) {
    const res = await apiClient.get<any>(`/crops/${id}`);
    return res.data;
  },

  async createCrop(data: any) {
    const res = await apiClient.post<any>('/crops', data);
    return res.data;
  },

  async updateCrop(id: string, data: any) {
    const res = await apiClient.put<any>(`/crops/${id}`, data);
    return res.data;
  }
};

// ============================================================================
// 5. Content & Advisory API
// ============================================================================
export const contentApi = {
  async getContents(filter?: { category?: string; status?: string; search?: string }) {
    const query = new URLSearchParams();
    if (filter?.category) query.set('category', filter.category);
    if (filter?.status) query.set('status', filter.status);
    if (filter?.search) query.set('search', filter.search);
    const res = await apiClient.get<any[]>(`/content?${query.toString()}`);
    return res.data;
  },

  async getContentById(id: string) {
    const res = await apiClient.get<any>(`/content/${id}`);
    return res.data;
  },

  async createContent(data: any) {
    const res = await apiClient.post<any>('/content', data);
    return res.data;
  },

  async updateContent(id: string, data: any) {
    const res = await apiClient.put<any>(`/content/${id}`, data);
    return res.data;
  },

  async deleteContent(id: string) {
    const res = await apiClient.delete<any>(`/content/${id}`);
    return res.data;
  },

  async getMyBookmarks() {
    const res = await apiClient.get<any[]>('/content/bookmarks/my');
    return res.data;
  },

  async toggleBookmark(id: string) {
    const res = await apiClient.post<any>(`/content/${id}/bookmark`);
    return res.data;
  },

  async removeBookmark(id: string) {
    const res = await apiClient.delete<any>(`/content/${id}/bookmark`);
    return res.data;
  }
};

// ============================================================================
// 6. Notifications & Broadcasts API
// ============================================================================
export const notificationsApi = {
  async getNotifications(filter?: { type?: string; recipientType?: string; search?: string }) {
    const query = new URLSearchParams();
    if (filter?.type) query.set('type', filter.type);
    if (filter?.recipientType) query.set('recipientType', filter.recipientType);
    if (filter?.search) query.set('search', filter.search);
    const res = await apiClient.get<any[]>(`/notifications?${query.toString()}`);
    return res.data;
  },

  async sendBroadcast(data: { title: string; message: string; recipientType: string; type: string; scheduledFor?: string }) {
    const res = await apiClient.post<any>('/notifications/broadcast', data);
    return res.data;
  },

  async markAsRead(id: string) {
    const res = await apiClient.patch<any>(`/notifications/${id}/read`);
    return res.data;
  },

  async markAsUnread(id: string) {
    const res = await apiClient.patch<any>(`/notifications/${id}/unread`);
    return res.data;
  },

  async markAllAsRead() {
    const res = await apiClient.patch<any>('/notifications/read-all');
    return res.data;
  },

  async deleteNotification(id: string) {
    const res = await apiClient.delete<any>(`/notifications/${id}`);
    return res.data;
  }
};

// ============================================================================
// 7. FAQs API
// ============================================================================
export const faqsApi = {
  async getFaqs(filter?: { categoryId?: string; targetRole?: string; search?: string }) {
    const query = new URLSearchParams();
    if (filter?.categoryId) query.set('categoryId', filter.categoryId);
    if (filter?.targetRole) query.set('targetRole', filter.targetRole);
    if (filter?.search) query.set('search', filter.search);
    const res = await apiClient.get<any[]>(`/faqs?${query.toString()}`);
    return res.data;
  },

  async getCategories() {
    const res = await apiClient.get<any[]>('/faqs/categories');
    return res.data;
  },

  async addFaq(data: any) {
    const res = await apiClient.post<any>('/faqs', data);
    return res.data;
  },

  async deleteFaq(id: string) {
    const res = await apiClient.delete<any>(`/faqs/${id}`);
    return res.data;
  }
};

// ============================================================================
// 8. Support Tickets & User Feedback API
// ============================================================================
export const supportApi = {
  async getTickets(filter?: { status?: string; priority?: string; category?: string; search?: string }) {
    const query = new URLSearchParams();
    if (filter?.status) query.set('status', filter.status);
    if (filter?.priority) query.set('priority', filter.priority);
    if (filter?.category) query.set('category', filter.category);
    if (filter?.search) query.set('search', filter.search);
    const res = await apiClient.get<any[]>(`/support/tickets?${query.toString()}`);
    return res.data;
  },

  async getTicketById(id: string) {
    const res = await apiClient.get<any>(`/support/tickets/${id}`);
    return res.data;
  },

  async createTicket(data: { subject: string; description: string; category: string; priority?: string }) {
    const res = await apiClient.post<any>('/support/tickets', data);
    return res.data;
  },

  async updateTicketStatus(id: string, status: string, resolutionNote?: string) {
    const res = await apiClient.patch<any>(`/support/tickets/${id}/status`, { status, resolutionNote });
    return res.data;
  },

  async updateTicketPriority(id: string, priority: string) {
    const res = await apiClient.patch<any>(`/support/tickets/${id}/priority`, { priority });
    return res.data;
  },

  async addResolutionNote(id: string, note: string) {
    const res = await apiClient.post<any>(`/support/tickets/${id}/notes`, { note });
    return res.data;
  },

  async getFeedbacks(filter?: { rating?: number; attentionOnly?: boolean; search?: string }) {
    const query = new URLSearchParams();
    if (filter?.rating) query.set('rating', String(filter.rating));
    if (filter?.attentionOnly) query.set('attentionOnly', 'true');
    if (filter?.search) query.set('search', filter.search);
    const res = await apiClient.get<any[]>(`/support/feedback?${query.toString()}`);
    return res.data;
  },

  async toggleFeedbackAttention(id: string) {
    const res = await apiClient.patch<any>(`/support/feedback/${id}/attention`);
    return res.data;
  }
};

// ============================================================================
// 9. Reports & Analytics API
// ============================================================================
export const reportsApi = {
  async getOverview() {
    const res = await apiClient.get<any>('/reports/overview');
    return res.data;
  },

  async getProblemAnalytics() {
    const res = await apiClient.get<any>('/reports/problems');
    return res.data;
  },

  async getExpertAnalytics() {
    const res = await apiClient.get<any>('/reports/experts');
    return res.data;
  },

  async getUserGrowth(range: string = '30d') {
    const res = await apiClient.get<any>(`/reports/growth?range=${encodeURIComponent(range)}`);
    return res.data;
  },

  async getProblemTrends(range: string = '30d') {
    const res = await apiClient.get<any>(`/reports/problem-trends?range=${encodeURIComponent(range)}`);
    return res.data;
  },

  async getMonthlyResolution() {
    const res = await apiClient.get<any>('/reports/monthly-resolution');
    return res.data;
  },

  async getRegionalAnalytics() {
    const res = await apiClient.get<any>('/reports/regional');
    return res.data;
  },

  async getSupportAnalytics() {
    const res = await apiClient.get<any>('/reports/support');
    return res.data;
  }
};

// ============================================================================
// 10. System Settings & Backup Export API
// ============================================================================
export const settingsApi = {
  async getSettings() {
    const res = await apiClient.get<any>('/settings');
    return res.data;
  },

  async updateGeneralSettings(data: any) {
    const res = await apiClient.patch<any>('/settings/general', data);
    return res.data;
  },

  async updateSecuritySettings(data: any) {
    const res = await apiClient.patch<any>('/settings/security', data);
    return res.data;
  },

  async updateNotificationSettings(data: any) {
    const res = await apiClient.patch<any>('/settings/notifications', data);
    return res.data;
  },

  async updateAppearanceSettings(data: any) {
    const res = await apiClient.patch<any>('/settings/appearance', data);
    return res.data;
  },

  async getDatabaseSummary() {
    const res = await apiClient.get<any>('/settings/data/summary');
    return res.data;
  },

  async exportDatabaseBackup() {
    const res = await apiClient.get<any>('/settings/data/export');
    return res.data;
  },

  async clearDemoData() {
    const res = await apiClient.post<any>('/settings/data/reset-demo');
    return res.data;
  }
};

// ============================================================================
// 10.1 Global Branding & Logo Management API
// ============================================================================
export interface BrandingResponse {
  appName: string;
  tagline: string;
  logoUrl: string | null;
  logoIconUrl: string | null;
  isCustomLogo: boolean;
  supportEmail?: string | null;
  supportPhone?: string | null;
  updatedAt: string;
}

export const brandingApi = {
  async getPublicBranding(): Promise<BrandingResponse> {
    const res = await apiClient.get<BrandingResponse>('/branding');
    return res.data;
  },

  async getAdminBranding(): Promise<BrandingResponse> {
    const res = await apiClient.get<BrandingResponse>('/settings/branding');
    return res.data;
  },

  async uploadLogo(file: File): Promise<BrandingResponse> {
    const formData = new FormData();
    formData.append('logo', file);
    const res = await apiClient.postFormData<BrandingResponse>('/settings/branding/logo', formData);
    return res.data;
  },

  async resetLogo(): Promise<BrandingResponse> {
    const res = await apiClient.delete<BrandingResponse>('/settings/branding/logo');
    return res.data;
  }
};

// ============================================================================
// 11. Audit Logs & System Health API
// ============================================================================
export const auditApi = {
  async getLogs(filter?: { category?: string; search?: string; limit?: number }) {
    const query = new URLSearchParams();
    if (filter?.category) query.set('category', filter.category);
    if (filter?.search) query.set('search', filter.search);
    if (filter?.limit) query.set('limit', String(filter.limit));
    const res = await apiClient.get<any[]>(`/audit/logs?${query.toString()}`);
    return res.data;
  },

  async getHealth() {
    const res = await apiClient.get<any>('/audit/health');
    return res.data;
  }
};

// ============================================================================
// 12. Global Search API
// ============================================================================
export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'users' | 'farmers' | 'experts' | 'problems' | 'crops' | 'content' | 'faqs' | 'support';
  to: string;
  badge?: string;
}

export interface GroupedSearchResults {
  farmers: SearchResultItem[];
  experts: SearchResultItem[];
  users: SearchResultItem[];
  problems: SearchResultItem[];
  crops: SearchResultItem[];
  content: SearchResultItem[];
  faqs: SearchResultItem[];
  support: SearchResultItem[];
}

export const searchApi = {
  async globalSearch(q: string): Promise<GroupedSearchResults> {
    try {
      const res = await apiClient.get<GroupedSearchResults>(`/search?q=${encodeURIComponent(q)}`);
      if (res.data) {
        return res.data;
      }
    } catch (err) {
      console.warn('API global search failed, falling back to client-side storage query', err);
    }

    // Graceful offline fallback to client storages
    const term = q.toLowerCase();
    const farmers: SearchResultItem[] = [];
    const experts: SearchResultItem[] = [];
    const users: SearchResultItem[] = [];
    const problems: SearchResultItem[] = [];
    const crops: SearchResultItem[] = [];
    const content: SearchResultItem[] = [];
    const faqs: SearchResultItem[] = [];
    const support: SearchResultItem[] = [];

    try {
      const { getUsers } = await import('../authStorage');
      const allUsers = getUsers();
      for (const u of allUsers) {
        const match = (u.name || '').toLowerCase().includes(term) || (u.phone || '').includes(term);
        if (!match) continue;
        if (u.role === 'farmer') {
          farmers.push({ id: u.id, title: u.name, subtitle: `${u.phone} • ${u.district || ''}`, category: 'farmers', to: '/admin/farmers', badge: 'কৃষক' });
        } else if (u.role === 'expert') {
          experts.push({ id: u.id, title: u.name, subtitle: `${u.qualifications || ''} • ${u.specialization || ''}`, category: 'experts', to: '/admin/experts', badge: u.status === 'verified' ? 'যাচাইকৃত' : 'অপেক্ষমাণ' });
        } else {
          users.push({ id: u.id, title: u.name, subtitle: `${u.role} • ${u.phone}`, category: 'users', to: '/admin/users', badge: u.role });
        }
      }
    } catch {}

    try {
      const { getProblems } = await import('../problemStorage');
      const allProbs = getProblems();
      for (const p of allProbs) {
        if ((p.title || '').toLowerCase().includes(term) || (p.cropName || '').toLowerCase().includes(term)) {
          problems.push({ id: p.id, title: p.title, subtitle: `${p.cropName} • ${p.farmerName || ''}`, category: 'problems', to: '/admin/problems', badge: p.status === 'resolved' ? 'সমাধানকৃত' : 'চলমান' });
        }
      }
    } catch {}

    try {
      const { getCrops } = await import('../cropStorage');
      const allCrops = getCrops();
      for (const c of allCrops) {
        if ((c.nameBn || '').toLowerCase().includes(term) || (c.nameEn || '').toLowerCase().includes(term)) {
          crops.push({ id: c.id, title: `${c.nameBn} (${c.nameEn})`, subtitle: `${c.categoryBn || ''} • ${c.seasonBn || ''}`, category: 'crops', to: '/admin/crops', badge: c.seasonBn || 'ফসল' });
        }
      }
    } catch {}

    try {
      const { getContents } = await import('../contentStorage');
      const allContents = getContents();
      for (const ct of allContents) {
        if ((ct.title || '').toLowerCase().includes(term)) {
          content.push({ id: ct.id, title: ct.title, subtitle: `${ct.category}`, category: 'content', to: '/admin/content', badge: ct.status });
        }
      }
    } catch {}

    try {
      const { getFaqs } = await import('../faqStorage');
      const allFaqs = getFaqs();
      for (const f of allFaqs) {
        if ((f.question || '').toLowerCase().includes(term)) {
          faqs.push({ id: f.id, title: f.question, subtitle: f.categoryName || 'FAQ', category: 'faqs', to: '/admin/faqs', badge: f.categoryName || 'FAQ' });
        }
      }
    } catch {}

    try {
      const { getSupportTickets } = await import('../supportStorage');
      const allTickets = getSupportTickets();
      for (const t of allTickets) {
        if ((t.subject || '').toLowerCase().includes(term) || (t.userName || '').toLowerCase().includes(term)) {
          support.push({ id: t.id, title: t.subject, subtitle: `${t.userName} • ${t.category}`, category: 'support', to: '/admin/support', badge: t.status });
        }
      }
    } catch {}

    return {
      farmers: farmers.slice(0, 5),
      experts: experts.slice(0, 5),
      users: users.slice(0, 5),
      problems: problems.slice(0, 5),
      crops: crops.slice(0, 5),
      content: content.slice(0, 5),
      faqs: faqs.slice(0, 5),
      support: support.slice(0, 5)
    };
  }
};

// ============================================================================
// 19. AI Chatbot API
// ============================================================================
export { aiApi, type AiConversation, type AiMessage, type ChatResponseData, type PublicChatResponseData } from './aiApi';

// ============================================================================
// 20. AI Image Disease Detection & Expert Consultation API
// ============================================================================
export {
  diagnosisApi,
  type DiagnosisCase,
  type DiagnosisCaseImage,
  type DiagnosisAiAnalysis,
  type DiagnosisEvent,
  type DiagnosisExpertNote,
  type DiagnosisPrescription,
  type PrescriptionMedication,
  type DiagnosisFollowup,
  type DiagnosisFollowupImage
} from './diagnosisApi';

export { apiClient, setAuthToken, removeAuthToken };
