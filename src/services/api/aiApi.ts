import { apiClient, ApiResponse, getAuthToken } from './apiClient';

export interface AiAttachment {
  id: string;
  message_id: string;
  conversation_id?: string;
  original_filename: string;
  stored_filename?: string;
  mime_type: string;
  file_size: number;
  url: string;
  created_at?: string;
}

export interface AiConversation {
  id: string;
  user_id: string;
  title: string;
  provider: string;
  model: string;
  created_at: string;
  updated_at: string;
}

export interface AiMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
  attachments?: AiAttachment[];
}

export interface ChatResponseData {
  conversationId: string;
  title: string;
  userMessage?: {
    id: string;
    role: 'user';
    content: string;
    createdAt: string;
    attachments?: AiAttachment[];
  };
  message: {
    id: string;
    role: 'assistant';
    content: string;
    createdAt: string;
    attachments?: AiAttachment[];
  };
  provider: string;
  model: string;
}

export interface PublicChatResponseData {
  response: string;
  model: string;
  attachments?: Array<{
    id: string;
    original_filename: string;
    mime_type: string;
    file_size: number;
  }>;
}

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const aiApi = {
  /**
   * Helper to construct authorized attachment download/preview URL
   */
  getAttachmentUrl(attachmentId: string): string {
    const token = getAuthToken();
    const base = `${API_BASE_URL}/ai/attachments/${attachmentId}`;
    return token ? `${base}?token=${token}` : base;
  },

  /**
   * Send a message to AI assistant (authenticated with history persistence and optional attachments)
   */
  async sendMessage(
    message: string,
    conversationId?: string,
    files?: File[]
  ): Promise<ApiResponse<ChatResponseData>> {
    if (files && files.length > 0) {
      const formData = new FormData();
      if (message) formData.append('message', message);
      if (conversationId) formData.append('conversationId', conversationId);
      for (const file of files) {
        formData.append('attachments', file);
      }
      return apiClient.postFormData<ChatResponseData>('/ai/chat', formData);
    }

    return apiClient.post<ChatResponseData>('/ai/chat', {
      message,
      conversationId
    });
  },

  /**
   * Send a message from public guest (rate limited, stateless with optional attachments)
   */
  async sendPublicMessage(
    message: string,
    history?: Array<{ role: 'user' | 'assistant'; content: string }>,
    files?: File[]
  ): Promise<ApiResponse<PublicChatResponseData>> {
    if (files && files.length > 0) {
      const formData = new FormData();
      if (message) formData.append('message', message);
      if (history) formData.append('history', JSON.stringify(history));
      for (const file of files) {
        formData.append('attachments', file);
      }
      return apiClient.postFormData<PublicChatResponseData>('/ai/public-chat', formData);
    }

    return apiClient.post<PublicChatResponseData>('/ai/public-chat', {
      message,
      history
    });
  },

  /**
   * Get all conversations for authenticated user
   */
  async getConversations(): Promise<ApiResponse<AiConversation[]>> {
    return apiClient.get<AiConversation[]>('/ai/conversations');
  },

  /**
   * Create a new blank conversation
   */
  async createConversation(title?: string): Promise<ApiResponse<AiConversation>> {
    return apiClient.post<AiConversation>('/ai/conversations', { title });
  },

  /**
   * Get conversation details with full message history and attachments
   */
  async getConversation(id: string): Promise<ApiResponse<{ conversation: AiConversation; messages: AiMessage[] }>> {
    return apiClient.get<{ conversation: AiConversation; messages: AiMessage[] }>(`/ai/conversations/${id}`);
  },

  /**
   * Rename a conversation title
   */
  async renameConversation(id: string, title: string): Promise<ApiResponse<{ id: string; title: string }>> {
    return apiClient.patch<{ id: string; title: string }>(`/ai/conversations/${id}`, { title });
  },

  /**
   * Delete a conversation
   */
  async deleteConversation(id: string): Promise<ApiResponse<{ id: string }>> {
    return apiClient.delete<{ id: string }>(`/ai/conversations/${id}`);
  },

  /**
   * Clear all messages in a conversation
   */
  async clearConversation(id: string): Promise<ApiResponse<{ id: string }>> {
    return apiClient.post<{ id: string }>(`/ai/conversations/${id}/clear`);
  }
};
