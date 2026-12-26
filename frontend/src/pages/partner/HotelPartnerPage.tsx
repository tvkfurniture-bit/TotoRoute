import React, { useCallback, useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Building2, Copy, Printer, QrCode, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { PartnerPortalData, ServiceType } from '../../types';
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

export const HotelPartnerPage: React.FC = () => {
  const { publicData, notify } = useApp();
  const [data, setData] = useState<PartnerPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Quick Concierge Booking state
  const [zoneId, setZoneId] = useState('ZON-PURBASTHALI');
  const [serviceType, setServiceType] = useState<ServiceType>('RAILWAY_PICKUP');
  const [pickup, setPickup] = useState('Purbasthali Railway Station');
  const [drop, setDrop] = useState('');
  const [pickupDt, setPickupDt] = useState(() => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });
  const [pax, setPax] = useState(2);
  const [bookingBusy, setBookingBusy] = useState(false);

  const loadPortal = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getPartnerPortalData();
      setData(res);
      setDrop((prev) => prev || res.hotelName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load partner portal.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortal();
  }, [loadPortal]);

  const resolvedQrUrl = data
    ? data.qrBookingUrl.startsWith('http')
      ? data.qrBookingUrl
      : `${window.location.href.split('#')[0]}#/?hotel=${encodeURIComponent(data.partnerQrCode)}`
    : '';

  const handleCopyQrLink = async () => {
    if (!resolvedQrUrl) return;
    try {
      await navigator.clipboard.writeText(resolvedQrUrl);
      notify('success', 'Guest QR booking link copied!');
    } catch {
      notify('info', resolvedQrUrl);
    }
  };

  const handleConciergeBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingBusy(true);
    try {
      const res = await api.createBooking({
        zone_id: zoneId,
        service_type: serviceType,
        pickup_location: pickup,
        drop_location: drop,
        pickup_datetime: new Date(pickupDt).toISOString(),
        passenger_count: pax,
        estimated_km: 4.5,
        hotel_qr_ref: data?.partnerQrCode || ''
      });
      notify('success', `Guest ride ${res.booking.booking_id} created and dispatched!`);
      await loadPortal();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create guest booking.');
    } finally {
      setBookingBusy(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
        <SkeletonCard lines={3} />
        <SkeletonCard lines={4} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      {error && <ErrorBanner message={error} onRetry={loadPortal} />}

      {data && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Badge tone="forest" className="mb-2">
                <Building2 className="h-3.5 w-3.5" /> Hotel & Homestay Partner Portal
              </Badge>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">{data.hotelName}</h1>
              <p className="text-xs sm:text-sm text-slate-600">
                Partner Code: <strong>{data.partnerQrCode}</strong>
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={loadPortal}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
          </div>

          {/* Partner KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-5">
              <span className="text-xs font-semibold text-slate-500">Total Guest Bookings</span>
              <p className="text-3xl font-extrabold text-charcoal rr-tabular mt-1">
                {data.stats.totalBookings}
              </p>
            </Card>
            <Card className="p-5">
              <span className="text-xs font-semibold text-slate-500">Completed Guest Rides</span>
              <p className="text-3xl font-extrabold text-forest-700 rr-tabular mt-1">
                {data.stats.completedBookings}
              </p>
            </Card>
            <Card className="p-5 bg-mint/50 border-forest-200">
              <span className="text-xs font-semibold text-forest-800">Partner Commission Earned</span>
              <p className="text-3xl font-extrabold text-forest-700 rr-tabular mt-1">
                ₹{data.stats.totalCommissionEarnedInr}
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Scannable Hotel QR Standee Card */}
            <Card className="lg:col-span-5 p-6 text-center space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-forest-700">
                <QrCode className="h-4 w-4" /> Guest Scan-to-Book QR
              </div>
              <h2 className="text-lg font-extrabold text-charcoal">{data.hotelName}</h2>
              <div className="inline-block p-4 bg-white rounded-2xl border-2 border-forest-700 shadow-sm">
                <QRCodeSVG
                  value={resolvedQrUrl}
                  size={180}
                  fgColor="#174D3A"
                  bgColor="#FFFFFF"
                  level="M"
                />
              </div>
              <p className="text-xs text-slate-600">
                Guests scan this code at reception to book verified local totos with zero app installation.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button size="sm" variant="outline" onClick={handleCopyQrLink}>
                  <Copy className="h-4 w-4" /> Copy Link
                </Button>
                <Button size="sm" variant="primary" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" /> Print Poster
                </Button>
              </div>
            </Card>

            {/* Quick Reception Concierge Booking Form */}
            <Card className="lg:col-span-7 p-6">
              <h2 className="text-lg font-extrabold text-charcoal mb-4">
                Book a Ride for a Guest
              </h2>
              <form onSubmit={handleConciergeBooking} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Select label="Zone" value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
                    {(publicData?.zones || []).map((z) => (
                      <option key={z.zone_id} value={z.zone_id}>
                        {z.zone_name}
                      </option>
                    ))}
                  </Select>
                  <Select
                    label="Service"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value as ServiceType)}
                  >
                    <option value="RAILWAY_PICKUP">Railway Station Pickup/Drop</option>
                    <option value="POINT_TO_POINT">Local Point-to-Point</option>
                    <option value="SIGHTSEEING_PACKAGE">Sightseeing / Exploration</option>
                    <option value="INSTITUTIONAL_B2B">Hotel Guest Transfer</option>
                  </Select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Pickup Landmark"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    required
                  />
                  <Input
                    label="Drop Landmark"
                    value={drop}
                    onChange={(e) => setDrop(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    type="datetime-local"
                    label="Pickup Date & Time"
                    value={pickupDt}
                    onChange={(e) => setPickupDt(e.target.value)}
                    required
                  />
                  <Input
                    type="number"
                    min={1}
                    max={12}
                    label="Guest Count"
                    value={pax}
                    onChange={(e) => setPax(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>

                <Button type="submit" fullWidth loading={bookingBusy}>
                  Request Verified Toto for Guest
                </Button>
              </form>
            </Card>
          </div>

          {/* Partner Guest Bookings List */}
          <Card className="p-6">
            <h2 className="text-lg font-extrabold text-charcoal mb-4">Recent Guest Bookings</h2>
            {data.bookings.length === 0 ? (
              <EmptyState
                icon={<QrCode className="h-6 w-6" />}
                title="No Guest Bookings Yet"
                description="Share your reception QR poster or use the concierge form above to book your first guest transfer."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2.5 pr-4">Booking ID</th>
                      <th className="py-2.5 pr-4">Route</th>
                      <th className="py-2.5 pr-4">Time</th>
                      <th className="py-2.5 pr-4">Fare</th>
                      <th className="py-2.5 pr-4">Partner Credit</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.bookings.map((b) => (
                      <tr key={b.booking_id}>
                        <td className="py-3 pr-4 font-bold text-forest-700">{b.booking_id}</td>
                        <td className="py-3 pr-4">
                          {b.pickup_location} → {b.drop_location}
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-500">
                          {new Date(b.pickup_datetime).toLocaleString()}
                        </td>
                        <td className="py-3 pr-4 font-bold rr-tabular">₹{b.fare_inr}</td>
                        <td className="py-3 pr-4 font-bold text-brandSuccess rr-tabular">
                          ₹{b.partner_commission_inr}
                        </td>
                        <td className="py-3">
                          <StatusBadge status={b.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
};
