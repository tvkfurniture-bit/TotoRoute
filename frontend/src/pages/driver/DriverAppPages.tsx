import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Car,
  CheckCircle2,
  FileUp,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RefreshCw,
  ShieldCheck,
  Star
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { BookingStatus, DriverBookingItem, DriverDashboardData, DriverDoc } from '../../types';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Input,
  Select,
  SkeletonCard,
  StatusBadge
} from '../../components/ui/Primitives';
import { DriverShell, DriverTab } from '../../components/layout/Layout';

export const DriverAppPages: React.FC = () => {
  const { t, publicData, notify, refreshMe } = useApp();
  const [activeTab, setActiveTab] = useState<DriverTab>('home');

  const [data, setData] = useState<DriverDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyAction, setBusyAction] = useState('');

  // Profile / Schedule form
  const [zoneId, setZoneId] = useState('');
  const [scheduleNotes, setScheduleNotes] = useState('');
  const [languages, setLanguages] = useState('');
  const [docType, setDocType] = useState<'ID_PROOF' | 'TOTO_PERMIT' | 'VEHICLE_PHOTO' | 'DRIVER_PHOTO'>('ID_PROOF');
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getDriverDashboard();
      setData(res);
      setZoneId(res.driver.zone_id);
      setScheduleNotes(res.driver.schedule_notes || '06:00 AM - 09:00 PM');
      setLanguages(res.driver.languages || 'Bengali');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load driver dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleAvailability = async () => {
    if (!data) return;
    const next = data.driver.availability === 'ONLINE' ? 'OFFLINE' : 'ONLINE';
    setBusyAction('availability');
    try {
      await api.toggleAvailability(next);
      notify('success', `You are now ${next}.`);
      await loadDashboard();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not change availability.');
    } finally {
      setBusyAction('');
    }
  };

  const handleRespondOffer = async (bookingId: string, decision: 'ACCEPT' | 'DECLINE') => {
    setBusyAction(`offer-${bookingId}-${decision}`);
    try {
      await api.respondToOffer({ booking_id: bookingId, decision });
      notify(
        decision === 'ACCEPT' ? 'success' : 'info',
        decision === 'ACCEPT' ? 'Booking accepted! Contact details unlocked.' : 'Offer declined.'
      );
      await loadDashboard();
      if (decision === 'ACCEPT') setActiveTab('bookings');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusyAction('');
    }
  };

  const getNextStepForTrip = (
    status: BookingStatus
  ): { nextStatus: BookingStatus; label: string } | null => {
    if (status === 'CONFIRMED') return { nextStatus: 'EN_ROUTE', label: 'Start Heading to Pickup' };
    if (status === 'EN_ROUTE') return { nextStatus: 'DRIVER_ARRIVED', label: 'Mark Arrived at Pickup' };
    if (status === 'DRIVER_ARRIVED') return { nextStatus: 'IN_PROGRESS', label: 'Start Journey' };
    if (status === 'IN_PROGRESS') return { nextStatus: 'COMPLETED', label: 'Complete Journey & Collect Fare' };
    return null;
  };

  const handleAdvanceTrip = async (trip: DriverBookingItem, nextStatus: BookingStatus) => {
    setBusyAction(`trip-${trip.booking_id}`);
    try {
      await api.updateRideStatus({ booking_id: trip.booking_id, status: nextStatus });
      notify('success', `Trip status updated to ${nextStatus}.`);
      await loadDashboard();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not update trip status.');
    } finally {
      setBusyAction('');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('settings');
    try {
      await api.updateDriverSettings({
        zone_id: zoneId,
        schedule_notes: scheduleNotes,
        languages
      });
      notify('success', 'Schedule and service area updated.');
      await loadDashboard();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusyAction('');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      notify('error', 'File exceeds 2 MB limit. Please choose a smaller photo or PDF.');
      return;
    }
    setUploadingDoc(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });
      await api.uploadKycDocument({
        doc_type: docType,
        file_name: file.name,
        mime_type: file.type || 'image/jpeg',
        base64_data: base64Data
      });
      notify('success', 'Document uploaded privately for Admin KYC review!');
      await loadDashboard();
      await refreshMe();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Document upload failed.');
    } finally {
      setUploadingDoc(false);
      e.target.value = '';
    }
  };

  const handleRequestPass = async (plan: 'WEEKLY_PASS' | 'MONTHLY_PASS') => {
    setBusyAction(`pass-${plan}`);
    try {
      const res = await api.requestSubscriptionPass(plan);
      notify('success', res.message);
      await loadDashboard();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Pass request failed.');
    } finally {
      setBusyAction('');
    }
  };

  let parsedDocs: DriverDoc[] = [];
  if (data?.driver.doc_links_json) {
    try {
      parsedDocs = JSON.parse(data.driver.doc_links_json);
    } catch {
      parsedDocs = [];
    }
  }

  return (
    <DriverShell activeTab={activeTab} onTabChange={setActiveTab}>
      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} onRetry={loadDashboard} />
        </div>
      )}

      {loading && !data ? (
        <div className="space-y-4">
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </div>
      ) : data ? (
        <>
          {/* TAB 1: DRIVER HOME */}
          {activeTab === 'home' && (
            <div className="space-y-5">
              {/* Header & Verification Badge */}
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h1 className="text-xl font-extrabold text-charcoal">{t('driverDashboard')}</h1>
                  <p className="text-xs text-slate-500">
                    {data.user.full_name} • {data.driver.toto_reg_no}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={data.driver.verification_status === 'VERIFIED' ? 'success' : 'amber'}>
                    {data.driver.verification_status === 'VERIFIED' ? t('verifiedDriver') : t('pendingReview')}
                  </Badge>
                  <button
                    type="button"
                    onClick={loadDashboard}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600"
                    aria-label="Refresh dashboard"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Verification Warning if Pending */}
              {data.driver.verification_status !== 'VERIFIED' && (
                <Card className="p-4 bg-amber-soft border-amber-warm/60 space-y-2">
                  <p className="text-sm font-bold text-charcoal flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-dark" /> KYC Approval Required
                  </p>
                  <p className="text-xs text-slate-700">
                    Your status is <strong>{data.driver.verification_status}</strong>. Upload your ID & Toto Permit in the Profile tab so Admin can verify you to go ONLINE.
                  </p>
                  <Button size="sm" variant="amber" onClick={() => setActiveTab('profile')}>
                    Upload KYC Documents
                  </Button>
                </Card>
              )}

              {/* Big Availability Card */}
              <Card
                className={`p-5 border-2 ${
                  data.driver.availability === 'ONLINE'
                    ? 'bg-mint/65 border-brandSuccess'
                    : data.driver.availability === 'ON_TRIP'
                    ? 'bg-amber-soft border-amber-warm'
                    : 'bg-white border-slate-200'
                }`}
              >
                <span className="text-[11px] font-extrabold tracking-wider uppercase text-slate-500">
                  {t('yourAvailability')}
                </span>
                <p
                  className={`text-2xl font-extrabold mt-1 ${
                    data.driver.availability === 'ONLINE' ? 'text-brandSuccess' : 'text-charcoal'
                  }`}
                >
                  {data.driver.availability === 'ONLINE'
                    ? t('online')
                    : data.driver.availability === 'ON_TRIP'
                    ? t('onTrip')
                    : t('offline')}
                </p>
                <p className="text-xs text-slate-600 mt-1 mb-4">
                  {data.driver.availability === 'ONLINE'
                    ? t('canReceiveRequests')
                    : data.driver.availability === 'ON_TRIP'
                    ? 'You have an active journey in progress.'
                    : t('currentlyOffline')}
                </p>

                {data.driver.availability !== 'ON_TRIP' && (
                  <Button
                    fullWidth
                    size="lg"
                    variant={data.driver.availability === 'ONLINE' ? 'primary' : 'amber'}
                    loading={busyAction === 'availability'}
                    disabled={data.driver.verification_status !== 'VERIFIED'}
                    onClick={handleToggleAvailability}
                  >
                    {data.driver.availability === 'ONLINE' ? t('goOffline') : t('goOnline')}
                  </Button>
                )}
              </Card>

              {/* Today's Trips & Today's Earnings */}
              <div className="grid grid-cols-2 gap-3">
                <Card className="p-4">
                  <span className="text-xs font-semibold text-slate-500">{t('todaysTrips')}</span>
                  <p className="text-3xl font-extrabold text-charcoal rr-tabular mt-1">
                    {String(data.stats.todayTrips).padStart(2, '0')}
                  </p>
                </Card>
                <Card className="p-4">
                  <span className="text-xs font-semibold text-slate-500">{t('todaysEarnings')}</span>
                  <p className="text-3xl font-extrabold text-forest-700 rr-tabular mt-1">
                    ₹{data.stats.todayEarningsInr}
                  </p>
                </Card>
              </div>

              {/* Active Trip Shortcut */}
              {data.activeTrips.length > 0 && (
                <Card className="p-4 bg-forest-700 text-white flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-mint font-bold uppercase">Active Trip</p>
                    <p className="text-sm font-extrabold">
                      {data.activeTrips[0].pickup_location} → {data.activeTrips[0].drop_location}
                    </p>
                  </div>
                  <Button size="sm" variant="amber" onClick={() => setActiveTab('bookings')}>
                    Manage Trip
                  </Button>
                </Card>
              )}

              {/* New Booking Request(s) */}
              <div className="space-y-3">
                <h2 className="text-base font-extrabold text-charcoal">{t('newBookingRequest')}</h2>
                {data.incomingOffers.length === 0 ? (
                  <Card className="p-5 text-center text-xs text-slate-500">
                    No incoming booking offers right now. Keep your status <strong>ONLINE</strong> to receive requests.
                  </Card>
                ) : (
                  data.incomingOffers.map((offer) => (
                    <Card key={offer.booking_id} className="p-5 border-2 border-forest-700 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-forest-700 text-base">
                          {data.zone?.zone_name || offer.zone_id}
                        </span>
                        <Badge tone="success">New</Badge>
                      </div>

                      <div className="space-y-2 text-sm">
                        <p className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-forest-700 shrink-0 mt-0.5" />
                          <span>
                            <strong>Pickup:</strong> {offer.pickup_location}
                          </span>
                        </p>
                        <p className="flex items-start gap-2">
                          <Navigation className="h-4 w-4 text-amber-dark shrink-0 mt-0.5" />
                          <span>
                            <strong>Drop:</strong> {offer.drop_location}
                          </span>
                        </p>
                      </div>

                      <div>
                        <p className="text-3xl font-extrabold text-charcoal rr-tabular">₹{offer.fare_inr}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {offer.is_fare_confirmed ? 'Confirmed fare' : 'Indicative fare'} • {offer.passenger_count} passenger(s), subject to vehicle capacity
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <Button
                          variant="primary"
                          size="lg"
                          loading={busyAction === `offer-${offer.booking_id}-ACCEPT`}
                          onClick={() => handleRespondOffer(offer.booking_id, 'ACCEPT')}
                        >
                          {t('accept')}
                        </Button>
                        <Button
                          variant="outline"
                          size="lg"
                          loading={busyAction === `offer-${offer.booking_id}-DECLINE`}
                          onClick={() => handleRespondOffer(offer.booking_id, 'DECLINE')}
                        >
                          {t('decline')}
                        </Button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: BOOKINGS (ACTIVE TRIP CONTROLS + HISTORY) */}
          {activeTab === 'bookings' && (
            <div className="space-y-6">
              <h2 className="text-lg font-extrabold text-charcoal">Active Rides ({data.activeTrips.length})</h2>

              {data.activeTrips.length === 0 ? (
                <EmptyState
                  icon={<Car className="h-6 w-6" />}
                  title="No Active Trip"
                  description="Accepted rides appear here with passenger contact details and 1-tap journey controls."
                />
              ) : (
                data.activeTrips.map((trip) => {
                  const nextStep = getNextStepForTrip(trip.status);
                  return (
                    <Card key={trip.booking_id} className="p-5 border-2 border-forest-700 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-forest-700">{trip.booking_id}</span>
                        <StatusBadge status={trip.status} />
                      </div>

                      <div className="space-y-1.5 text-sm">
                        <p><strong>Passenger:</strong> {trip.passenger_name}</p>
                        <p><strong>Pickup:</strong> {trip.pickup_location}</p>
                        <p><strong>Drop:</strong> {trip.drop_location}</p>
                        <p>
                          <strong>Confirmed Fare:</strong>{' '}
                          <span className="text-lg font-extrabold text-forest-700 rr-tabular">₹{trip.fare_inr}</span>{' '}
                          <span className="text-xs text-slate-500">(Cash / UPI)</span>
                        </p>
                      </div>

                      {trip.passenger_phone && (
                        <div className="grid grid-cols-2 gap-2">
                          <a
                            href={`tel:+91${trip.passenger_phone}`}
                            className="min-h-[48px] rounded-xl bg-mint text-forest-800 border border-forest-200 font-bold text-xs flex items-center justify-center gap-1.5"
                          >
                            <Phone className="h-4 w-4" /> Call Passenger
                          </a>
                          <a
                            href={`https://wa.me/91${trip.passenger_phone}?text=${encodeURIComponent(
                              `Hello ${trip.passenger_name}, I am your RickshawRoute™ driver for ${trip.booking_id}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[48px] rounded-xl bg-white border border-slate-200 text-charcoal font-bold text-xs flex items-center justify-center gap-1.5"
                          >
                            <MessageCircle className="h-4 w-4 text-brandSuccess" /> WhatsApp
                          </a>
                        </div>
                      )}

                      {nextStep && (
                        <Button
                          fullWidth
                          size="lg"
                          loading={busyAction === `trip-${trip.booking_id}`}
                          onClick={() => handleAdvanceTrip(trip, nextStep.nextStatus)}
                        >
                          {nextStep.label}
                        </Button>
                      )}
                    </Card>
                  );
                })
              )}

              <div className="space-y-3">
                <h2 className="text-lg font-extrabold text-charcoal">Completed Ride History</h2>
                {data.rideHistory.length === 0 ? (
                  <p className="text-xs text-slate-500">Completed trips will appear here.</p>
                ) : (
                  data.rideHistory.map((h) => (
                    <Card key={h.booking_id} className="p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-forest-700">{h.booking_id}</p>
                        <p className="text-sm font-bold text-charcoal">
                          {h.pickup_location} → {h.drop_location}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(h.pickup_datetime).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-charcoal rr-tabular">₹{h.driver_payout_inr}</p>
                        <p className="text-[11px] text-slate-500">Net Earned</p>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: EARNINGS (SIMPLE & CLEAR) */}
          {activeTab === 'earnings' && (
            <div className="space-y-5">
              <h2 className="text-lg font-extrabold text-charcoal">Your Earnings Summary</h2>

              <div className="grid grid-cols-2 gap-3">
                <Card className="p-4">
                  <span className="text-xs text-slate-500 font-semibold">Today's Net</span>
                  <p className="text-2xl font-extrabold text-forest-700 rr-tabular mt-1">
                    ₹{data.stats.todayEarningsInr}
                  </p>
                </Card>
                <Card className="p-4">
                  <span className="text-xs text-slate-500 font-semibold">Last 7 Days Net</span>
                  <p className="text-2xl font-extrabold text-charcoal rr-tabular mt-1">
                    ₹{data.stats.weeklyEarningsInr}
                  </p>
                </Card>
                <Card className="p-4">
                  <span className="text-xs text-slate-500 font-semibold">Total Rides</span>
                  <p className="text-2xl font-extrabold text-charcoal rr-tabular mt-1">
                    {data.stats.totalCompletedRides}
                  </p>
                </Card>
                <Card className="p-4 bg-amber-soft border-amber-warm/40">
                  <span className="text-xs text-amber-dark font-semibold">Commission Due</span>
                  <p className="text-2xl font-extrabold text-charcoal rr-tabular mt-1">
                    ₹{data.stats.walletCommissionDue}
                  </p>
                </Card>
              </div>

              {/* Optional Zero-Commission Pass */}
              <Card className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-charcoal">Optional 0%-Commission Pass</h3>
                  <Badge tone={data.driver.subscription_plan === 'NONE' ? 'neutral' : 'success'}>
                    {data.driver.subscription_plan}
                  </Badge>
                </div>
                <p className="text-xs text-slate-600">
                  Passes are completely optional. Keep 100% of every ride fare during the active pass window.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={busyAction === 'pass-WEEKLY_PASS'}
                    onClick={() => handleRequestPass('WEEKLY_PASS')}
                  >
                    Weekly Pass (₹{data.subscriptionPricing.weeklyPassInr})
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    loading={busyAction === 'pass-MONTHLY_PASS'}
                    onClick={() => handleRequestPass('MONTHLY_PASS')}
                  >
                    Monthly Pass (₹{data.subscriptionPricing.monthlyPassInr})
                  </Button>
                </div>
              </Card>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-600 uppercase">Recent Ledger</h3>
                {data.ledger.length === 0 ? (
                  <p className="text-xs text-slate-500">No ledger entries yet.</p>
                ) : (
                  data.ledger.map((txn) => (
                    <Card key={txn.txn_id} className="p-3.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-charcoal">{txn.txn_type}</p>
                        <p className="text-slate-500">{txn.notes}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-charcoal rr-tabular">
                          Net ₹{txn.driver_net_inr}
                        </p>
                        <StatusBadge status={txn.settlement_status} />
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: PROFILE, KYC DOCS, SCHEDULE, RATINGS & SUPPORT */}
          {activeTab === 'profile' && (
            <div className="space-y-5">
              {/* Verification & Private Drive KYC Upload */}
              <Card className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-charcoal flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-forest-700" /> KYC & Documents
                  </h2>
                  <StatusBadge status={data.driver.verification_status} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                  <Select
                    label="Document Type"
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as typeof docType)}
                  >
                    <option value="ID_PROOF">Government ID (Aadhaar / Voter)</option>
                    <option value="TOTO_PERMIT">Toto Permit / Registration</option>
                    <option value="VEHICLE_PHOTO">Electric Toto Photo</option>
                    <option value="DRIVER_PHOTO">Driver Photo</option>
                  </Select>

                  <label className="min-h-[48px] px-4 py-3 rounded-xl bg-forest-700 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-forest-800">
                    <FileUp className="h-4 w-4" />
                    <span>{uploadingDoc ? 'Uploading...' : 'Upload Document (Max 2MB)'}</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="sr-only"
                      disabled={uploadingDoc}
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>

                {parsedDocs.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                    <p className="font-bold text-slate-500">Submitted Documents ({parsedDocs.length})</p>
                    {parsedDocs.map((d) => (
                      <div key={d.file_id} className="flex items-center justify-between bg-ivory px-3 py-2 rounded-lg">
                        <span className="font-semibold text-charcoal">{d.doc_type}</span>
                        <span className="text-brandSuccess flex items-center gap-1 font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Uploaded
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Service Area & Availability Schedule */}
              <Card className="p-5">
                <h2 className="text-base font-extrabold text-charcoal mb-3">Service Area & Schedule</h2>
                <form onSubmit={handleSaveSettings} className="space-y-3">
                  <Select
                    label="Primary Operating Zone"
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                  >
                    {(publicData?.zones || []).map((z) => (
                      <option key={z.zone_id} value={z.zone_id}>
                        {z.zone_name}
                      </option>
                    ))}
                  </Select>
                  <Input
                    label="Availability Schedule"
                    value={scheduleNotes}
                    onChange={(e) => setScheduleNotes(e.target.value)}
                  />
                  <Input
                    label="Languages Spoken"
                    value={languages}
                    onChange={(e) => setLanguages(e.target.value)}
                  />
                  <Button type="submit" loading={busyAction === 'settings'}>
                    Save Driver Settings
                  </Button>
                </form>
              </Card>

              {/* Verified Ratings */}
              <Card className="p-5 space-y-2">
                <h2 className="text-base font-extrabold text-charcoal flex items-center gap-2">
                  <Star className="h-5 w-5 text-amber-warm fill-amber-warm" /> Customer Ratings
                </h2>
                <p className="text-sm text-slate-700">
                  {data.stats.ratingCount > 0
                    ? `${data.stats.ratingAvg} / 5.0 across ${data.stats.ratingCount} verified review(s)`
                    : 'No verified passenger ratings yet.'}
                </p>
              </Card>

              {/* Support & Emergency Contact */}
              <Card className="p-5 bg-mint/45 border-forest-200 space-y-2">
                <h2 className="text-base font-extrabold text-forest-800">Support & Emergency Helpline</h2>
                <p className="text-xs text-slate-700">
                  Need urgent dispatch or roadside help in Purbasthali / Kalna?
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {data.support.emergencyHelpline && (
                    <a
                      href={`tel:+91${data.support.emergencyHelpline}`}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Phone className="h-4 w-4" /> Emergency Call
                    </a>
                  )}
                  {data.support.whatsappNo && (
                    <a
                      href={`https://wa.me/91${data.support.whatsappNo}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-forest-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="h-4 w-4" /> Support WhatsApp
                    </a>
                  )}
                </div>
              </Card>
            </div>
          )}
        </>
      ) : null}
    </DriverShell>
  );
};
