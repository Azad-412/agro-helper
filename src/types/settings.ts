export interface GeneralSettings {
  appName: string;
  tagline: string;
  description: string;
  supportEmail: string;
  supportPhone: string;
  defaultLanguage: 'bn' | 'en';
  defaultTimezone: string;
  logoUrl?: string;
}

export interface SecuritySettings {
  loginNotifications: boolean;
  securityAlerts: boolean;
  sessionReminder: boolean;
  lastAdminLogin: string;
  activeSessionsCount: number;
}

export interface NotificationSettings {
  farmerNotifications: boolean;
  expertNotifications: boolean;
  adminAlerts: boolean;
  broadcastNotifications: boolean;
  systemActivityNotifications: boolean;
}

export interface AppearanceSettings {
  themePreference: 'light' | 'system';
  compactDashboard: boolean;
  sidebarStyle: 'default' | 'compact';
  enableAnimations: boolean;
}

export interface SystemSettingsConfig {
  general: GeneralSettings;
  security: SecuritySettings;
  notifications: NotificationSettings;
  appearance: AppearanceSettings;
  updatedAt: string;
}

