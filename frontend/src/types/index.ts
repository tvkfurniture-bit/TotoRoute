export type Language = 'en' | 'bn';

export type UserRole = 'PASSENGER' | 'DRIVER' | 'PARTNER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING';

export type DriverVerificationStatus = 'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
export type DriverAvailability = 'ONLINE' | 'OFFLINE' | 'ON_TRIP';
export type SubscriptionPlan = 'NONE' | 'WEEKLY_PASS' | 'MONTHLY_PASS';

export type ServiceType =
  | 'POINT_TO_POINT'
  | 'RAILWAY_PICKUP'
  | 'SCHEDULED_RIDE'
  | 'SIGHTSEEING_PACKAGE'
  | 'FULL_DAY_RESERVATION'
  | 'ROUND_TRIP'
  | 'GROUP_COORDINATION'
  | 'LOCAL_PARCEL'
  | 'INSTITUTIONAL_B2B';

export type BookingStatus =
  | 'PENDING_DISPATCH'
  | 'OFFERED'
  | 'CONFIRMED'
  | 'EN_ROUTE'
  | 'DRIVER_ARRIVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'MANUAL_DISPATCH_REQUIRED';

export type TicketCategory =
  | 'HOTEL_PARTNER'
  | 'CORPORATE'
  | 'SUPPORT_RIDE'
  | 'LOST_ITEM'
  | 'GENERAL';

export type TicketStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED';

export interface ApiResponse<T = unknown> {
  ok: boolean;
  code: string;
  message: string;
  data: T;
  meta?: {
    app: string;
    timestamp: string;
  };
}

export interface User {
  user_id: string;
  role: UserRole;
  full_name: string;
  email: string;
  phone: string;
  status: UserStatus;
  referral_code: string;
  referred_by: string;
  hotel_name: string;
  partner_qr_code: string;
  created_at: string;
  last_login: string;
}

export interface DriverDoc {
  doc_type: 'ID_PROOF' | 'TOTO_PERMIT' | 'VEHICLE_PHOTO' | 'DRIVER_PHOTO';
  file_id: string;
  file_name: string;
  file_url: string;
  uploaded_at: string;
}

export interface DriverProfile {
  driver_id: string;
  user_id: string;
  zone_id: string;
  toto_reg_no: string;
  license_or_id_no: string;
  whatsapp_no: string;
  seating_capacity: number;
  languages: string;
  verification_status: DriverVerificationStatus;
  availability: DriverAvailability;
  schedule_notes: string;
  drive_folder_id: string;
  doc_links_json: string;
  subscription_plan: SubscriptionPlan;
  subscription_expires_at: string;
  rating_avg: number;
  rating_count: number;
  completed_rides: number;
  wallet_commission_due: number;
  verified_by: string;
  verified_at: string;
}

export interface Zone {
  zone_id: string;
  zone_name: string;
  zone_name_bn: string;
  district: string;
  state: string;
  stage: number;
  base_fare_inr: number;
  per_km_inr: number;
  commission_pct: number;
  is_active: boolean | string;
}

export interface Landmark {
  landmark_id: string;
  zone_id: string;
  name_en: string;
  name_bn: string;
  category: string;
  distance_anchor_km: number;
  is_popular: boolean | string;
  is_active: boolean | string;
}

export interface PackageItem {
  package_id: string;
  service_type: ServiceType;
  zone_id: string;
  title: string;
  title_bn: string;
  slug: string;
  short_desc: string;
  short_desc_bn: string;
  itinerary: string[];
  duration_hours: number;
  distance_km_est: number;
  fixed_fare_inr: number;
  max_passengers: number;
  inclusions: string;
  is_active: boolean;
}

export interface ReviewItem {
  review_id: string;
  booking_id: string;
  passenger_first_name: string;
  driver_name: string;
  rating: number;
  feedback_tags: string[];
  comment: string;
  created_at: string;
}

export interface NotificationItem {
  notif_id: string;
  user_id: string;
  title: string;
  body: string;
  action_url: string;
  whatsapp_link: string;
  is_read: boolean | string;
  created_at: string;
}

export interface BookingRecord {
  booking_id: string;
  passenger_user_id: string;
  partner_user_id: string;
  driver_id: string;
  zone_id: string;
  package_id: string;
  service_type: ServiceType;
  pickup_location: string;
  drop_location: string;
  pickup_landmark_id: string;
  drop_landmark_id: string;
  pickup_datetime: string;
  is_scheduled: boolean | string;
  is_round_trip: boolean | string;
  train_number: string;
  passenger_count: number;
  toto_count: number;
  parcel_details: string;
  estimated_km: number;
  fare_inr: number;
  is_fare_confirmed: boolean | string;
  commission_inr: number;
  partner_commission_inr: number;
  driver_payout_inr: number;
  payment_mode: string;
  status: BookingStatus;
  offered_driver_id: string;
  offer_expires_at: string;
  dispatch_attempts: number;
  reminder_sent: boolean | string;
  hotel_qr_ref: string;
  cancellation_reason: string;
  created_at: string;
  updated_at: string;
}

export interface MatchedDriverPreview {
  driver_id: string;
  full_name: string;
  toto_reg_no: string;
  seating_capacity: number;
  rating_avg: number;
  photo_url?: string;
}

export interface AssignedDriverSummary {
  driver_id: string;
  full_name: string;
  phone: string;
  whatsapp_no: string;
  toto_reg_no: string;
  seating_capacity: number;
  rating_avg: number;
  photo_url?: string;
  whatsapp_link: string;
}

export interface EnrichedBookingItem {
  booking: BookingRecord;
  driver: AssignedDriverSummary | null;
  has_review: boolean;
}

export interface FareEstimate {
  zone_id: string;
  estimated_km: number;
  unit_fare_inr: number;
  toto_count: number;
  fare_inr: number;
  commission_pct: number;
  commission_inr: number;
  partner_commission_inr: number;
  driver_payout_inr: number;
  is_fare_confirmed: boolean;
}

export interface AvailableTotoOption {
  driver_id: string;
  driver_name: string;
  toto_reg_no: string;
  seating_capacity: number;
  languages: string;
  availability: DriverAvailability;
  rating_avg: number;
  rating_count: number;
  completed_rides: number;
  indicative_fare_inr: number;
  is_fare_confirmed: boolean;
  estimated_pickup_window: string;
  pickup_proximity_label: string;
  request_status_label: string;
}

export interface PublicBootstrapData {
  zones: Zone[];
  landmarks: Landmark[];
  packages: PackageItem[];
  reviews: ReviewItem[];
  partnerHotel: {
    hotel_name: string;
    partner_qr_code: string;
  } | null;
  stats: {
    verifiedDriversCount: number;
    activeZonesCount: number;
    completedRidesCount: number;
  };
  publicConfig: {
    baseFareInr: number;
    perKmInr: number;
    defaultCommissionPct: number;
    weeklyPassInr: number;
    monthlyPassInr: number;
    supportWhatsappNo: string;
    emergencyHelplineNo: string;
  };
}

export interface DriverBookingItem {
  booking_id: string;
  service_type: ServiceType;
  zone_id: string;
  pickup_location: string;
  drop_location: string;
  pickup_datetime: string;
  is_scheduled: boolean | string;
  is_round_trip: boolean | string;
  train_number: string;
  passenger_count: number;
  toto_count: number;
  parcel_details: string;
  estimated_km: number;
  fare_inr: number;
  is_fare_confirmed: boolean | string;
  commission_inr: number;
  driver_payout_inr: number;
  payment_mode: string;
  status: BookingStatus;
  offer_expires_at: string;
  passenger_name: string;
  passenger_phone: string;
  created_at: string;
  updated_at: string;
}

export interface LedgerEntry {
  txn_id: string;
  booking_id: string;
  driver_id: string;
  partner_user_id: string;
  txn_type: string;
  gross_amount_inr: number;
  platform_fee_inr: number;
  partner_fee_inr: number;
  driver_net_inr: number;
  settlement_status: string;
  approved_by: string;
  notes: string;
  created_at: string;
}

export interface DriverDashboardData {
  user: User;
  driver: DriverProfile;
  zone: Zone | null;
  stats: {
    todayTrips: number;
    todayEarningsInr: number;
    weeklyEarningsInr: number;
    totalCompletedRides: number;
    walletCommissionDue: number;
    ratingAvg: number;
    ratingCount: number;
  };
  incomingOffers: DriverBookingItem[];
  activeTrips: DriverBookingItem[];
  rideHistory: DriverBookingItem[];
  ledger: LedgerEntry[];
  reviews: Array<{
    review_id: string;
    rating: number;
    feedback_tags: string;
    comment: string;
    created_at: string;
  }>;
  support: {
    whatsappNo: string;
    emergencyHelpline: string;
  };
  subscriptionPricing: {
    weeklyPassInr: number;
    monthlyPassInr: number;
  };
}

export interface PartnerPortalData {
  user: User;
  hotelName: string;
  partnerQrCode: string;
  qrBookingUrl: string;
  stats: {
    totalBookings: number;
    completedBookings: number;
    totalCommissionEarnedInr: number;
  };
  bookings: BookingRecord[];
}

export interface SupportTicket {
  ticket_id: string;
  user_id: string;
  category: TicketCategory;
  contact_name: string;
  contact_phone_or_email: string;
  related_booking_id: string;
  subject: string;
  message: string;
  status: TicketStatus;
  admin_notes: string;
  created_at: string;
}

export interface AdminDriverItem {
  driver_id: string;
  user_id: string;
  full_name: string;
  phone: string;
  email: string;
  user_status: UserStatus;
  zone_id: string;
  toto_reg_no: string;
  license_or_id_no: string;
  whatsapp_no: string;
  seating_capacity: number;
  languages: string;
  verification_status: DriverVerificationStatus;
  availability: DriverAvailability;
  schedule_notes: string;
  docs: DriverDoc[];
  subscription_plan: SubscriptionPlan;
  subscription_expires_at: string;
  rating_avg: number;
  rating_count: number;
  completed_rides: number;
  wallet_commission_due: number;
  verified_by: string;
  verified_at: string;
}

export interface AdminBookingItem {
  booking_id: string;
  passenger_user_id: string;
  passenger_name: string;
  passenger_phone: string;
  partner_user_id: string;
  hotel_qr_ref: string;
  driver_id: string;
  driver_name: string;
  driver_phone: string;
  offered_driver_id: string;
  offered_driver_name: string;
  zone_id: string;
  package_id: string;
  service_type: ServiceType;
  pickup_location: string;
  drop_location: string;
  pickup_datetime: string;
  train_number: string;
  passenger_count: number;
  toto_count: number;
  fare_inr: number;
  is_fare_confirmed: boolean | string;
  commission_inr: number;
  status: BookingStatus;
  created_at: string;
  updated_at: string;
}

export interface AdminPartnerItem {
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  status: UserStatus;
  hotel_name: string;
  partner_qr_code: string;
  qr_booking_url: string;
  bookings_count: number;
  commission_earned_inr: number;
}

export interface AuditLogEntry {
  log_id: string;
  actor_user_id: string;
  actor_role: string;
  action: string;
  target_entity: string;
  target_id: string;
  details_json: string;
  created_at: string;
}

export interface AutomationLogEntry {
  run_id: string;
  job_name: string;
  status: string;
  records_processed: number;
  message: string;
  created_at: string;
}

export interface AdminDashboardData {
  kpis: {
    totalBookings: number;
    activeRides: number;
    manualDispatchQueue: number;
    completedRides: number;
    cancelledRides: number;
    grossRevenueInr: number;
    platformCommissionInr: number;
    verifiedDrivers: number;
    onlineDrivers: number;
    pendingKyc: number;
    totalPassengers: number;
    totalPartners: number;
    openSupportTickets: number;
    repeatPassengers: number;
    mailQuotaRemaining: number;
  };
  analytics: {
    trend7Days: Array<{ date: string; label: string; bookings: number; revenueInr: number }>;
    zoneDemand: Record<string, number>;
    serviceDemand: Record<string, number>;
  };
  bookings: AdminBookingItem[];
  drivers: AdminDriverItem[];
  passengers: User[];
  partners: AdminPartnerItem[];
  zones: Zone[];
  landmarks: Landmark[];
  packages: PackageItem[];
  ledger: LedgerEntry[];
  tickets: SupportTicket[];
  settings: Record<string, string>;
  auditLogs: AuditLogEntry[];
  automationLogs: AutomationLogEntry[];
}
