import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { brandingApi, BrandingResponse } from '../services/api';
import { getSettings, updateGeneralSettings } from '../services/settingsStorage';

export interface BrandContextType {
  appName: string;
  tagline: string;
  logoUrl?: string | null;
  isCustomLogo: boolean;
  supportEmail?: string | null;
  supportPhone?: string | null;
  isLoading: boolean;
  updatedAt?: string;
  uploadLogo: (file: File) => Promise<BrandingResponse>;
  updateLogo: (fileOrUrl: File | string) => Promise<void>;
  resetLogo: () => Promise<void>;
  refreshBranding: () => Promise<void>;
}

const BrandContext = createContext<BrandContextType | undefined>(undefined);

export const BRAND_UPDATE_EVENT = 'agrohelper_brand_updated';
const BRANDING_CACHE_KEY = 'agrohelper_cached_branding';

export const BrandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Try initializing from local cache for zero-flicker instant render
  const [branding, setBranding] = useState<BrandingResponse>(() => {
    try {
      const cached = localStorage.getItem(BRANDING_CACHE_KEY);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch {
      // ignore
    }
    const current = getSettings().general;
    return {
      appName: current.appName || 'AgroHelper',
      tagline: current.tagline || 'কৃষকের পাশে ডিজিটাল কৃষি স্বাস্থ্য প্ল্যাটফর্ম',
      logoUrl: current.logoUrl || null,
      logoIconUrl: null,
      isCustomLogo: Boolean(current.logoUrl),
      supportEmail: current.supportEmail || null,
      supportPhone: current.supportPhone || null,
      updatedAt: new Date().toISOString()
    };
  });

  const [isLoading, setIsLoading] = useState(false);

  // Synchronize state with both local cache and settingsStorage
  const syncBrandingState = useCallback((data: BrandingResponse) => {
    setBranding(data);
    try {
      localStorage.setItem(BRANDING_CACHE_KEY, JSON.stringify(data));
      // Keep legacy settings storage synchronized
      updateGeneralSettings({
        appName: data.appName,
        tagline: data.tagline,
        logoUrl: data.logoUrl || undefined,
        ...(data.supportEmail ? { supportEmail: data.supportEmail } : {}),
        ...(data.supportPhone ? { supportPhone: data.supportPhone } : {})
      });
    } catch {
      // ignore
    }
  }, []);

  // Fetch authoritative branding from backend API
  const refreshBranding = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await brandingApi.getPublicBranding();
      if (data) {
        syncBrandingState(data);
      }
    } catch (err) {
      console.warn('[Branding] Live API fetch fallback to local cache:', err);
    } finally {
      setIsLoading(false);
    }
  }, [syncBrandingState]);

  useEffect(() => {
    // 1. Initial authoritative load from DB
    refreshBranding();

    // 2. Window-level event listener for instant re-render across components
    const handleCustomUpdate = () => {
      refreshBranding();
    };

    // 3. Cross-tab storage synchronization listener
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === BRANDING_CACHE_KEY || e.key === 'agrohelper_system_settings') {
        refreshBranding();
      }
    };

    window.addEventListener(BRAND_UPDATE_EVENT, handleCustomUpdate);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener(BRAND_UPDATE_EVENT, handleCustomUpdate);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [refreshBranding]);

  // Upload new logo file to backend and persist in DB
  const uploadLogo = async (file: File): Promise<BrandingResponse> => {
    setIsLoading(true);
    try {
      const updated = await brandingApi.uploadLogo(file);
      syncBrandingState(updated);
      window.dispatchEvent(new Event(BRAND_UPDATE_EVENT));
      return updated;
    } finally {
      setIsLoading(false);
    }
  };

  // Legacy/universal handler supporting both File and string
  const updateLogo = async (fileOrUrl: File | string): Promise<void> => {
    if (fileOrUrl instanceof File) {
      await uploadLogo(fileOrUrl);
    } else {
      // Direct string / data URL fallback
      syncBrandingState({
        ...branding,
        logoUrl: fileOrUrl,
        isCustomLogo: Boolean(fileOrUrl),
        updatedAt: new Date().toISOString()
      });
      window.dispatchEvent(new Event(BRAND_UPDATE_EVENT));
    }
  };

  // Reset logo to default system fallback
  const resetLogo = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const res = await brandingApi.resetLogo();
      syncBrandingState(res);
      window.dispatchEvent(new Event(BRAND_UPDATE_EVENT));
    } catch {
      // Fallback offline reset
      syncBrandingState({
        ...branding,
        logoUrl: null,
        isCustomLogo: false,
        updatedAt: new Date().toISOString()
      });
      window.dispatchEvent(new Event(BRAND_UPDATE_EVENT));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <BrandContext.Provider
      value={{
        appName: branding.appName || 'AgroHelper',
        tagline: branding.tagline || 'কৃষকের পাশে ডিজিটাল কৃষি স্বাস্থ্য প্ল্যাটফর্ম',
        logoUrl: branding.logoUrl,
        isCustomLogo: Boolean(branding.logoUrl),
        supportEmail: branding.supportEmail ?? getSettings().general.supportEmail ?? null,
        supportPhone: branding.supportPhone ?? getSettings().general.supportPhone ?? null,
        isLoading,
        updatedAt: branding.updatedAt,
        uploadLogo,
        updateLogo,
        resetLogo,
        refreshBranding
      }}
    >
      {children}
    </BrandContext.Provider>
  );
};

export const useBrand = () => {
  const context = useContext(BrandContext);
  if (!context) {
    throw new Error('useBrand must be used within a BrandProvider');
  }
  return context;
};
