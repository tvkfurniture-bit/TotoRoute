import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getGasApiUrl, setRuntimeGasApiUrl } from '../config/constants';
import { translate, TranslationKey } from '../i18n/translations';
import { api, AuthSessionResult, clearBootstrapCache, getStoredToken, setStoredToken } from '../services/api';
import { DriverProfile, Language, NotificationItem, PublicBootstrapData, User } from '../types';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  text: string;
}

interface AppContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: TranslationKey) => string;
  isOnline: boolean;
  gasUrlConfigured: boolean;
  saveGasApiUrl: (url: string) => Promise<void>;
  user: User | null;
  driver: DriverProfile | null;
  notifications: NotificationItem[];
  unreadCount: number;
  referralsCount: number;
  authLoading: boolean;
  applyAuthSession: (res: AuthSessionResult, persist?: boolean) => void;
  refreshMe: () => Promise<void>;
  signOut: () => Promise<void>;
  publicData: PublicBootstrapData | null;
  bootstrapLoading: boolean;
  bootstrapError: string;
  refreshBootstrap: (force?: boolean) => Promise<void>;
  hotelQrRef: string;
  referralRef: string;
  toasts: ToastMessage[];
  notify: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function extractQueryParam(paramName: string): string {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const fromSearch = searchParams.get(paramName);
    if (fromSearch) return fromSearch.trim();

    const hash = window.location.hash || '';
    const qIndex = hash.indexOf('?');
    if (qIndex !== -1) {
      const hashParams = new URLSearchParams(hash.slice(qIndex + 1));
      const fromHash = hashParams.get(paramName);
      if (fromHash) return fromHash.trim();
    }
  } catch {
    // Ignore malformed URLs
  }
  return '';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('rr_lang');
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [gasUrlConfigured, setGasUrlConfigured] = useState<boolean>(() => Boolean(getGasApiUrl()));

  const [user, setUser] = useState<User | null>(null);
  const [driver, setDriver] = useState<DriverProfile | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [referralsCount, setReferralsCount] = useState<number>(0);
  const [authLoading, setAuthLoading] = useState<boolean>(() => Boolean(getStoredToken()));

  const [publicData, setPublicData] = useState<PublicBootstrapData | null>(null);
  const [bootstrapLoading, setBootstrapLoading] = useState<boolean>(false);
  const [bootstrapError, setBootstrapError] = useState<string>('');

  const [hotelQrRef, setHotelQrRef] = useState<string>(() => {
    const fromUrl = extractQueryParam('hotel').toUpperCase();
    try {
      if (fromUrl) {
        sessionStorage.setItem('rr_hotel_qr', fromUrl);
        return fromUrl;
      }
      return sessionStorage.getItem('rr_hotel_qr') || '';
    } catch {
      return fromUrl;
    }
  });

  const [referralRef, setReferralRef] = useState<string>(() => {
    const fromUrl = extractQueryParam('ref').toUpperCase();
    try {
      if (fromUrl) {
        sessionStorage.setItem('rr_referral_ref', fromUrl);
        return fromUrl;
      }
      return sessionStorage.getItem('rr_referral_ref') || '';
    } catch {
      return fromUrl;
    }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    const id = String(Date.now()) + '-' + Math.random().toString(36).slice(2, 6);
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      localStorage.setItem('rr_lang', nextLang);
    } catch {
      // Ignore
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translate(lang, key),
    [lang]
  );

  // Listen to browser connectivity & hash QR params
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onHashChange = () => {
      const h = extractQueryParam('hotel').toUpperCase();
      if (h) {
        setHotelQrRef(h);
        try {
          sessionStorage.setItem('rr_hotel_qr', h);
        } catch {}
      }
      const r = extractQueryParam('ref').toUpperCase();
      if (r) {
        setReferralRef(r);
        try {
          sessionStorage.setItem('rr_referral_ref', r);
        } catch {}
      }
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  const refreshBootstrap = useCallback(
    async (force = false) => {
      if (!getGasApiUrl()) {
        setGasUrlConfigured(false);
        setBootstrapLoading(false);
        return;
      }
      setGasUrlConfigured(true);
      setBootstrapLoading(true);
      setBootstrapError('');
      try {
        const data = await api.getPublicBootstrap(hotelQrRef, force);
        setPublicData(data);
      } catch (err) {
        setBootstrapError(err instanceof Error ? err.message : 'Failed to load marketplace catalog.');
      } finally {
        setBootstrapLoading(false);
      }
    },
    [hotelQrRef]
  );

  const refreshMe = useCallback(async () => {
    const token = getStoredToken();
    if (!token || !getGasApiUrl()) {
      setAuthLoading(false);
      return;
    }
    setAuthLoading(true);
    try {
      const me = await api.getMe();
      setUser(me.user);
      setDriver(me.driver);
      setUnreadCount(me.unreadNotificationsCount || 0);
      setReferralsCount(me.referralsCount || 0);
      setNotifications(
        (me.notifications || []).map((n) => ({
          ...n,
          user_id: me.user.user_id
        }))
      );
    } catch {
      setStoredToken('');
      setUser(null);
      setDriver(null);
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap(false);
    refreshMe();
  }, [refreshBootstrap, refreshMe]);

  const applyAuthSession = useCallback((res: AuthSessionResult, persist = false) => {
    setStoredToken(res.token, persist);
    setUser(res.user);
    setDriver(res.driver);
    setAuthLoading(false);
  }, []);

  const signOut = useCallback(async () => {
    try {
      if (getStoredToken() && getGasApiUrl()) {
        await api.logout();
      }
    } catch {
      // Clear local session regardless
    } finally {
      setStoredToken('');
      setUser(null);
      setDriver(null);
      setNotifications([]);
      setUnreadCount(0);
      setReferralsCount(0);
      notify('info', lang === 'bn' ? 'সফলভাবে সাইন আউট হয়েছে।' : 'Signed out safely.');
    }
  }, [lang, notify]);

  const saveGasApiUrl = useCallback(
    async (url: string) => {
      setRuntimeGasApiUrl(url);
      clearBootstrapCache();
      setGasUrlConfigured(Boolean(getGasApiUrl()));
      await refreshBootstrap(true);
      await refreshMe();
    },
    [refreshBootstrap, refreshMe]
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t,
        isOnline,
        gasUrlConfigured,
        saveGasApiUrl,
        user,
        driver,
        notifications,
        unreadCount,
        referralsCount,
        authLoading,
        applyAuthSession,
        refreshMe,
        signOut,
        publicData,
        bootstrapLoading,
        bootstrapError,
        refreshBootstrap,
        hotelQrRef,
        referralRef,
        toasts,
        notify,
        dismissToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
