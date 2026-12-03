export type RecipientType = 'all' | 'farmers' | 'experts' | 'specific';
export type NotificationType = 'general' | 'warning' | 'advisory' | 'system';
export type NotificationStatus = 'sent' | 'scheduled' | 'failed';

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  recipientType: RecipientType;
  recipientTargetName?: string;
  recipientTargetId?: string;
  type: NotificationType;
  status: NotificationStatus;
  isRead: boolean;
  sentAt?: string;
  scheduledFor?: string;
  deliveryCount: number;
  successRate: string;
  createdAt: string;
}

