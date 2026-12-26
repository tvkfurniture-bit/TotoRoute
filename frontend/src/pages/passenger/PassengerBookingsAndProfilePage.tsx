import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Car,
  CheckCircle2,
  Copy,
  HelpCircle,
  LogOut,
  MessageCircle,
  Phone,
  RefreshCw,
  Share2,
  Star,
  User as UserIcon
} from 'lucide-react';
import { FEEDBACK_TAGS } from '../../config/constants';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { EnrichedBookingItem, SupportTicket } from '../../types';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  FeedbackTagChips,
  Input,
  Modal,
  PaginationControls,
  Select,
  SkeletonCard,
  StarRatingInput,
  StatusBadge
} from '../../components/ui/Primitives';
import { HonestLandmarkRouteCard } from '../../components/visuals/Illustrations';

export const PassengerBookingsAndProfilePage: React.FC<{ initialTab?: 'bookings' | 'profile' }> = ({
  initialTab
}) => {
  const { lang, t, user, notifications, referralsCount, refreshMe, signOut, notify } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const tab: 'bookings' | 'profile' =
    initialTab || (location.pathname.includes('profile') ? 'profile' : 'bookings');

  // Bookings state
  const [bookings, setBookings] = useState<EnrichedBookingItem[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [bookingsError, setBookingsError] = useState('');
  const [historyPage, setHistoryPage] = useState(1);

  // Cancel dialog
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  // Screen 5 Rating Modal state
  const [reviewItem, setReviewItem] = useState<EnrichedBookingItem | null>(null);
  const [ratingVal, setRatingVal] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Excellent Service']);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Profile & Support state
  const [profileName, setProfileName] = useState(user?.full_name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [ticketCategory, setTicketCategory] = useState('SUPPORT_RIDE');
  const [ticketBookingId, setTicketBookingId] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileName(user.full_name);
      setProfilePhone(user.phone);
    }
  }, [user]);

  const loadBookings = useCallback(async () => {
    if (!user) return;
    setLoadingBookings(true);
    setBookingsError('');
    try {
      const res = await api.getMyBookings();
      setBookings(res.bookings || []);
    } catch (err) {
      setBookingsError(err instanceof Error ? err.message : 'Unable to load bookings.');
    } finally {
      setLoadingBookings(false);
    }
  }, [user]);

  const loadTickets = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.getMySupportTickets();
      setTickets(res.tickets || []);
    } catch {
      // Ignore silent ticket fetch error
    }
  }, [user]);

  useEffect(() => {
    if (tab === 'bookings') {
      loadBookings();
    } else {
      loadTickets();
    }
  }, [tab, loadBookings, loadTickets]);

  const handleConfirmCancel = async () => {
    if (!cancelTargetId) return;
    setCancelling(true);
    try {
      await api.updateRideStatus({
        booking_id: cancelTargetId,
        status: 'CANCELLED',
        reason: 'Cancelled by passenger'
      });
      notify('info', 'Booking cancelled.');
      setCancelTargetId(null);
      await loadBookings();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not cancel booking.');
    } finally {
      setCancelling(false);
    }
  };

  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewItem) return;
    setSubmittingReview(true);
    try {
      await api.submitVerifiedReview({
        booking_id: reviewItem.booking.booking_id,
        rating: ratingVal,
        feedback_tags: selectedTags,
        comment: reviewComment
      });
      notify('success', 'Thank you! Your verified trip rating has been published.');
      setReviewItem(null);
      setReviewComment('');
      await loadBookings();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to submit rating.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.updateProfile({ full_name: profileName, phone: profilePhone });
      await refreshMe();
      notify('success', 'Profile updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingTicket(true);
    try {
      await api.submitSupportOrPartnerEnquiry({
        category: ticketCategory,
        contact_name: user?.full_name || 'Passenger',
        contact_phone_or_email: user?.phone || user?.email || '',
        related_booking_id: ticketBookingId,
        subject: ticketSubject,
        message: ticketMsg
      });
      notify('success', 'Support ticket created. Our team will respond shortly.');
      setTicketSubject('');
      setTicketMsg('');
      setTicketBookingId('');
      await loadTickets();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not submit ticket.');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const buildReferralUrl = () => {
    const base = window.location.href.split('#')[0];
    return `${base}#/?ref=${encodeURIComponent(user?.referral_code || '')}`;
  };

  const handleCopyReferral = async () => {
    const url = buildReferralUrl();
    try {
      await navigator.clipboard.writeText(url);
      notify('success', 'Referral link copied!');
    } catch {
      notify('info', url);
    }
  };

  const handleShareReferralWhatsApp = () => {
    const url = buildReferralUrl();
    const msg = `Book reliable electric totos in Purbasthali, Chupi & Kalna with RickshawRoute™ using my invite link: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const activeBookings = bookings.filter((item) =>
    ['PENDING_DISPATCH', 'OFFERED', 'MANUAL_DISPATCH_REQUIRED', 'CONFIRMED', 'EN_ROUTE', 'DRIVER_ARRIVED', 'IN_PROGRESS'].includes(
      item.booking.status
    )
  );
  const pastBookings = bookings.filter(
    (item) => item.booking.status === 'COMPLETED' || item.booking.status === 'CANCELLED'
  );
  const pageSize = 6;
  const pagedPast = pastBookings.slice((historyPage - 1) * pageSize, historyPage * pageSize);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200 shadow-sm">
          <button
            type="button"
            onClick={() => navigate('/bookings')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition ${
              tab === 'bookings' ? 'bg-forest-700 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t('navBookings')}
          </button>
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition ${
              tab === 'profile' ? 'bg-forest-700 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t('navProfile')} & Support
          </button>
        </div>

        {tab === 'bookings' && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={loadBookings} disabled={loadingBookings}>
              <RefreshCw className={`h-4 w-4 ${loadingBookings ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button size="sm" variant="primary" onClick={() => navigate('/')}>
              + Book Toto
            </Button>
          </div>
        )}
      </div>

      {/* TAB 1: BOOKINGS (SCREENS 4 & 5 + HISTORY) */}
      {tab === 'bookings' && (
        <div className="space-y-6">
          {bookingsError && <ErrorBanner message={bookingsError} onRetry={loadBookings} />}

          {loadingBookings ? (
            <div className="space-y-4">
              <SkeletonCard lines={4} />
              <SkeletonCard lines={3} />
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState
              icon={<Car className="h-6 w-6" />}
              title={t('noBookingsYet')}
              description="Ready for a station pickup, local market ride, or Chupi sightseeing trip? Book a verified toto in under 30 seconds."
              action={
                <Button onClick={() => navigate('/')}>
                  {t('bookAToto')}
                </Button>
              }
            />
          ) : (
            <>
              {/* Active Rides (Screen 4) */}
              {activeBookings.length > 0 && (
                <div className="space-y-4">
                  <h2 className="text-lg font-extrabold text-charcoal">
                    {lang === 'bn' ? 'সক্রিয় যাত্রা' : 'Active Journeys'} ({activeBookings.length})
                  </h2>
                  {activeBookings.map(({ booking, driver }) => (
                    <Card key={booking.booking_id} className="p-5 border-2 border-forest-700 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-slate-500">{t('bookingId')}</span>
                          <p className="font-extrabold text-forest-700 text-base">{booking.booking_id}</p>
                        </div>
                        <StatusBadge status={booking.status} />
                      </div>

                      <HonestLandmarkRouteCard
                        pickup={booking.pickup_location}
                        drop={booking.drop_location}
                        status={booking.status}
                        lang={lang}
                      />

                      {driver ? (
                        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <p className="text-xs font-semibold text-slate-500">Assigned Driver</p>
                            <p className="text-base font-extrabold text-charcoal">{driver.full_name}</p>
                            <p className="text-xs text-slate-600">
                              Toto: <strong>{driver.toto_reg_no}</strong> • {driver.seating_capacity} Seats
                              {driver.rating_avg > 0 ? ` • ★ ${driver.rating_avg}` : ''}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {driver.phone && (
                              <a
                                href={`tel:+91${driver.phone}`}
                                className="min-h-[44px] px-4 py-2 rounded-xl bg-forest-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                              >
                                <Phone className="h-4 w-4" /> {t('callDriver')}
                              </a>
                            )}
                            {driver.whatsapp_link && (
                              <a
                                href={driver.whatsapp_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[44px] px-4 py-2 rounded-xl bg-mint text-forest-800 border border-forest-200 text-xs font-bold inline-flex items-center gap-1.5"
                              >
                                <MessageCircle className="h-4 w-4" /> WhatsApp
                              </a>
                            )}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-600 bg-ivory rounded-xl p-3">
                          {booking.status === 'OFFERED'
                            ? 'Offer sent to a verified nearby driver. Confirmation details appear here once accepted.'
                            : 'Queued in our local dispatch console. You will receive email & in-app confirmation shortly.'}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-sm">
                        <div>
                          <span className="text-xs text-slate-500 block">
                            {booking.is_fare_confirmed ? t('agreedFare') : t('indicativeFare')}
                          </span>
                          <span className="font-extrabold text-lg text-charcoal rr-tabular">
                            ₹{booking.fare_inr}
                          </span>
                          <span className="text-xs text-slate-500 ml-2">({t('cashOrUpi')})</span>
                        </div>

                        {['PENDING_DISPATCH', 'OFFERED', 'MANUAL_DISPATCH_REQUIRED', 'CONFIRMED', 'EN_ROUTE', 'DRIVER_ARRIVED'].includes(
                          booking.status
                        ) && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCancelTargetId(booking.booking_id)}
                          >
                            Cancel Ride
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* Past / Completed Rides (Screen 5 Trigger) */}
              {pastBookings.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-lg font-extrabold text-charcoal">
                    {lang === 'bn' ? 'পূর্ববর্তী রাইডসমূহ' : 'Completed & Past Rides'}
                  </h2>
                  {pagedPast.map((item) => {
                    const { booking, driver, has_review } = item;
                    return (
                      <Card key={booking.booking_id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-forest-700">{booking.booking_id}</span>
                            <StatusBadge status={booking.status} />
                          </div>
                          <p className="text-sm font-bold text-charcoal">
                            {booking.pickup_location} → {booking.drop_location}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(booking.pickup_datetime).toLocaleString()} • ₹{booking.fare_inr}
                            {driver ? ` • Driver: ${driver.full_name}` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {booking.status === 'COMPLETED' && !has_review && driver && (
                            <Button
                              size="sm"
                              variant="amber"
                              onClick={() => {
                                setReviewItem(item);
                                setRatingVal(5);
                                setSelectedTags(['Excellent Service']);
                              }}
                            >
                              <Star className="h-4 w-4" /> {t('rateYourDriver')}
                            </Button>
                          )}
                          {has_review && (
                            <Badge tone="success">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Reviewed
                            </Badge>
                          )}
                        </div>
                      </Card>
                    );
                  })}

                  <PaginationControls
                    page={historyPage}
                    totalItems={pastBookings.length}
                    pageSize={pageSize}
                    onPageChange={setHistoryPage}
                  />
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: PROFILE, REFERRAL, NOTIFICATIONS & SUPPORT */}
      {tab === 'profile' && user && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            {/* Account Profile Card */}
            <Card className="p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-extrabold text-charcoal flex items-center gap-2">
                  <UserIcon className="h-5 w-5 text-forest-700" /> Account Details
                </h2>
                <Badge tone="mint">{user.role}</Badge>
              </div>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <Input
                  label="Full Name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  required
                />
                <Input
                  label="Mobile Number"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  required
                />
                <Input label="Email Address" value={user.email} disabled />
                <div className="flex flex-wrap gap-3">
                  <Button type="submit" loading={savingProfile}>
                    Save Changes
                  </Button>
                  <Button type="button" variant="outline" onClick={() => signOut()}>
                    <LogOut className="h-4 w-4" /> Sign Out
                  </Button>
                </div>
              </form>
            </Card>

            {/* Support Ticket Form */}
            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-extrabold text-charcoal flex items-center gap-2 mb-4">
                <HelpCircle className="h-5 w-5 text-forest-700" /> Ride Support & Lost Items
              </h2>
              <form onSubmit={handleCreateTicket} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Select
                    label="Category"
                    value={ticketCategory}
                    onChange={(e) => setTicketCategory(e.target.value)}
                  >
                    <option value="SUPPORT_RIDE">Ride / Fare Support</option>
                    <option value="LOST_ITEM">Lost Item in Toto</option>
                    <option value="GENERAL">General Question</option>
                  </Select>
                  <Input
                    label="Booking ID (Optional)"
                    placeholder="RR-..."
                    value={ticketBookingId}
                    onChange={(e) => setTicketBookingId(e.target.value)}
                  />
                </div>
                <Input
                  label="Subject"
                  placeholder="Brief summary"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  required
                />
                <div>
                  <label className="block text-sm font-semibold text-charcoal mb-1.5">Message</label>
                  <textarea
                    rows={3}
                    value={ticketMsg}
                    onChange={(e) => setTicketMsg(e.target.value)}
                    placeholder="Describe your issue..."
                    className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700/20 focus:border-forest-700"
                    required
                  />
                </div>
                <Button type="submit" loading={submittingTicket}>
                  Submit Support Ticket
                </Button>
              </form>

              {tickets.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-bold text-slate-500 uppercase">Your Recent Tickets</p>
                  {tickets.map((tkt) => (
                    <div key={tkt.ticket_id} className="rounded-xl bg-ivory p-3 text-xs flex justify-between gap-2">
                      <div>
                        <p className="font-bold text-charcoal">{tkt.subject}</p>
                        <p className="text-slate-500">{tkt.ticket_id} • {tkt.category}</p>
                      </div>
                      <StatusBadge status={tkt.status} />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div className="lg:col-span-5 space-y-6">
            {/* Referral Sharing Card */}
            <Card className="p-5 bg-mint/55 border-forest-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-forest-800 flex items-center gap-2">
                  <Share2 className="h-4 w-4" /> Invite Friends & Tourists
                </h3>
                <Badge tone="forest">{referralsCount} Invited</Badge>
              </div>
              <p className="text-xs text-slate-700">
                Share your personal RickshawRoute™ link with friends or visitors arriving at Purbasthali Station.
              </p>
              <div className="rounded-xl bg-white border border-forest-200 px-3 py-2 text-xs font-mono text-forest-800 flex items-center justify-between">
                <span>Code: <strong>{user.referral_code}</strong></span>
                <button type="button" onClick={handleCopyReferral} className="text-forest-700 font-bold hover:underline inline-flex items-center gap-1">
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
              </div>
              <Button size="sm" variant="primary" fullWidth onClick={handleShareReferralWhatsApp}>
                <MessageCircle className="h-4 w-4" /> {t('shareOnWhatsApp')}
              </Button>
            </Card>

            {/* Notifications Feed */}
            <Card className="p-5 space-y-3">
              <h3 className="font-extrabold text-charcoal flex items-center gap-2">
                <Bell className="h-4 w-4 text-forest-700" /> Notifications
              </h3>
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-500">All caught up — no unread notifications.</p>
              ) : (
                <div className="space-y-2">
                  {notifications.map((n) => (
                    <div key={n.notif_id} className="rounded-xl bg-ivory p-3 text-xs space-y-1.5">
                      <p className="font-bold text-charcoal">{n.title}</p>
                      <p className="text-slate-600">{n.body}</p>
                      <div className="flex items-center gap-3 pt-1">
                        {n.whatsapp_link && (
                          <a
                            href={n.whatsapp_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-forest-700 hover:underline"
                          >
                            Open WhatsApp
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await api.markNotificationRead(n.notif_id);
                            await refreshMe();
                          }}
                          className="text-slate-500 hover:text-charcoal font-semibold"
                        >
                          Mark read
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* Confirm Cancel Dialog */}
      <ConfirmDialog
        open={Boolean(cancelTargetId)}
        title="Cancel Ride Request?"
        message="Are you sure you want to cancel this toto booking? Drivers notified will be released."
        confirmLabel="Yes, Cancel Ride"
        danger
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTargetId(null)}
      />

      {/* Screen 5: Trip Completed & Rate Your Driver Modal */}
      <Modal
        open={Boolean(reviewItem)}
        onClose={() => setReviewItem(null)}
        title={t('rateYourDriver')}
      >
        {reviewItem && (
          <form onSubmit={handleSubmitReview} className="space-y-5 text-center">
            <div className="rounded-2xl bg-ivory p-4 text-left flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Journey Completed • {t('cashOrUpi')}</p>
                <p className="font-extrabold text-charcoal text-lg rr-tabular">
                  ₹{reviewItem.booking.fare_inr}
                </p>
              </div>
              <Badge tone="success">Paid to {reviewItem.driver?.full_name}</Badge>
            </div>

            <div>
              <p className="text-sm font-bold text-charcoal mb-2">
                How was your ride with {reviewItem.driver?.full_name}?
              </p>
              <StarRatingInput value={ratingVal} onChange={setRatingVal} />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                What impressed you?
              </p>
              <FeedbackTagChips
                options={FEEDBACK_TAGS}
                selected={selectedTags}
                onToggle={handleToggleTag}
              />
            </div>

            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share optional feedback about punctuality, route knowledge, or vehicle cleanliness..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-left focus:outline-none focus:ring-2 focus:ring-forest-700/20 focus:border-forest-700"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button type="button" variant="outline" onClick={() => navigate('/')}>
                {t('bookAnotherRide')}
              </Button>
              <Button type="submit" variant="amber" loading={submittingReview}>
                Submit Review
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
