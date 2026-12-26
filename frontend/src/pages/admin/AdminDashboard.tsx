import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Activity,
  BarChart3,
  Building2,
  Car,
  CheckCircle2,
  ClipboardList,
  Compass,
  CreditCard,
  DatabaseBackup,
  Edit,
  HelpCircle,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Radio,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import {
  AdminBookingItem,
  AdminDashboardData,
  AdminDriverItem,
  AdminPartnerItem,
  PackageItem,
  ServiceType,
  SupportTicket
} from '../../types';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Input,
  Modal,
  PaginationControls,
  Select,
  SkeletonCard,
  StatusBadge
} from '../../components/ui/Primitives';
import { AdminNavItem, AdminShell } from '../../components/layout/Layout';

type AdminModule =
  | 'overview'
  | 'dispatch'
  | 'drivers'
  | 'passengers'
  | 'bookings'
  | 'fares'
  | 'packages'
  | 'partners'
  | 'commissions'
  | 'analytics'
  | 'support'
  | 'settings';

/**
 * RideZuvo-inspired 7-day deterministic trend sparkline (zero external charting libraries).
 */
const SparklineSvg: React.FC<{ points: number[]; color?: string }> = ({
  points,
  color = '#174D3A'
}) => {
  if (!points || points.length < 2) return null;
  const max = Math.max(1, ...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const w = 110;
  const h = 32;

  const coords = points.map((val, idx) => {
    const x = (idx / (points.length - 1)) * (w - 8) + 4;
    const y = h - ((val - min) / range) * (h - 10) - 5;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-24 h-7 shrink-0 overflow-visible" aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords.join(' ')}
      />
      {coords.length > 0 && (
        <circle
          cx={coords[coords.length - 1].split(',')[0]}
          cy={coords[coords.length - 1].split(',')[1]}
          r="3"
          fill={color}
        />
      )}
    </svg>
  );
};

export const AdminDashboard: React.FC = () => {
  const { notify } = useApp();
  const [activeModule, setActiveModule] = useState<AdminModule>('dispatch');
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyKey, setBusyKey] = useState('');

  // Dispatch Console states
  const [dispatchFilter, setDispatchFilter] = useState<'NEEDS_ACTION' | 'ACTIVE' | 'CANCELLED'>('NEEDS_ACTION');
  const [assignModalBooking, setAssignModalBooking] = useState<AdminBookingItem | null>(null);
  const [assignDriverId, setAssignDriverId] = useState('');
  const [assignFareInr, setAssignFareInr] = useState('');

  // Bilingual WhatsApp draft modal
  const [waDraftText, setWaDraftText] = useState('');
  const [waModalOpen, setWaModalOpen] = useState(false);

  // Driver KYC & Settlement modals
  const [kycFilter, setKycFilter] = useState('ALL');
  const [settleDriver, setSettleDriver] = useState<AdminDriverItem | null>(null);
  const [settleAmount, setSettleAmount] = useState('');
  const [settleNotes, setSettleNotes] = useState('');

  // Bookings search & pagination
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('ALL');
  const [bookingPage, setBookingPage] = useState(1);

  // Zone / Landmark / Package quick forms
  const [zoneId, setZoneId] = useState('ZON-PURBASTHALI');
  const [zoneName, setZoneName] = useState('');
  const [zoneBaseFare, setZoneBaseFare] = useState('30');
  const [zonePerKm, setZonePerKm] = useState('12');
  const [zoneCommPct, setZoneCommPct] = useState('12');

  const [lmkZone, setLmkZone] = useState('ZON-PURBASTHALI');
  const [lmkNameEn, setLmkNameEn] = useState('');
  const [lmkNameBn, setLmkNameBn] = useState('');
  const [lmkDist, setLmkDist] = useState('3');

  // Package Form state (DEF-07: Supports Add and Edit)
  const [editingPkgId, setEditingPkgId] = useState('');
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgTitleBn, setPkgTitleBn] = useState('');
  const [pkgZone, setPkgZone] = useState('ZON-PURBASTHALI');
  const [pkgType, setPkgType] = useState<ServiceType>('SIGHTSEEING_PACKAGE');
  const [pkgHours, setPkgHours] = useState('3');
  const [pkgDist, setPkgDist] = useState('14');
  const [pkgFare, setPkgFare] = useState('350');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgItinerary, setPkgItinerary] = useState('');

  // Partner QR modal
  const [qrPartner, setQrPartner] = useState<AdminPartnerItem | null>(null);

  // Analytics AI brief
  const [aiBrief, setAiBrief] = useState<{ usedAi: boolean; provider: string; brief: string } | null>(null);

  // Support ticket edit modal
  const [editTicket, setEditTicket] = useState<SupportTicket | null>(null);
  const [ticketStatus, setTicketStatus] = useState('IN_REVIEW');
  const [ticketNotes, setTicketNotes] = useState('');

  // Settings edit state
  const [settingsDraft, setSettingsDraft] = useState<Record<string, string>>({});

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAdminDashboard();
      setData(res);
      setSettingsDraft(res.settings || {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const navItems: AdminNavItem[] = useMemo(() => {
    const k = data?.kpis;
    return [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'dispatch', label: 'Live Dispatch', icon: Radio, badge: k?.manualDispatchQueue || 0 },
      { id: 'drivers', label: 'Drivers & KYC', icon: Car, badge: k?.pendingKyc || 0 },
      { id: 'passengers', label: 'Passengers', icon: Users },
      { id: 'bookings', label: 'Bookings', icon: ClipboardList },
      { id: 'fares', label: 'Fares & Zones', icon: MapPin },
      { id: 'packages', label: 'Tourist Packages', icon: Compass },
      { id: 'partners', label: 'Partners & QR', icon: Building2 },
      { id: 'commissions', label: 'Commissions', icon: CreditCard },
      { id: 'analytics', label: 'Analytics & AI', icon: BarChart3 },
      { id: 'support', label: 'Support', icon: HelpCircle, badge: k?.openSupportTickets || 0 },
      { id: 'settings', label: 'Settings & Logs', icon: Settings }
    ];
  }, [data]);

  const activeModuleLabel = navItems.find((n) => n.id === activeModule)?.label || 'Admin';

  const trendBookingPoints = useMemo(() => {
    if (!data?.analytics.trend7Days) return [0, 0];
    return data.analytics.trend7Days.map((d) => d.bookings);
  }, [data]);

  const trendRevenuePoints = useMemo(() => {
    if (!data?.analytics.trend7Days) return [0, 0];
    return data.analytics.trend7Days.map((d) => d.revenueInr);
  }, [data]);

  // --- Handlers ---
  const handleManualAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModalBooking || !assignDriverId) return;
    setBusyKey('assign');
    try {
      await api.adminDispatchAssign({
        booking_id: assignModalBooking.booking_id,
        driver_id: assignDriverId,
        confirmed_fare_inr: assignFareInr ? Number(assignFareInr) : undefined
      });
      notify('success', `Driver assigned & booking ${assignModalBooking.booking_id} confirmed!`);
      setAssignModalBooking(null);
      await loadAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Assignment failed.');
    } finally {
      setBusyKey('');
    }
  };

  const handleDraftWhatsApp = async (bookingId: string) => {
    setBusyKey(`wa-${bookingId}`);
    try {
      const res = await api.draftBilingualWhatsAppMessage(bookingId);
      setWaDraftText(res.messageText);
      setWaModalOpen(true);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not draft message.');
    } finally {
      setBusyKey('');
    }
  };

  const handleVerifyDriver = async (driverId: string, status: 'VERIFIED' | 'REJECTED' | 'SUSPENDED') => {
    setBusyKey(`verify-${driverId}`);
    try {
      await api.verifyDriverByAdmin({ driver_id: driverId, verification_status: status });
      notify('success', `Driver ${driverId} updated to ${status}.`);
      await loadAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Verification update failed.');
    } finally {
      setBusyKey('');
    }
  };

  const handleApproveSettlement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settleDriver) return;
    setBusyKey('settle');
    try {
      await api.adminApproveSettlement({
        driver_id: settleDriver.driver_id,
        amount_inr: Number(settleAmount),
        notes: settleNotes
      });
      notify('success', 'Commission settlement approved and recorded in ledger.');
      setSettleDriver(null);
      await loadAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Settlement failed.');
    } finally {
      setBusyKey('');
    }
  };

  const handleSaveZone = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyKey('save-zone');
    try {
      await api.adminSaveZone({
        zone_id: zoneId,
        zone_name: zoneName,
        base_fare_inr: Number(zoneBaseFare),
        per_km_inr: Number(zonePerKm),
        commission_pct: Number(zoneCommPct),
        is_active: true
      });
      notify('success', 'Zone fare card saved.');
      setZoneName('');
      await loadAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save zone.');
    } finally {
      setBusyKey('');
    }
  };

  const handleSaveLandmark = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyKey('save-lmk');
    try {
      await api.adminSaveLandmark({
        zone_id: lmkZone,
        name_en: lmkNameEn,
        name_bn: lmkNameBn || lmkNameEn,
        category: 'HUB',
        distance_anchor_km: Number(lmkDist),
        is_popular: false,
        is_active: true
      });
      notify('success', 'Landmark added.');
      setLmkNameEn('');
      setLmkNameBn('');
      await loadAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save landmark.');
    } finally {
      setBusyKey('');
    }
  };

  const handleLoadPackageForEdit = (pkg: PackageItem) => {
    setEditingPkgId(pkg.package_id);
    setPkgTitle(pkg.title);
    setPkgTitleBn(pkg.title_bn || pkg.title);
    setPkgZone(pkg.zone_id);
    setPkgType(pkg.service_type);
    setPkgHours(String(pkg.duration_hours));
    setPkgDist(String(pkg.distance_km_est));
    setPkgFare(String(pkg.fixed_fare_inr));
    setPkgDesc(pkg.short_desc);
    setPkgItinerary(pkg.itinerary.join(', '));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify('info', `Editing package: ${pkg.title}`);
  };

  const handleResetPackageForm = () => {
    setEditingPkgId('');
    setPkgTitle('');
    setPkgTitleBn('');
    setPkgDesc('');
    setPkgItinerary('');
    setPkgHours('3');
    setPkgDist('14');
    setPkgFare('350');
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyKey('save-pkg');
    try {
      await api.adminSavePackage({
        package_id: editingPkgId || undefined,
        zone_id: pkgZone,
        service_type: pkgType,
        title: pkgTitle,
        title_bn: pkgTitleBn || pkgTitle,
        short_desc: pkgDesc,
        short_desc_bn: pkgDesc,
        itinerary: pkgItinerary.split(',').map((s) => s.trim()).filter(Boolean),
        duration_hours: Number(pkgHours),
        distance_km_est: Number(pkgDist),
        fixed_fare_inr: Number(pkgFare),
        max_passengers: 4,
        inclusions: 'Electric toto & verified local driver',
        is_active: true
      });
      notify('success', editingPkgId ? 'Tourist package updated!' : 'Tourist package created!');
      handleResetPackageForm();
      await loadAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save package.');
    } finally {
      setBusyKey('');
    }
  };

  const handleUpdateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTicket) return;
    setBusyKey('ticket');
    try {
      await api.adminUpdateTicket({
        ticket_id: editTicket.ticket_id,
        status: ticketStatus,
        admin_notes: ticketNotes
      });
      notify('success', 'Support ticket updated.');
      setEditTicket(null);
      await loadAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update ticket.');
    } finally {
      setBusyKey('');
    }
  };

  const handleRunAutomation = async (
    cmd: 'BACKUP_NOW' | 'INSTALL_TRIGGERS' | 'RUN_OFFER_SWEEP' | 'RUN_REMINDER_SWEEP'
  ) => {
    setBusyKey(`auto-${cmd}`);
    try {
      const res = await api.adminRunAutomationAction(cmd);
      notify('success', `${cmd} completed: ${JSON.stringify(res)}`);
      await loadAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Automation command failed.');
    } finally {
      setBusyKey('');
    }
  };

  const dispatchBookings = useMemo(() => {
    if (!data) return [];
    return data.bookings.filter((b) => {
      if (dispatchFilter === 'NEEDS_ACTION') {
        return ['MANUAL_DISPATCH_REQUIRED', 'PENDING_DISPATCH', 'OFFERED'].includes(b.status);
      }
      if (dispatchFilter === 'ACTIVE') {
        return ['CONFIRMED', 'EN_ROUTE', 'DRIVER_ARRIVED', 'IN_PROGRESS'].includes(b.status);
      }
      return b.status === 'CANCELLED';
    });
  }, [data, dispatchFilter]);

  const filteredBookings = useMemo(() => {
    if (!data) return [];
    const q = bookingSearch.trim().toLowerCase();
    return data.bookings.filter((b) => {
      if (bookingStatusFilter !== 'ALL' && b.status !== bookingStatusFilter) return false;
      if (!q) return true;
      return (
        b.booking_id.toLowerCase().includes(q) ||
        b.passenger_name.toLowerCase().includes(q) ||
        b.pickup_location.toLowerCase().includes(q) ||
        b.drop_location.toLowerCase().includes(q)
      );
    });
  }, [data, bookingSearch, bookingStatusFilter]);

  const pagedBookings = filteredBookings.slice((bookingPage - 1) * 10, bookingPage * 10);

  return (
    <AdminShell
      navItems={navItems}
      activeModule={activeModule}
      onSelectModule={(id) => setActiveModule(id as AdminModule)}
      title={activeModuleLabel}
      headerActions={
        <Button size="sm" variant="outline" onClick={loadAdminData} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      }
    >
      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} onRetry={loadAdminData} />
        </div>
      )}

      {loading && !data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      ) : data ? (
        <>
          {/* 1. OVERVIEW (WITH DETERMINISTIC RIDEZUVO-STYLE SPARKLINES) */}
          {activeModule === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <Card className="p-5 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-slate-500">Total Bookings</span>
                      <p className="text-3xl font-extrabold text-charcoal rr-tabular mt-1">{data.kpis.totalBookings}</p>
                    </div>
                    <SparklineSvg points={trendBookingPoints} color="#174D3A" />
                  </div>
                  <p className="text-xs text-slate-500 mt-3 pt-2 border-t border-slate-100">
                    {data.kpis.completedRides} completed • {data.kpis.activeRides} active
                  </p>
                </Card>

                <Card className="p-5 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-slate-500">Gross Ride Volume</span>
                      <p className="text-3xl font-extrabold text-forest-700 rr-tabular mt-1">
                        ₹{data.kpis.grossRevenueInr}
                      </p>
                    </div>
                    <SparklineSvg points={trendRevenuePoints} color="#23845A" />
                  </div>
                  <p className="text-xs text-slate-500 mt-3 pt-2 border-t border-slate-100">
                    Settled Cash / Direct UPI rides
                  </p>
                </Card>

                <Card className="p-5 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-slate-500">Platform Commission</span>
                      <p className="text-3xl font-extrabold text-charcoal rr-tabular mt-1">
                        ₹{data.kpis.platformCommissionInr}
                      </p>
                    </div>
                    <SparklineSvg points={trendRevenuePoints.map((r) => Math.round(r * 0.12))} color="#F2A541" />
                  </div>
                  <p className="text-xs text-slate-500 mt-3 pt-2 border-t border-slate-100">
                    Deterministic fee ledger
                  </p>
                </Card>

                <Card className="p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-500">Verified Toto Fleet</span>
                    <p className="text-3xl font-extrabold text-brandSuccess rr-tabular mt-1">
                      {data.kpis.onlineDrivers} <span className="text-base text-slate-400">/ {data.kpis.verifiedDrivers}</span>
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 mt-3 pt-2 border-t border-slate-100">
                    Online now / Total verified drivers
                  </p>
                </Card>
              </div>

              {/* Action Alert Chips */}
              <div className="flex flex-wrap gap-3">
                <Button size="sm" variant={data.kpis.manualDispatchQueue > 0 ? 'amber' : 'outline'} onClick={() => setActiveModule('dispatch')}>
                  Manual Dispatch Queue: {data.kpis.manualDispatchQueue}
                </Button>
                <Button size="sm" variant={data.kpis.pendingKyc > 0 ? 'amber' : 'outline'} onClick={() => setActiveModule('drivers')}>
                  Pending Driver KYC: {data.kpis.pendingKyc}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setActiveModule('support')}>
                  Open Support Tickets: {data.kpis.openSupportTickets}
                </Button>
                <Badge tone="neutral">MailApp Daily Quota Left: {data.kpis.mailQuotaRemaining}</Badge>
              </div>

              {/* 7-Day Real Activity Trend Chart */}
              <Card className="p-5">
                <h2 className="text-base font-extrabold text-charcoal mb-4">7-Day Bookings Activity</h2>
                <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
                  {data.analytics.trend7Days.map((day) => {
                    const maxCount = Math.max(1, ...data.analytics.trend7Days.map((d) => d.bookings));
                    const pct = Math.max(8, Math.round((day.bookings / maxCount) * 100));
                    return (
                      <div key={day.date} className="flex flex-col items-center justify-end h-full gap-1.5">
                        <span className="text-xs font-bold text-forest-700 rr-tabular">{day.bookings}</span>
                        <div className="w-full max-w-[40px] bg-mint rounded-t-lg overflow-hidden flex items-end h-24">
                          <div
                            style={{ height: `${pct}%` }}
                            className="w-full bg-forest-700 rounded-t-lg transition-all"
                          />
                        </div>
                        <span className="text-[11px] text-slate-500">{day.label}</span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}

          {/* 2. LIVE DISPATCH CONSOLE */}
          {activeModule === 'dispatch' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200">
                    {(
                      [
                        ['NEEDS_ACTION', 'Incoming & Unassigned'],
                        ['ACTIVE', 'Confirmed & Ongoing'],
                        ['CANCELLED', 'Cancelled']
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDispatchFilter(key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          dispatchFilter === key ? 'bg-forest-700 text-white' : 'text-slate-600'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {dispatchBookings.length === 0 ? (
                  <EmptyState
                    icon={<Radio className="h-6 w-6" />}
                    title="Dispatch Queue Clear"
                    description="No bookings match this dispatch filter right now."
                  />
                ) : (
                  <div className="space-y-3">
                    {dispatchBookings.map((b) => (
                      <Card key={b.booking_id} className="p-4 sm:p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-forest-700 font-mono">{b.booking_id}</span>
                            <StatusBadge status={b.status} />
                            <Badge tone="neutral">{b.service_type}</Badge>
                          </div>
                          <span className="text-lg font-extrabold text-charcoal rr-tabular">
                            ₹{b.fare_inr}{' '}
                            <span className="text-[11px] font-normal text-slate-500">
                              ({b.is_fare_confirmed ? 'Confirmed' : 'Est.'})
                            </span>
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                          <p><strong>Pickup:</strong> {b.pickup_location}</p>
                          <p><strong>Drop:</strong> {b.drop_location}</p>
                          <p><strong>Passenger:</strong> {b.passenger_name} ({b.passenger_phone || 'N/A'})</p>
                          <p><strong>Time:</strong> {new Date(b.pickup_datetime).toLocaleString()}</p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          <span className="text-xs text-slate-500">
                            {b.driver_name
                              ? `Assigned: ${b.driver_name} (${b.driver_phone})`
                              : b.offered_driver_name
                              ? `Offered to: ${b.offered_driver_name}`
                              : 'Unassigned — needs manual dispatch'}
                          </span>

                          <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              loading={busyKey === `wa-${b.booking_id}`}
                              onClick={() => handleDraftWhatsApp(b.booking_id)}
                            >
                              <MessageCircle className="h-3.5 w-3.5" /> Draft EN/BN Msg
                            </Button>
                            {b.status !== 'CANCELLED' && b.status !== 'COMPLETED' && (
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => {
                                  setAssignModalBooking(b);
                                  setAssignDriverId(b.driver_id || data.drivers.find((d) => d.verification_status === 'VERIFIED')?.driver_id || '');
                                  setAssignFareInr(String(b.fare_inr));
                                }}
                              >
                                {b.driver_id ? 'Reassign Driver' : 'Assign Driver'}
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Verified Fleet Supply */}
              <Card className="xl:col-span-4 p-4 sm:p-5 space-y-3">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-600">
                  Verified Fleet Supply ({data.kpis.verifiedDrivers})
                </h2>
                <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                  {data.drivers.filter((d) => d.verification_status === 'VERIFIED').length === 0 ? (
                    <p className="text-xs text-slate-500">No verified drivers yet. Approve drivers in Drivers & KYC.</p>
                  ) : (
                    data.drivers
                      .filter((d) => d.verification_status === 'VERIFIED')
                      .map((drv) => (
                        <div key={drv.driver_id} className="rounded-xl bg-ivory p-3 border border-slate-200 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-charcoal">{drv.full_name}</span>
                            <StatusBadge status={drv.availability} />
                          </div>
                          <p className="text-slate-600">
                            {drv.toto_reg_no} • {drv.zone_id} • {drv.seating_capacity} seats
                          </p>
                          <p className="text-slate-500">Phone: +91-{drv.phone}</p>
                        </div>
                      ))
                  )}
                </div>
              </Card>
            </div>
          )}

          {/* 3. DRIVERS & KYC */}
          {activeModule === 'drivers' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {['ALL', 'PENDING_REVIEW', 'VERIFIED', 'REJECTED', 'SUSPENDED'].map((st) => (
                  <Button
                    key={st}
                    size="sm"
                    variant={kycFilter === st ? 'primary' : 'outline'}
                    onClick={() => setKycFilter(st)}
                  >
                    {st}
                  </Button>
                ))}
              </div>

              {data.drivers.filter((d) => kycFilter === 'ALL' || d.verification_status === kycFilter).length === 0 ? (
                <EmptyState
                  icon={<Car className="h-6 w-6" />}
                  title="No Drivers Found"
                  description="Drivers who register via Driver Onboarding will appear here for KYC review."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.drivers
                    .filter((d) => kycFilter === 'ALL' || d.verification_status === kycFilter)
                    .map((drv) => (
                      <Card key={drv.driver_id} className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-extrabold text-charcoal">{drv.full_name}</h3>
                            <p className="text-xs text-slate-500">
                              {drv.driver_id} • {drv.toto_reg_no} • +91-{drv.phone}
                            </p>
                          </div>
                          <StatusBadge status={drv.verification_status} />
                        </div>

                        <div className="text-xs text-slate-600 space-y-1">
                          <p><strong>Zone:</strong> {drv.zone_id} | <strong>Permit/ID:</strong> {drv.license_or_id_no}</p>
                          <p><strong>Rides:</strong> {drv.completed_rides} | <strong>Commission Due:</strong> ₹{drv.wallet_commission_due}</p>
                          <p><strong>Uploaded Docs:</strong> {drv.docs.length}</p>
                        </div>

                        {drv.docs.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {drv.docs.map((doc) => (
                              <a
                                key={doc.file_id}
                                href={doc.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1 rounded-lg bg-ivory border border-slate-200 text-[11px] font-semibold text-forest-700 hover:underline"
                              >
                                {doc.doc_type} ↗
                              </a>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                          {drv.verification_status !== 'VERIFIED' && (
                            <Button
                              size="sm"
                              variant="primary"
                              loading={busyKey === `verify-${drv.driver_id}`}
                              onClick={() => handleVerifyDriver(drv.driver_id, 'VERIFIED')}
                            >
                              <ShieldCheck className="h-4 w-4" /> Approve & Verify
                            </Button>
                          )}
                          {drv.verification_status === 'PENDING_REVIEW' && (
                            <Button
                              size="sm"
                              variant="danger"
                              loading={busyKey === `verify-${drv.driver_id}`}
                              onClick={() => handleVerifyDriver(drv.driver_id, 'REJECTED')}
                            >
                              Reject
                            </Button>
                          )}
                          {drv.verification_status === 'VERIFIED' && (
                            <Button
                              size="sm"
                              variant="outline"
                              loading={busyKey === `verify-${drv.driver_id}`}
                              onClick={() => handleVerifyDriver(drv.driver_id, 'SUSPENDED')}
                            >
                              Suspend Driver
                            </Button>
                          )}
                        </div>
                      </Card>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* 4. PASSENGERS */}
          {activeModule === 'passengers' && (
            <Card className="p-5 overflow-x-auto">
              <h2 className="text-base font-extrabold text-charcoal mb-4">
                Registered Passengers ({data.passengers.length})
              </h2>
              {data.passengers.length === 0 ? (
                <p className="text-sm text-slate-500">No passengers registered yet.</p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Phone</th>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Referral Code</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.passengers.map((p) => (
                      <tr key={p.user_id}>
                        <td className="py-2.5 pr-4 font-bold">{p.full_name}</td>
                        <td className="py-2.5 pr-4">{p.phone}</td>
                        <td className="py-2.5 pr-4 text-xs text-slate-600">{p.email}</td>
                        <td className="py-2.5 pr-4 font-mono text-xs">{p.referral_code}</td>
                        <td className="py-2.5 pr-4"><StatusBadge status={p.status} /></td>
                        <td className="py-2.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              const next = p.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
                              await api.adminUpdateUserStatus({ user_id: p.user_id, status: next });
                              notify('success', `User updated to ${next}`);
                              await loadAdminData();
                            }}
                          >
                            {p.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          )}

          {/* 5. BOOKINGS */}
          {activeModule === 'bookings' && (
            <Card className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  placeholder="Search Booking ID, Passenger, Landmark..."
                  value={bookingSearch}
                  onChange={(e) => {
                    setBookingSearch(e.target.value);
                    setBookingPage(1);
                  }}
                />
                <Select
                  value={bookingStatusFilter}
                  onChange={(e) => {
                    setBookingStatusFilter(e.target.value);
                    setBookingPage(1);
                  }}
                  className="sm:max-w-[220px]"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="OFFERED">Offered</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="MANUAL_DISPATCH_REQUIRED">Manual Dispatch</option>
                </Select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2 pr-3">ID</th>
                      <th className="py-2 pr-3">Passenger</th>
                      <th className="py-2 pr-3">Route</th>
                      <th className="py-2 pr-3">Driver</th>
                      <th className="py-2 pr-3">Fare</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pagedBookings.map((b) => (
                      <tr key={b.booking_id}>
                        <td className="py-2.5 pr-3 font-bold text-forest-700 font-mono text-xs">{b.booking_id}</td>
                        <td className="py-2.5 pr-3 text-xs">{b.passenger_name}</td>
                        <td className="py-2.5 pr-3 text-xs">{b.pickup_location} → {b.drop_location}</td>
                        <td className="py-2.5 pr-3 text-xs">{b.driver_name || '—'}</td>
                        <td className="py-2.5 pr-3 font-bold rr-tabular">₹{b.fare_inr}</td>
                        <td className="py-2.5"><StatusBadge status={b.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <PaginationControls
                page={bookingPage}
                totalItems={filteredBookings.length}
                pageSize={10}
                onPageChange={setBookingPage}
              />
            </Card>
          )}

          {/* 6. FARES & ZONES */}
          {activeModule === 'fares' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-5 space-y-4">
                <h2 className="text-base font-extrabold text-charcoal">Zones & Rate Cards</h2>
                <div className="space-y-2 text-xs">
                  {data.zones.map((z) => (
                    <div key={z.zone_id} className="p-3 rounded-xl bg-ivory flex justify-between items-center">
                      <div>
                        <p className="font-bold text-charcoal">{z.zone_name} ({z.zone_id})</p>
                        <p className="text-slate-500">Base ₹{z.base_fare_inr} • ₹{z.per_km_inr}/km • {z.commission_pct}% fee</p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setZoneId(z.zone_id);
                          setZoneName(z.zone_name);
                          setZoneBaseFare(String(z.base_fare_inr));
                          setZonePerKm(String(z.per_km_inr));
                          setZoneCommPct(String(z.commission_pct));
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSaveZone} className="space-y-3 pt-3 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase text-slate-500">Create / Update Zone</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <Input label="Zone ID" value={zoneId} onChange={(e) => setZoneId(e.target.value)} required />
                    <Input label="Zone Name" value={zoneName} onChange={(e) => setZoneName(e.target.value)} required />
                    <Input label="Base Fare (₹)" value={zoneBaseFare} onChange={(e) => setZoneBaseFare(e.target.value)} required />
                    <Input label="Per Km (₹)" value={zonePerKm} onChange={(e) => setZonePerKm(e.target.value)} required />
                    <Input label="Commission (%)" value={zoneCommPct} onChange={(e) => setZoneCommPct(e.target.value)} required />
                  </div>
                  <Button type="submit" size="sm" loading={busyKey === 'save-zone'}>
                    Save Zone Rates
                  </Button>
                </form>
              </Card>

              <Card className="p-5 space-y-4">
                <h2 className="text-base font-extrabold text-charcoal">Landmarks ({data.landmarks.length})</h2>
                <div className="space-y-1.5 max-h-60 overflow-y-auto text-xs">
                  {data.landmarks.map((l) => (
                    <div key={l.landmark_id} className="p-2.5 rounded-lg bg-ivory flex justify-between">
                      <span><strong>{l.name_en}</strong> ({l.zone_id})</span>
                      <span className="text-slate-500">{l.distance_anchor_km} km anchor</span>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSaveLandmark} className="space-y-3 pt-3 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase text-slate-500">Add Landmark</h3>
                  <Select label="Zone" value={lmkZone} onChange={(e) => setLmkZone(e.target.value)}>
                    {data.zones.map((z) => (
                      <option key={z.zone_id} value={z.zone_id}>{z.zone_name}</option>
                    ))}
                  </Select>
                  <Input label="Name (English)" value={lmkNameEn} onChange={(e) => setLmkNameEn(e.target.value)} required />
                  <Input label="Name (Bengali)" value={lmkNameBn} onChange={(e) => setLmkNameBn(e.target.value)} />
                  <Input label="Distance Anchor (km)" value={lmkDist} onChange={(e) => setLmkDist(e.target.value)} required />
                  <Button type="submit" size="sm" loading={busyKey === 'save-lmk'}>
                    Add Landmark
                  </Button>
                </form>
              </Card>
            </div>
          )}

          {/* 7. TOURIST PACKAGES (DEF-07: WITH EDIT CONTROLS) */}
          {activeModule === 'packages' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                <h2 className="text-base font-extrabold text-charcoal mb-2">
                  Active Packages ({data.packages.length})
                </h2>
                {data.packages.map((pkg) => (
                  <Card key={pkg.package_id} className="p-4 flex flex-col sm:flex-row justify-between items-start gap-3">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-charcoal">{pkg.title}</span>
                        <Badge tone="mint">₹{pkg.fixed_fare_inr}</Badge>
                      </div>
                      <p className="text-xs text-slate-500 font-mono">
                        {pkg.package_id} • {pkg.duration_hours} hrs • ~{pkg.distance_km_est} km
                      </p>
                      <p className="text-xs text-slate-600">{pkg.short_desc}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="shrink-0"
                      onClick={() => handleLoadPackageForEdit(pkg)}
                    >
                      <Edit className="h-3.5 w-3.5" /> Edit
                    </Button>
                  </Card>
                ))}
              </div>

              <Card className="lg:col-span-5 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-extrabold text-charcoal">
                    {editingPkgId ? `Edit Package: ${editingPkgId}` : 'Add New Package'}
                  </h2>
                  {editingPkgId && (
                    <button
                      type="button"
                      onClick={handleResetPackageForm}
                      className="text-xs font-bold text-forest-700 hover:underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleSavePackage} className="space-y-3">
                  <Select label="Zone" value={pkgZone} onChange={(e) => setPkgZone(e.target.value)}>
                    {data.zones.map((z) => (
                      <option key={z.zone_id} value={z.zone_id}>{z.zone_name}</option>
                    ))}
                  </Select>
                  <Select label="Service Type" value={pkgType} onChange={(e) => setPkgType(e.target.value as ServiceType)}>
                    <option value="SIGHTSEEING_PACKAGE">Sightseeing Package</option>
                    <option value="FULL_DAY_RESERVATION">Full-Day Reservation</option>
                  </Select>
                  <Input label="Title (English)" value={pkgTitle} onChange={(e) => setPkgTitle(e.target.value)} required />
                  <Input label="Title (Bengali)" value={pkgTitleBn} onChange={(e) => setPkgTitleBn(e.target.value)} />
                  <div className="grid grid-cols-3 gap-2">
                    <Input label="Hours" value={pkgHours} onChange={(e) => setPkgHours(e.target.value)} required />
                    <Input label="Est Km" value={pkgDist} onChange={(e) => setPkgDist(e.target.value)} required />
                    <Input label="Fare (₹)" value={pkgFare} onChange={(e) => setPkgFare(e.target.value)} required />
                  </div>
                  <Input label="Short Description" value={pkgDesc} onChange={(e) => setPkgDesc(e.target.value)} required />
                  <Input
                    label="Itinerary Stops (comma-separated)"
                    placeholder="Station, Chupi Char, Ferry Ghat"
                    value={pkgItinerary}
                    onChange={(e) => setPkgItinerary(e.target.value)}
                  />
                  <Button type="submit" fullWidth loading={busyKey === 'save-pkg'}>
                    {editingPkgId ? 'Update Package' : 'Save Package'}
                  </Button>
                </form>
              </Card>
            </div>
          )}

          {/* 8. PARTNERS & QR */}
          {activeModule === 'partners' && (
            <Card className="p-5 overflow-x-auto">
              <h2 className="text-base font-extrabold text-charcoal mb-4">
                Hotel & B2B Partners ({data.partners.length})
              </h2>
              {data.partners.length === 0 ? (
                <p className="text-sm text-slate-500">No hotel partners registered yet.</p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2 pr-4">Hotel / Business</th>
                      <th className="py-2 pr-4">QR Code</th>
                      <th className="py-2 pr-4">Bookings</th>
                      <th className="py-2 pr-4">Commission</th>
                      <th className="py-2">Reception QR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.partners.map((pt) => (
                      <tr key={pt.user_id}>
                        <td className="py-3 pr-4 font-bold">{pt.hotel_name || pt.full_name}</td>
                        <td className="py-3 pr-4 font-mono text-xs">{pt.partner_qr_code}</td>
                        <td className="py-3 pr-4">{pt.bookings_count}</td>
                        <td className="py-3 pr-4 font-bold text-brandSuccess rr-tabular">₹{pt.commission_earned_inr}</td>
                        <td className="py-3">
                          <Button size="sm" variant="outline" onClick={() => setQrPartner(pt)}>
                            View QR
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          )}

          {/* 9. COMMISSIONS & SETTLEMENTS */}
          {activeModule === 'commissions' && (
            <div className="space-y-6">
              <Card className="p-5">
                <h2 className="text-base font-extrabold text-charcoal mb-3">
                  Driver Commission Dues (Human Settlement Approval)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.drivers.map((drv) => (
                    <div key={drv.driver_id} className="p-4 rounded-xl bg-ivory flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-sm text-charcoal">{drv.full_name}</p>
                        <p className="text-xs text-slate-500">{drv.toto_reg_no} • Pass: {drv.subscription_plan}</p>
                      </div>
                      <div className="text-right flex items-center gap-3">
                        <div>
                          <span className="text-xs text-slate-500 block">Due</span>
                          <span className="font-extrabold text-base rr-tabular">₹{drv.wallet_commission_due}</span>
                        </div>
                        {drv.wallet_commission_due > 0 && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setSettleDriver(drv);
                              setSettleAmount(String(drv.wallet_commission_due));
                              setSettleNotes('Cash/UPI settlement confirmed by Admin');
                            }}
                          >
                            Settle
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5 overflow-x-auto">
                <h2 className="text-base font-extrabold text-charcoal mb-3">
                  Transactions Ledger ({data.ledger.length})
                </h2>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 uppercase text-slate-500">
                      <th className="py-2 pr-3">TXN ID</th>
                      <th className="py-2 pr-3">Type</th>
                      <th className="py-2 pr-3">Driver</th>
                      <th className="py-2 pr-3">Gross</th>
                      <th className="py-2 pr-3">Platform Fee</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.ledger.map((txn) => (
                      <tr key={txn.txn_id}>
                        <td className="py-2.5 pr-3 font-mono">{txn.txn_id}</td>
                        <td className="py-2.5 pr-3 font-bold">{txn.txn_type}</td>
                        <td className="py-2.5 pr-3">{txn.driver_id}</td>
                        <td className="py-2.5 pr-3 rr-tabular">₹{txn.gross_amount_inr}</td>
                        <td className="py-2.5 pr-3 rr-tabular">₹{txn.platform_fee_inr}</td>
                        <td className="py-2.5 pr-3"><StatusBadge status={txn.settlement_status} /></td>
                        <td className="py-2.5">
                          {txn.txn_type === 'SUBSCRIPTION_FEE' && txn.settlement_status === 'PENDING_APPROVAL' && (
                            <Button
                              size="sm"
                              onClick={async () => {
                                const plan = txn.notes.includes('MONTHLY') ? 'MONTHLY_PASS' : 'WEEKLY_PASS';
                                await api.adminActivateDriverPass({
                                  txn_id: txn.txn_id,
                                  driver_id: txn.driver_id,
                                  plan
                                });
                                notify('success', 'Driver pass activated!');
                                await loadAdminData();
                              }}
                            >
                              Activate Pass
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </div>
          )}

          {/* 10. ANALYTICS & AI BRIEF */}
          {activeModule === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-5 space-y-3">
                  <h2 className="text-base font-extrabold text-charcoal">Demand by Zone</h2>
                  {Object.keys(data.analytics.zoneDemand).length === 0 ? (
                    <p className="text-xs text-slate-500">No zone bookings recorded yet.</p>
                  ) : (
                    Object.entries(data.analytics.zoneDemand).map(([z, count]) => (
                      <div key={z} className="flex justify-between text-sm bg-ivory px-3 py-2 rounded-lg">
                        <span className="font-semibold">{z}</span>
                        <span className="font-extrabold text-forest-700 rr-tabular">{count} rides</span>
                      </div>
                    ))
                  )}
                </Card>

                <Card className="p-5 space-y-3">
                  <h2 className="text-base font-extrabold text-charcoal">60–90 Day Retention & Service Mix</h2>
                  <p className="text-xs text-slate-600">
                    Repeat Passengers: <strong>{data.kpis.repeatPassengers}</strong> • Total Passengers:{' '}
                    <strong>{data.kpis.totalPassengers}</strong>
                  </p>
                  {Object.entries(data.analytics.serviceDemand).map(([svc, count]) => (
                    <div key={svc} className="flex justify-between text-xs bg-ivory px-3 py-2 rounded-lg">
                      <span className="font-semibold">{svc}</span>
                      <span className="font-bold rr-tabular">{count}</span>
                    </div>
                  ))}
                </Card>
              </div>

              <Card className="p-5 bg-forest-50 border-forest-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-charcoal flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-forest-700" /> AI Operations & Demand Brief
                  </h2>
                  <Button
                    size="sm"
                    loading={busyKey === 'ai-brief'}
                    onClick={async () => {
                      setBusyKey('ai-brief');
                      try {
                        const res = await api.generateAdminOperationsBrief();
                        setAiBrief(res);
                      } catch (err) {
                        notify('error', err instanceof Error ? err.message : 'Brief failed.');
                      } finally {
                        setBusyKey('');
                      }
                    }}
                  >
                    Generate Operations Brief
                  </Button>
                </div>
                {aiBrief && (
                  <div className="rounded-xl bg-white p-4 border border-forest-200 text-sm whitespace-pre-line">
                    <Badge tone="neutral" className="mb-2">{aiBrief.provider}</Badge>
                    <p>{aiBrief.brief}</p>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* 11. SUPPORT */}
          {activeModule === 'support' && (
            <Card className="p-5 space-y-3">
              <h2 className="text-base font-extrabold text-charcoal">
                Support & Partner Enquiries ({data.tickets.length})
              </h2>
              {data.tickets.length === 0 ? (
                <p className="text-sm text-slate-500">No support tickets or partner enquiries yet.</p>
              ) : (
                data.tickets.map((tkt) => (
                  <div key={tkt.ticket_id} className="p-4 rounded-xl bg-ivory flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 text-xs sm:text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-forest-700">{tkt.ticket_id}</span>
                        <StatusBadge status={tkt.status} />
                        <Badge tone="neutral">{tkt.category}</Badge>
                      </div>
                      <p className="font-bold text-charcoal">{tkt.subject}</p>
                      <p className="text-slate-600">{tkt.message}</p>
                      <p className="text-xs text-slate-500">
                        From: {tkt.contact_name} ({tkt.contact_phone_or_email})
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditTicket(tkt);
                        setTicketStatus(tkt.status);
                        setTicketNotes(tkt.admin_notes || '');
                      }}
                    >
                      Update
                    </Button>
                  </div>
                ))
              )}
            </Card>
          )}

          {/* 12. SETTINGS, AUTOMATION & AUDIT LOGS */}
          {activeModule === 'settings' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-5 space-y-3">
                  <h2 className="text-base font-extrabold text-charcoal">Business Settings</h2>
                  {Object.entries(settingsDraft).map(([k, v]) => (
                    <div key={k} className="flex items-end gap-2">
                      <Input
                        label={k}
                        value={v}
                        onChange={(e) => setSettingsDraft((prev) => ({ ...prev, [k]: e.target.value }))}
                      />
                      <Button
                        size="sm"
                        onClick={async () => {
                          await api.adminUpdateSetting({ setting_key: k, setting_value: settingsDraft[k] });
                          notify('success', `Saved ${k}`);
                        }}
                      >
                        Save
                      </Button>
                    </div>
                  ))}
                </Card>

                <Card className="p-5 space-y-4">
                  <h2 className="text-base font-extrabold text-charcoal flex items-center gap-2">
                    <Activity className="h-5 w-5 text-forest-700" /> Automation & Backup Controls
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Button
                      variant="primary"
                      loading={busyKey === 'auto-BACKUP_NOW'}
                      onClick={() => handleRunAutomation('BACKUP_NOW')}
                    >
                      <DatabaseBackup className="h-4 w-4" /> Backup Sheet Now
                    </Button>
                    <Button
                      variant="secondary"
                      loading={busyKey === 'auto-INSTALL_TRIGGERS'}
                      onClick={() => handleRunAutomation('INSTALL_TRIGGERS')}
                    >
                      <CheckCircle2 className="h-4 w-4" /> Install Time Triggers
                    </Button>
                    <Button
                      variant="outline"
                      loading={busyKey === 'auto-RUN_OFFER_SWEEP'}
                      onClick={() => handleRunAutomation('RUN_OFFER_SWEEP')}
                    >
                      Run Offer Timeout Sweep
                    </Button>
                    <Button
                      variant="outline"
                      loading={busyKey === 'auto-RUN_REMINDER_SWEEP'}
                      onClick={() => handleRunAutomation('RUN_REMINDER_SWEEP')}
                    >
                      Run Reminder Sweep
                    </Button>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">
                      Recent Automation Logs
                    </h3>
                    <div className="max-h-48 overflow-y-auto space-y-1.5 text-xs">
                      {data.automationLogs.slice(0, 15).map((log) => (
                        <div key={log.run_id} className="p-2 rounded-lg bg-ivory flex justify-between gap-2">
                          <span><strong>{log.job_name}</strong>: {log.message}</span>
                          <Badge tone={log.status === 'ERROR' ? 'danger' : 'success'}>{log.status}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </div>

              <Card className="p-5">
                <h2 className="text-base font-extrabold text-charcoal mb-3">
                  Immutable Audit Trail ({data.auditLogs.length})
                </h2>
                <div className="max-h-64 overflow-y-auto space-y-1.5 text-xs">
                  {data.auditLogs.slice(0, 30).map((a) => (
                    <div key={a.log_id} className="p-2.5 rounded-lg bg-ivory flex flex-wrap justify-between gap-2">
                      <span>
                        <strong>{a.action}</strong> on {a.target_entity} ({a.target_id}) by {a.actor_role}
                      </span>
                      <span className="text-slate-500">{new Date(a.created_at).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </>
      ) : null}

      {/* Manual Driver Assign Modal */}
      <Modal
        open={Boolean(assignModalBooking)}
        onClose={() => setAssignModalBooking(null)}
        title={`Dispatch Booking ${assignModalBooking?.booking_id || ''}`}
      >
        <form onSubmit={handleManualAssign} className="space-y-4">
          <Select
            label="Select Verified Driver"
            value={assignDriverId}
            onChange={(e) => setAssignDriverId(e.target.value)}
            required
          >
            <option value="">-- Choose Driver --</option>
            {(data?.drivers || [])
              .filter((d) => d.verification_status === 'VERIFIED')
              .map((d) => (
                <option key={d.driver_id} value={d.driver_id}>
                  {d.full_name} ({d.toto_reg_no} • {d.availability} • {d.zone_id})
                </option>
              ))}
          </Select>
          <Input
            type="number"
            label="Confirmed Fare (₹)"
            value={assignFareInr}
            onChange={(e) => setAssignFareInr(e.target.value)}
            required
          />
          <Button type="submit" fullWidth loading={busyKey === 'assign'}>
            Confirm & Notify Passenger + Driver
          </Button>
        </form>
      </Modal>

      {/* Bilingual WhatsApp Draft Modal */}
      <Modal
        open={waModalOpen}
        onClose={() => setWaModalOpen(false)}
        title="Bilingual Dispatch Message (EN + বাংলা)"
      >
        <div className="space-y-4">
          <textarea
            rows={6}
            value={waDraftText}
            onChange={(e) => setWaDraftText(e.target.value)}
            className="w-full rounded-xl border border-slate-300 p-3 text-sm"
          />
          <a
            href={`https://wa.me/?text=${encodeURIComponent(waDraftText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] w-full rounded-xl bg-forest-700 text-white font-bold text-sm flex items-center justify-center gap-2"
          >
            <MessageCircle className="h-4 w-4" /> Open in WhatsApp
          </a>
        </div>
      </Modal>

      {/* Settlement Approval Modal */}
      <Modal
        open={Boolean(settleDriver)}
        onClose={() => setSettleDriver(null)}
        title={`Approve Settlement: ${settleDriver?.full_name || ''}`}
      >
        <form onSubmit={handleApproveSettlement} className="space-y-4">
          <Input
            type="number"
            label="Amount Received (₹)"
            value={settleAmount}
            onChange={(e) => setSettleAmount(e.target.value)}
            required
          />
          <Input
            label="Notes"
            value={settleNotes}
            onChange={(e) => setSettleNotes(e.target.value)}
          />
          <Button type="submit" fullWidth loading={busyKey === 'settle'}>
            Approve & Record Settlement
          </Button>
        </form>
      </Modal>

      {/* Partner QR Modal */}
      <Modal
        open={Boolean(qrPartner)}
        onClose={() => setQrPartner(null)}
        title={qrPartner?.hotel_name || 'Partner QR'}
      >
        {qrPartner && (
          <div className="text-center space-y-4">
            <div className="inline-block p-4 bg-white rounded-2xl border-2 border-forest-700">
              <QRCodeSVG
                value={
                  qrPartner.qr_booking_url.startsWith('http')
                    ? qrPartner.qr_booking_url
                    : `${window.location.href.split('#')[0]}#/?hotel=${encodeURIComponent(qrPartner.partner_qr_code)}`
                }
                size={180}
                fgColor="#174D3A"
              />
            </div>
            <p className="text-xs font-mono text-slate-600">{qrPartner.partner_qr_code}</p>
          </div>
        )}
      </Modal>

      {/* Support Ticket Update Modal */}
      <Modal
        open={Boolean(editTicket)}
        onClose={() => setEditTicket(null)}
        title={`Update Ticket ${editTicket?.ticket_id || ''}`}
      >
        <form onSubmit={handleUpdateTicket} className="space-y-4">
          <Select label="Status" value={ticketStatus} onChange={(e) => setTicketStatus(e.target.value)}>
            <option value="OPEN">OPEN</option>
            <option value="IN_REVIEW">IN_REVIEW</option>
            <option value="RESOLVED">RESOLVED</option>
          </Select>
          <Input label="Admin Notes" value={ticketNotes} onChange={(e) => setTicketNotes(e.target.value)} />
          <Button type="submit" fullWidth loading={busyKey === 'ticket'}>
            Save Ticket Status
          </Button>
        </form>
      </Modal>
    </AdminShell>
  );
};
