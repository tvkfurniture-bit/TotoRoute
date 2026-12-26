import { getGasApiUrl } from '../config/constants';
import {
  AdminDashboardData,
  ApiResponse,
  AvailableTotoOption,
  BookingRecord,
  DriverDashboardData,
  DriverProfile,
  EnrichedBookingItem,
  FareEstimate,
  MatchedDriverPreview,
  PackageItem,
  PartnerPortalData,
  PublicBootstrapData,
  SupportTicket,
  User
} from '../types';

const TOKEN_SESSION_KEY = 'rr_auth_token';
const TOKEN_LOCAL_KEY = 'rr_auth_token_persist';
const BOOTSTRAP_CACHE_PREFIX = 'rr_bootstrap_cache_';
const BOOTSTRAP_CACHE_TTL_MS = 5 * 60 * 1000;

export class ApiError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = 'ApiError';
  }
}

export function getStoredToken(): string {
  try {
    return sessionStorage.getItem(TOKEN_SESSION_KEY) || localStorage.getItem(TOKEN_LOCAL_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token: string, persist = false): void {
  try {
    if (!token) {
      sessionStorage.removeItem(TOKEN_SESSION_KEY);
      localStorage.removeItem(TOKEN_LOCAL_KEY);
      return;
    }
    sessionStorage.setItem(TOKEN_SESSION_KEY, token);
    if (persist) {
      localStorage.setItem(TOKEN_LOCAL_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_LOCAL_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearBootstrapCache(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(BOOTSTRAP_CACHE_PREFIX)) keysToRemove.push(k);
    }
    keysToRemove.forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // Ignore
  }
}

async function callApi<T>(action: string, payload: Record<string, unknown> = {}, includeAuth = true): Promise<T> {
  const apiUrl = getGasApiUrl();
  if (!apiUrl) {
    throw new ApiError(
      'API_NOT_CONFIGURED',
      'Backend GAS Web App URL is not configured yet. Connect your Apps Script /exec URL in Setup.'
    );
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 25000);

  try {
    const token = includeAuth ? getStoredToken() : '';
    const res = await fetch(apiUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({
        action,
        token,
        payload,
        clientHint: navigator.userAgent.slice(0, 50)
      }),
      signal: controller.signal
    });

    if (!res.ok) {
      throw new ApiError('HTTP_ERROR', `Server responded with status ${res.status}.`);
    }

    const parsed = (await res.json()) as ApiResponse<T>;
    if (!parsed.ok) {
      throw new ApiError(parsed.code || 'API_ERROR', parsed.message || 'Request failed.');
    }
    return parsed.data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('TIMEOUT', 'Network request timed out on slow connection. Please retry.');
    }
    throw new ApiError(
      'NETWORK_ERROR',
      err instanceof Error ? err.message : 'Unable to reach RickshawRoute™ server.'
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export interface AuthSessionResult {
  token: string;
  expiresAt: string;
  user: User;
  driver: DriverProfile | null;
}

export const api = {
  async getPublicBootstrap(hotelQrRef = '', forceRefresh = false): Promise<PublicBootstrapData> {
    const cacheKey = BOOTSTRAP_CACHE_PREFIX + (hotelQrRef || 'default');
    if (!forceRefresh) {
      try {
        const raw = sessionStorage.getItem(cacheKey);
        if (raw) {
          const parsed = JSON.parse(raw) as { ts: number; data: PublicBootstrapData };
          if (Date.now() - parsed.ts < BOOTSTRAP_CACHE_TTL_MS) {
            return parsed.data;
          }
        }
      } catch {
        // Ignore cache error
      }
    }

    const data = await callApi<PublicBootstrapData>(
      'getPublicBootstrap',
      { hotel_qr_ref: hotelQrRef },
      false
    );
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data }));
    } catch {
      // Ignore quota error
    }
    return data;
  },

  findAvailableTotos(payload: {
    zone_id: string;
    service_type: string;
    package_id?: string;
    pickup_landmark_id?: string;
    drop_landmark_id?: string;
    estimated_km?: number;
    pickup_datetime?: string;
    passenger_count: number;
    toto_count?: number;
    is_round_trip?: boolean;
  }) {
    return callApi<{
      fareEstimate: FareEstimate;
      recommendedTotoCount: number;
      availableDrivers: AvailableTotoOption[];
      dispatchNote: string;
    }>('findAvailableTotos', payload, false);
  },

  calculateFarePreview(payload: Record<string, unknown>) {
    return callApi<FareEstimate>('calculateFarePreview', payload, false);
  },

  suggestItinerary(payload: {
    hours_available: number;
    group_size: number;
    arrival_landmark: string;
    interests: string;
  }) {
    return callApi<{
      usedAi: boolean;
      provider: string;
      recommendedPackage: PackageItem | null;
      totosNeeded?: number;
      estimatedTotalInr?: number;
      summary: string;
    }>('suggestItinerary', payload, false);
  },

  submitSupportOrPartnerEnquiry(payload: {
    category: string;
    contact_name: string;
    contact_phone_or_email: string;
    related_booking_id?: string;
    subject: string;
    message: string;
  }) {
    return callApi<{ ticket: SupportTicket }>('submitSupportOrPartnerEnquiry', payload, Boolean(getStoredToken()));
  },

  // --- Auth & Guest Verification ---
  registerUser(payload: Record<string, unknown>) {
    return callApi<AuthSessionResult>('registerUser', payload, false);
  },

  loginUser(payload: { identifier: string; password: string }) {
    return callApi<AuthSessionResult>('loginUser', payload, false);
  },

  bootstrapAdmin(payload: {
    bootstrap_key: string;
    full_name: string;
    email: string;
    phone: string;
    password: string;
  }) {
    return callApi<AuthSessionResult>('bootstrapAdmin', payload, false);
  },

  requestGuestVerificationCode(payload: { full_name: string; email: string; phone: string }) {
    return callApi<{ sent: boolean; email: string; expiresInMinutes: number }>(
      'requestGuestVerificationCode',
      payload,
      false
    );
  },

  verifyGuestCodeAndSession(payload: {
    full_name: string;
    email: string;
    phone: string;
    code: string;
    referred_by?: string;
  }) {
    return callApi<AuthSessionResult>('verifyGuestCodeAndSession', payload, false);
  },

  getMe() {
    return callApi<{
      user: User;
      driver: DriverProfile | null;
      unreadNotificationsCount: number;
      notifications: Array<{
        notif_id: string;
        title: string;
        body: string;
        action_url: string;
        whatsapp_link: string;
        is_read: boolean | string;
        created_at: string;
      }>;
      referralsCount: number;
    }>('getMe', {});
  },

  logout() {
    return callApi<{ loggedOut: boolean }>('logout', {});
  },

  updateProfile(payload: { full_name?: string; phone?: string; hotel_name?: string }) {
    return callApi<{ user: User }>('updateProfile', payload);
  },

  markNotificationRead(notif_id: string) {
    return callApi<{ updated: boolean }>('markNotificationRead', { notif_id });
  },

  getMySupportTickets() {
    return callApi<{ tickets: SupportTicket[] }>('getMySupportTickets', {});
  },

  draftBilingualWhatsAppMessage(booking_id: string) {
    return callApi<{ usedAi: boolean; provider: string; messageText: string }>(
      'draftBilingualWhatsAppMessage',
      { booking_id }
    );
  },

  // --- Passenger & Partner ---
  createBooking(payload: Record<string, unknown>) {
    return callApi<{
      booking: BookingRecord;
      matched_driver: MatchedDriverPreview | null;
      whatsappShareLink: string;
    }>('createBooking', payload);
  },

  getMyBookings() {
    return callApi<{ bookings: EnrichedBookingItem[] }>('getMyBookings', {});
  },

  updateRideStatus(payload: { booking_id: string; status: string; reason?: string }) {
    return callApi<{ booking: BookingRecord }>('updateRideStatus', payload);
  },

  submitVerifiedReview(payload: {
    booking_id: string;
    rating: number;
    feedback_tags: string[];
    comment: string;
  }) {
    return callApi<{ review: unknown; driverRatingAvg: number; driverRatingCount: number }>(
      'submitVerifiedReview',
      payload
    );
  },

  getPartnerPortalData() {
    return callApi<PartnerPortalData>('getPartnerPortalData', {});
  },

  // --- Driver ---
  getDriverDashboard() {
    return callApi<DriverDashboardData>('getDriverDashboard', {});
  },

  toggleAvailability(availability: 'ONLINE' | 'OFFLINE') {
    return callApi<{ driver: DriverProfile }>('toggleAvailability', { availability });
  },

  updateDriverSettings(payload: Record<string, unknown>) {
    return callApi<{ driver: DriverProfile }>('updateDriverSettings', payload);
  },

  uploadKycDocument(payload: {
    doc_type: string;
    file_name: string;
    mime_type: string;
    base64_data: string;
  }) {
    return callApi<{ driver: DriverProfile; uploadedDoc: unknown }>('uploadKycDocument', payload);
  },

  respondToOffer(payload: { booking_id: string; decision: 'ACCEPT' | 'DECLINE' }) {
    return callApi<{ booking: BookingRecord }>('respondToOffer', payload);
  },

  requestSubscriptionPass(plan: 'WEEKLY_PASS' | 'MONTHLY_PASS') {
    return callApi<{ transaction: unknown; message: string }>('requestSubscriptionPass', { plan });
  },

  // --- Admin ---
  getAdminDashboard() {
    return callApi<AdminDashboardData>('getAdminDashboard', {});
  },

  verifyDriverByAdmin(payload: { driver_id: string; verification_status: string; notes?: string }) {
    return callApi<{ driver: DriverProfile }>('verifyDriverByAdmin', payload);
  },

  adminDispatchAssign(payload: { booking_id: string; driver_id: string; confirmed_fare_inr?: number }) {
    return callApi<{ booking: BookingRecord }>('adminDispatchAssign', payload);
  },

  adminApproveSettlement(payload: { driver_id: string; amount_inr: number; notes?: string }) {
    return callApi<{ transaction: unknown; remainingDue: number }>('adminApproveSettlement', payload);
  },

  adminActivateDriverPass(payload: { txn_id?: string; driver_id: string; plan: 'WEEKLY_PASS' | 'MONTHLY_PASS' }) {
    return callApi<{ driver: DriverProfile }>('adminActivateDriverPass', payload);
  },

  adminUpdateUserStatus(payload: { user_id: string; status: 'ACTIVE' | 'SUSPENDED' }) {
    return callApi<{ user: User }>('adminUpdateUserStatus', payload);
  },

  adminSaveZone(payload: Record<string, unknown>) {
    return callApi<{ zone: unknown }>('adminSaveZone', payload);
  },

  adminSaveLandmark(payload: Record<string, unknown>) {
    return callApi<{ landmark: unknown }>('adminSaveLandmark', payload);
  },

  adminSavePackage(payload: Record<string, unknown>) {
    return callApi<{ package: unknown }>('adminSavePackage', payload);
  },

  adminUpdateTicket(payload: { ticket_id: string; status: string; admin_notes?: string }) {
    return callApi<{ ticket: SupportTicket }>('adminUpdateTicket', payload);
  },

  adminUpdateSetting(payload: { setting_key: string; setting_value: string }) {
    return callApi<{ setting: unknown }>('adminUpdateSetting', payload);
  },

  adminRunAutomationAction(command: 'BACKUP_NOW' | 'INSTALL_TRIGGERS' | 'RUN_OFFER_SWEEP' | 'RUN_REMINDER_SWEEP') {
    return callApi<Record<string, unknown>>('adminRunAutomationAction', { command });
  },

  generateAdminOperationsBrief() {
    return callApi<{
      usedAi: boolean;
      provider: string;
      metrics: Record<string, unknown>;
      brief: string;
    }>('generateAdminOperationsBrief', {});
  }
};
