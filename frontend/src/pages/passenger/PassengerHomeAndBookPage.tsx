import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  LocateFixed,
  MapPin,
  MessageCircle,
  Navigation,
  Package,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  Train,
  Users
} from 'lucide-react';
import { CORE_SERVICES } from '../../config/constants';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import {
  AvailableTotoOption,
  BookingRecord,
  FareEstimate,
  ServiceType
} from '../../types';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Input,
  Modal,
  Select,
  StatusBadge
} from '../../components/ui/Primitives';
import { DestinationArtwork, HeroMobilityShowcase } from '../../components/visuals/Illustrations';

type ScreenStep = 'SEARCH' | 'SELECT_RIDE' | 'CONFIRMED';

export const PassengerHomeAndBookPage: React.FC = () => {
  const { lang, t, user, publicData, hotelQrRef, notify, applyAuthSession } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const zones = useMemo(() => publicData?.zones || [], [publicData]);
  const landmarks = useMemo(() => publicData?.landmarks || [], [publicData]);
  const packages = useMemo(() => publicData?.packages || [], [publicData]);

  // Booking form state (Screen 1)
  const [step, setStep] = useState<ScreenStep>('SEARCH');
  const [zoneId, setZoneId] = useState('ZON-PURBASTHALI');
  const [serviceType, setServiceType] = useState<ServiceType>('POINT_TO_POINT');
  const [packageId, setPackageId] = useState('');
  const [pickupLandmarkId, setPickupLandmarkId] = useState('LMK-PBS-STN');
  const [dropLandmarkId, setDropLandmarkId] = useState('LMK-CHUPI-CHAR');
  const [pickupLocation, setPickupLocation] = useState('Purbasthali Railway Station');
  const [dropLocation, setDropLocation] = useState('Chupi Bird Sanctuary (Pakhiralay)');
  const [scheduleMode, setScheduleMode] = useState<'NOW' | 'LATER'>('NOW');
  const [pickupDatetime, setPickupDatetime] = useState(() => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });
  const [passengerCount, setPassengerCount] = useState(2);
  const [totoCount, setTotoCount] = useState(1);
  const [isRoundTrip, setIsRoundTrip] = useState(false);
  const [trainNumber, setTrainNumber] = useState('');
  const [parcelDetails, setParcelDetails] = useState('');
  const [estimatedKm, setEstimatedKm] = useState(4.5);

  // Screen 2 discovery state
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [fareEstimate, setFareEstimate] = useState<FareEstimate | null>(null);
  const [availableDrivers, setAvailableDrivers] = useState<AvailableTotoOption[]>([]);
  const [dispatchNote, setDispatchNote] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');

  // Guest Verification Modal state
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [verifyingGuest, setVerifyingGuest] = useState(false);

  // Screen 3 Confirmation state
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [whatsappShareLink, setWhatsappShareLink] = useState('');

  // Read deep-link query params (?package=PKG-... or ?destination=LMK-...)
  useEffect(() => {
    const search = new URLSearchParams(location.search);
    const pkgParam = search.get('package');
    const destParam = search.get('destination');

    if (pkgParam && packages.length > 0) {
      const matched = packages.find((p) => p.package_id === pkgParam);
      if (matched) {
        setZoneId(matched.zone_id);
        setServiceType(matched.service_type);
        setPackageId(matched.package_id);
        setDropLocation(matched.title);
        setEstimatedKm(matched.distance_km_est);
      }
    }
    if (destParam && landmarks.length > 0) {
      const matchedLmk = landmarks.find((l) => l.landmark_id === destParam);
      if (matchedLmk) {
        setZoneId(matchedLmk.zone_id);
        setDropLandmarkId(matchedLmk.landmark_id);
        setDropLocation(lang === 'bn' ? matchedLmk.name_bn : matchedLmk.name_en);
      }
    }
  }, [location.search, packages, landmarks, lang]);

  const zoneLandmarks = useMemo(
    () => landmarks.filter((l) => l.zone_id === zoneId),
    [landmarks, zoneId]
  );

  const handleSelectPickupLandmark = (id: string) => {
    setPickupLandmarkId(id);
    const found = landmarks.find((l) => l.landmark_id === id);
    if (found) setPickupLocation(lang === 'bn' ? found.name_bn : found.name_en);
  };

  const handleSelectDropLandmark = (id: string) => {
    setDropLandmarkId(id);
    const found = landmarks.find((l) => l.landmark_id === id);
    if (found) setDropLocation(lang === 'bn' ? found.name_bn : found.name_en);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      notify('warning', 'GPS location is not supported on this browser. Select a landmark instead.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coordsLabel = `Current Location (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`;
        setPickupLandmarkId('');
        setPickupLocation(coordsLabel);
        notify('success', lang === 'bn' ? 'বর্তমান অবস্থান যুক্ত হয়েছে।' : 'Current coordinates captured.');
      },
      () => {
        notify('info', lang === 'bn' ? 'অনুগ্রহ করে কাছের ল্যান্ডমার্ক বেছে নিন।' : 'Location permission declined. Please select your nearest landmark.');
      },
      { timeout: 8000 }
    );
  };

  const handleFindTotos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pickupLocation.trim().length < 2 || dropLocation.trim().length < 2) {
      notify('error', 'Please enter both pickup and destination landmarks.');
      return;
    }
    setSearching(true);
    setSearchError('');
    try {
      const effectiveDt = scheduleMode === 'NOW' ? new Date().toISOString() : new Date(pickupDatetime).toISOString();
      const res = await api.findAvailableTotos({
        zone_id: zoneId,
        service_type: serviceType,
        package_id: packageId || undefined,
        pickup_landmark_id: pickupLandmarkId || undefined,
        drop_landmark_id: dropLandmarkId || undefined,
        estimated_km: estimatedKm,
        pickup_datetime: effectiveDt,
        passenger_count: passengerCount,
        toto_count: totoCount,
        is_round_trip: isRoundTrip
      });
      setFareEstimate(res.fareEstimate);
      setAvailableDrivers(res.availableDrivers);
      setDispatchNote(res.dispatchNote);
      setTotoCount(res.recommendedTotoCount);
      setSelectedDriverId(res.availableDrivers[0]?.driver_id || '');
      setStep('SELECT_RIDE');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Unable to fetch available totos.');
    } finally {
      setSearching(false);
    }
  };

  const executeBookingCreation = async (preferredDrvId: string) => {
    setSubmittingBooking(true);
    try {
      const effectiveDt = scheduleMode === 'NOW' ? new Date().toISOString() : new Date(pickupDatetime).toISOString();
      const res = await api.createBooking({
        zone_id: zoneId,
        service_type: serviceType,
        package_id: packageId || '',
        pickup_location: pickupLocation,
        drop_location: dropLocation,
        pickup_landmark_id: pickupLandmarkId,
        drop_landmark_id: dropLandmarkId,
        pickup_datetime: effectiveDt,
        passenger_count: passengerCount,
        toto_count: totoCount,
        is_round_trip: isRoundTrip,
        train_number: trainNumber,
        parcel_details: parcelDetails,
        estimated_km: fareEstimate?.estimated_km || estimatedKm,
        preferred_driver_id: preferredDrvId,
        hotel_qr_ref: hotelQrRef
      });
      setConfirmedBooking(res.booking);
      setWhatsappShareLink(res.whatsappShareLink);
      setStep('CONFIRMED');
      notify('success', lang === 'bn' ? 'রাইড অনুরোধ সফলভাবে পাঠানো হয়েছে!' : 'Ride request submitted!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Booking submission failed.');
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handleRequestTotoClick = (driverIdChoice: string) => {
    setSelectedDriverId(driverIdChoice);
    if (!user) {
      setGuestModalOpen(true);
      return;
    }
    executeBookingCreation(driverIdChoice);
  };

  const handleSendGuestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyingGuest(true);
    try {
      await api.requestGuestVerificationCode({
        full_name: guestName,
        phone: guestPhone,
        email: guestEmail
      });
      setOtpSent(true);
      notify('success', '6-digit verification code sent to your email.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to send verification code.');
    } finally {
      setVerifyingGuest(false);
    }
  };

  const handleVerifyAndBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyingGuest(true);
    try {
      const authRes = await api.verifyGuestCodeAndSession({
        full_name: guestName,
        phone: guestPhone,
        email: guestEmail,
        code: otpCode
      });
      applyAuthSession(authRes, false);
      setGuestModalOpen(false);
      await executeBookingCreation(selectedDriverId);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Invalid verification code.');
    } finally {
      setVerifyingGuest(false);
    }
  };

  const resetToSearch = () => {
    setStep('SEARCH');
    setConfirmedBooking(null);
    setFareEstimate(null);
  };

  return (
    <div>
      {/* SCREEN 1 / 2 / 3 CORE MOBILE-FIRST EXPERIENCE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-8">
        {step === 'SEARCH' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Column: Forest Green Hero + Quick <30s Booking Card */}
            <div className="lg:col-span-7 space-y-4">
              {/* Branded Forest Green Header Card */}
              <div className="rounded-3xl bg-forest-700 text-white p-5 sm:p-7 shadow-soft">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs sm:text-sm font-bold tracking-wide text-mint uppercase">
                    Purbasthali • Chupi • Kalna
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brandSuccess px-3 py-1 text-[11px] font-bold tracking-wider text-white">
                    <span className="h-2 w-2 rounded-full bg-amber-warm animate-pulse" />
                    {t('liveMobility')}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight mb-2">
                  {t('heroHeadline')}
                </h1>
                <p className="text-sm sm:text-base text-mint/90 max-w-xl">
                  {t('heroSubhead')}
                </p>
              </div>

              {/* Segmented Toggle: Book a Toto | Explore Places */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="min-h-[52px] rounded-2xl bg-forest-700 text-white font-bold text-sm sm:text-base shadow-sm flex items-center justify-center gap-2"
                >
                  <Navigation className="h-4 w-4 text-amber-warm" />
                  {t('bookAToto')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/explore')}
                  className="min-h-[52px] rounded-2xl bg-white text-charcoal border border-slate-200 hover:bg-mint/50 font-bold text-sm sm:text-base shadow-card flex items-center justify-center gap-2 transition"
                >
                  <Compass className="h-4 w-4 text-forest-700" />
                  {t('explorePlaces')}
                </button>
              </div>

              {/* Booking Search Form Card */}
              <Card className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="text-lg font-extrabold text-charcoal">{t('whereWouldYouGo')}</h2>
                  <div className="inline-flex rounded-xl bg-ivory p-1 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setScheduleMode('NOW')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        scheduleMode === 'NOW' ? 'bg-forest-700 text-white' : 'text-slate-600'
                      }`}
                    >
                      {t('bookNow')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleMode('LATER')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        scheduleMode === 'LATER' ? 'bg-forest-700 text-white' : 'text-slate-600'
                      }`}
                    >
                      {t('scheduleLater')}
                    </button>
                  </div>
                </div>

                <form onSubmit={handleFindTotos} className="space-y-4">
                  {/* Zone & Service Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Select
                      label={lang === 'bn' ? 'এলাকা (জোন)' : 'Service Area / Zone'}
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                    >
                      {zones.length > 0 ? (
                        zones.map((z) => (
                          <option key={z.zone_id} value={z.zone_id}>
                            {lang === 'bn' ? z.zone_name_bn : z.zone_name}
                          </option>
                        ))
                      ) : (
                        <option value="ZON-PURBASTHALI">Purbasthali & Chupi</option>
                      )}
                    </Select>

                    <Select
                      label={lang === 'bn' ? 'সার্ভিসের ধরন' : 'Ride / Service Type'}
                      value={serviceType}
                      onChange={(e) => {
                        const next = e.target.value as ServiceType;
                        setServiceType(next);
                        if (next !== 'SIGHTSEEING_PACKAGE') setPackageId('');
                      }}
                    >
                      {CORE_SERVICES.map((svc) => (
                        <option key={svc.id} value={svc.id}>
                          {lang === 'bn' ? svc.titleBn : svc.titleEn}
                        </option>
                      ))}
                    </Select>
                  </div>

                  {/* Package selector when Sightseeing selected */}
                  {serviceType === 'SIGHTSEEING_PACKAGE' && packages.length > 0 && (
                    <Select
                      label={lang === 'bn' ? 'ট্যুর প্যাকেজ বেছে নিন' : 'Choose Sightseeing Package'}
                      value={packageId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPackageId(val);
                        const pkg = packages.find((p) => p.package_id === val);
                        if (pkg) {
                          setDropLocation(lang === 'bn' ? pkg.title_bn : pkg.title);
                          setEstimatedKm(pkg.distance_km_est);
                        }
                      }}
                    >
                      <option value="">-- Select a Sightseeing Circuit --</option>
                      {packages.map((pkg) => (
                        <option key={pkg.package_id} value={pkg.package_id}>
                          {lang === 'bn' ? pkg.title_bn : pkg.title} — ₹{pkg.fixed_fare_inr}
                        </option>
                      ))}
                    </Select>
                  )}

                  {/* Landmark-first Pickup */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-sm font-semibold text-charcoal">
                        {lang === 'bn' ? 'পিকআপ ল্যান্ডমার্ক' : 'Pickup Landmark'}
                      </label>
                      <button
                        type="button"
                        onClick={handleDetectLocation}
                        className="inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:underline"
                      >
                        <LocateFixed className="h-3.5 w-3.5" />
                        {t('detectLocation')}
                      </button>
                    </div>
                    {zoneLandmarks.length > 0 && (
                      <select
                        aria-label="Quick pickup landmark"
                        value={pickupLandmarkId}
                        onChange={(e) => handleSelectPickupLandmark(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-ivory px-3 text-sm text-charcoal"
                      >
                        <option value="">Custom Pickup Landmark...</option>
                        {zoneLandmarks.map((l) => (
                          <option key={l.landmark_id} value={l.landmark_id}>
                            {lang === 'bn' ? l.name_bn : l.name_en}
                          </option>
                        ))}
                      </select>
                    )}
                    <Input
                      placeholder={t('pickupPlaceholder')}
                      icon={<MapPin className="h-4 w-4 text-forest-700" />}
                      value={pickupLocation}
                      onChange={(e) => {
                        setPickupLandmarkId('');
                        setPickupLocation(e.target.value);
                      }}
                      required
                    />
                  </div>

                  {/* Landmark-first Destination */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-charcoal">
                      {lang === 'bn' ? 'গন্তব্য ল্যান্ডমার্ক' : 'Destination Landmark'}
                    </label>
                    {zoneLandmarks.length > 0 && (
                      <select
                        aria-label="Quick destination landmark"
                        value={dropLandmarkId}
                        onChange={(e) => handleSelectDropLandmark(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-ivory px-3 text-sm text-charcoal"
                      >
                        <option value="">Custom Destination Landmark...</option>
                        {zoneLandmarks.map((l) => (
                          <option key={l.landmark_id} value={l.landmark_id}>
                            {lang === 'bn' ? l.name_bn : l.name_en}
                          </option>
                        ))}
                      </select>
                    )}
                    <Input
                      placeholder={t('dropPlaceholder')}
                      icon={<Navigation className="h-4 w-4 text-amber-dark" />}
                      value={dropLocation}
                      onChange={(e) => {
                        setDropLandmarkId('');
                        setDropLocation(e.target.value);
                      }}
                      required
                    />
                  </div>

                  {/* Conditional Railway / Parcel / Schedule inputs */}
                  {scheduleMode === 'LATER' && (
                    <Input
                      type="datetime-local"
                      label={lang === 'bn' ? 'পিকআপের তারিখ ও সময়' : 'Scheduled Pickup Date & Time'}
                      icon={<CalendarClock className="h-4 w-4" />}
                      value={pickupDatetime}
                      onChange={(e) => setPickupDatetime(e.target.value)}
                      required
                    />
                  )}

                  {serviceType === 'RAILWAY_PICKUP' && (
                    <Input
                      label={lang === 'bn' ? 'ট্রেন নম্বর (ঐচ্ছিক)' : 'Train Number / Arrival Note (Optional)'}
                      placeholder="e.g. 37917 Howrah–Katwa Local"
                      icon={<Train className="h-4 w-4" />}
                      value={trainNumber}
                      onChange={(e) => setTrainNumber(e.target.value)}
                    />
                  )}

                  {serviceType === 'LOCAL_PARCEL' && (
                    <Input
                      label={lang === 'bn' ? 'পার্সেলের বিবরণ' : 'Small Parcel Description'}
                      placeholder="e.g. 1 grocery bag / sealed documents (<10 kg)"
                      icon={<Package className="h-4 w-4" />}
                      value={parcelDetails}
                      onChange={(e) => setParcelDetails(e.target.value)}
                      required
                    />
                  )}

                  {/* Passengers, Totos, Round-Trip */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
                    <Input
                      type="number"
                      min={1}
                      max={20}
                      label={lang === 'bn' ? 'যাত্রী সংখ্যা' : 'Passengers'}
                      icon={<Users className="h-4 w-4" />}
                      value={passengerCount}
                      onChange={(e) => {
                        const pax = Math.max(1, Math.min(20, Number(e.target.value) || 1));
                        setPassengerCount(pax);
                        setTotoCount(Math.max(1, Math.ceil(pax / 4)));
                      }}
                    />
                    <Input
                      type="number"
                      min={1}
                      max={5}
                      label={lang === 'bn' ? 'টোটো সংখ্যা' : 'Totos Needed'}
                      value={totoCount}
                      onChange={(e) => setTotoCount(Math.max(1, Math.min(5, Number(e.target.value) || 1)))}
                    />
                    <label className="col-span-2 sm:col-span-1 flex items-center gap-2 min-h-[48px] px-3 rounded-xl border border-slate-200 bg-ivory cursor-pointer text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={isRoundTrip}
                        onChange={(e) => setIsRoundTrip(e.target.checked)}
                        className="h-4 w-4 accent-forest-700"
                      />
                      <span>{lang === 'bn' ? 'রাউন্ড ট্রিপ (ফেরত সহ)' : 'Round Trip (+Return)'}</span>
                    </label>
                  </div>

                  {searchError && <ErrorBanner message={searchError} />}

                  <Button type="submit" size="lg" fullWidth loading={searching}>
                    {t('findAvailableTotos')}
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </form>
              </Card>

              {/* Popular Local Destinations Strip (Mockup #1) */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wider">
                    {t('popularDestinations')}
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigate('/explore')}
                    className="text-xs font-bold text-forest-700 hover:underline"
                  >
                    {lang === 'bn' ? 'সব দেখুন →' : 'Explore All →'}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    {
                      label: lang === 'bn' ? 'পাখিরালয় (চুপি)' : 'Pakhiralay',
                      lmkId: 'LMK-CHUPI-CHAR',
                      theme: 'bird' as const
                    },
                    {
                      label: lang === 'bn' ? 'রেলওয়ে স্টেশন' : 'Railway Station',
                      lmkId: 'LMK-PBS-STN',
                      theme: 'station' as const
                    },
                    {
                      label: lang === 'bn' ? 'স্থানীয় বাজার' : 'Local Market',
                      lmkId: 'LMK-PBS-BAZAR',
                      theme: 'river' as const
                    }
                  ].map((item) => (
                    <button
                      key={item.lmkId}
                      type="button"
                      onClick={() => {
                        handleSelectDropLandmark(item.lmkId);
                        notify('info', `Destination set to ${item.label}`);
                      }}
                      className="group text-left rounded-2xl overflow-hidden bg-white border border-slate-200 hover:border-forest-700 transition shadow-card"
                    >
                      <DestinationArtwork theme={item.theme} className="h-20 sm:h-24 w-full" />
                      <div className="p-2 sm:p-2.5">
                        <p className="text-xs font-bold text-charcoal truncate group-hover:text-forest-700">
                          {item.label}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Hero Mobility Visual Showcase + Trust Highlights */}
            <div className="lg:col-span-5 space-y-4">
              <HeroMobilityShowcase lang={lang} />

              <Card className="p-5 bg-mint/45 border-forest-200">
                <h3 className="text-sm font-extrabold text-forest-800 mb-3 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-forest-700" />
                  {lang === 'bn' ? 'কেন RickshawRoute™ ব্যবহার করবেন?' : 'Built for Rural West Bengal'}
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-charcoal">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brandSuccess shrink-0 mt-0.5" />
                    <span>
                      {lang === 'bn'
                        ? 'বুক করার আগেই স্পষ্ট আনুমানিক ভাড়া দেখুন'
                        : 'Clear indicative fare estimate before you request a ride'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brandSuccess shrink-0 mt-0.5" />
                    <span>
                      {lang === 'bn'
                        ? 'অ্যাডমিন দ্বারা যাচাইকৃত স্থানীয় টোটো চালক'
                        : 'Admin-verified local toto drivers & vehicle registration records'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brandSuccess shrink-0 mt-0.5" />
                    <span>
                      {lang === 'bn'
                        ? 'নগদ বা চালকের ইউপিআই (UPI)-তে সরাসরি পেমেন্ট'
                        : 'Zero app payment hassle — pay Cash or Direct UPI on completion'}
                    </span>
                  </li>
                </ul>
              </Card>
            </div>
          </div>
        )}

        {/* SCREEN 2 — SELECT YOUR RIDE */}
        {step === 'SELECT_RIDE' && fareEstimate && (
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={() => setStep('SEARCH')}>
                ← Edit Route
              </Button>
              <Badge tone="mint">
                {pickupLocation} → {dropLocation}
              </Badge>
            </div>

            <Card className="p-5 bg-forest-700 text-white">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-mint font-bold">
                    {fareEstimate.is_fare_confirmed ? t('confirmedFare') : t('indicativeFare')}
                  </span>
                  <p className="text-3xl font-extrabold rr-tabular mt-0.5">₹{fareEstimate.fare_inr}</p>
                  <p className="text-xs text-mint/85 mt-1">
                    ~{fareEstimate.estimated_km} km • {fareEstimate.toto_count} Electric Toto(s) • {t('cashOrUpi')}
                  </p>
                </div>
                <Badge tone="amber">
                  {fareEstimate.is_fare_confirmed ? 'Fixed Package' : 'Estimate'}
                </Badge>
              </div>
              {!fareEstimate.is_fare_confirmed && (
                <p className="text-[11px] text-mint/80 mt-3 pt-2 border-t border-white/15">
                  Indicative fare is calculated from zone rates; final fare confirms once a driver accepts.
                </p>
              )}
            </Card>

            <div className="text-xs font-semibold text-slate-600 px-1">{dispatchNote}</div>

            {/* Driver Selection Cards */}
            <div className="space-y-3">
              {availableDrivers.map((drv) => (
                <Card key={drv.driver_id} className="p-4 sm:p-5 hover:border-forest-700 transition">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-base text-charcoal">{drv.driver_name}</span>
                        <StatusBadge status={drv.availability} />
                        {drv.rating_count > 0 ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-dark">
                            <Star className="h-3.5 w-3.5 fill-amber-warm text-amber-warm" />
                            {drv.rating_avg} ({drv.rating_count})
                          </span>
                        ) : (
                          <Badge tone="neutral">Verified New Partner</Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        Toto: <strong>{drv.toto_reg_no}</strong> • {drv.seating_capacity} Seats • {drv.languages}
                      </p>
                      <p className="text-xs text-forest-700 font-semibold">
                        Pickup window: {drv.estimated_pickup_window}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                      <div className="text-left sm:text-right">
                        <span className="text-lg font-extrabold text-forest-700 rr-tabular">
                          ₹{drv.indicative_fare_inr}
                        </span>
                        <span className="block text-[11px] text-slate-500">{t('indicativeFare')}</span>
                      </div>
                      <Button
                        size="md"
                        loading={submittingBooking && selectedDriverId === drv.driver_id}
                        onClick={() => handleRequestTotoClick(drv.driver_id)}
                      >
                        {t('requestThisToto')}
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}

              {/* Auto-Match / Priority Dispatch Option (always available) */}
              <Card className="p-5 bg-mint/40 border-forest-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="h-4 w-4 text-forest-700" />
                      <h3 className="font-extrabold text-charcoal">
                        {availableDrivers.length > 0
                          ? 'Auto-Match Best Available Toto'
                          : 'Submit to Priority Dispatch Queue'}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600">
                      {availableDrivers.length > 0
                        ? 'Automatically offers your ride to the highest-rated available verified driver in this zone.'
                        : 'Our local Purbasthali dispatch team will assign the next available verified driver and notify you.'}
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    loading={submittingBooking && selectedDriverId === ''}
                    onClick={() => handleRequestTotoClick('')}
                  >
                    {t('requestThisToto')}
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* SCREEN 3 — BOOKING CONFIRMATION */}
        {step === 'CONFIRMED' && confirmedBooking && (
          <div className="max-w-xl mx-auto space-y-4">
            <Card className="p-6 border-2 border-forest-700">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 text-brandSuccess">
                  <CheckCircle2 className="h-6 w-6" />
                  <h2 className="text-xl font-extrabold text-charcoal">{t('bookingConfirmed')}</h2>
                </div>
                <StatusBadge status={confirmedBooking.status} />
              </div>

              <div className="rounded-2xl bg-ivory p-4 space-y-2.5 text-sm mb-5">
                <div className="flex justify-between">
                  <span className="text-slate-500">{t('bookingId')}</span>
                  <span className="font-extrabold text-forest-700">{confirmedBooking.booking_id}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">{t('pickupLandmark')}</span>
                  <span className="font-semibold text-right">{confirmedBooking.pickup_location}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Destination</span>
                  <span className="font-semibold text-right">{confirmedBooking.drop_location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    {confirmedBooking.is_fare_confirmed ? t('agreedFare') : t('indicativeFare')}
                  </span>
                  <span className="font-extrabold text-lg text-charcoal rr-tabular">
                    ₹{confirmedBooking.fare_inr}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 mb-5">
                {confirmedBooking.status === 'OFFERED'
                  ? 'We have sent your request to a nearby verified driver. Track live acceptance status and driver contact details inside My Bookings.'
                  : 'Your ride is in our Priority Dispatch Queue. You will receive email & in-app confirmation as soon as a driver accepts.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button variant="primary" fullWidth onClick={() => navigate('/bookings')}>
                  <Phone className="h-4 w-4" /> Track Status & Driver Contact
                </Button>
                {whatsappShareLink && (
                  <a
                    href={whatsappShareLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] px-5 py-3 rounded-xl bg-mint text-forest-800 border border-forest-200 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-forest-200 transition"
                  >
                    <MessageCircle className="h-4 w-4" /> {t('shareOnWhatsApp')}
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={resetToSearch}
                className="w-full mt-4 text-xs font-bold text-forest-700 hover:underline py-2"
              >
                {t('bookAnotherRide')}
              </button>
            </Card>
          </div>
        )}
      </section>

      {/* MARKETING & MARKETPLACE SECTIONS BELOW FOLD ON SEARCH STEP */}
      {step === 'SEARCH' && (
        <>
          {/* Honest Live Platform Metrics Strip */}
          <section className="bg-white border-y border-slate-200/80 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-forest-700 rr-tabular">
                  {publicData?.stats.verifiedDriversCount ?? '—'}
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-1">Verified Local Toto Drivers</p>
              </div>
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-forest-700 rr-tabular">
                  {publicData?.stats.activeZonesCount ?? 3}
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-1">Active Rural Mobility Zones</p>
              </div>
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-forest-700 rr-tabular">
                  {publicData?.stats.completedRidesCount ?? '—'}
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-1">Completed Connected Rides</p>
              </div>
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-forest-700 rr-tabular">
                  ₹{publicData?.publicConfig.baseFareInr ?? 30}
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-1">Transparent Base Fare (First 2 km)</p>
              </div>
            </div>
          </section>

          {/* 9 Core Services Grid */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <Badge tone="mint" className="mb-2">9 Core Mobility Services</Badge>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal">
                  {lang === 'bn' ? 'গ্রামের প্রতিটি যাতায়াতের সমাধান' : 'Every Rural Journey, Organized'}
                </h2>
              </div>
              <Button variant="outline" size="sm" onClick={() => navigate('/offers')}>
                View Sightseeing Packages
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CORE_SERVICES.map((svc) => (
                <Card key={svc.id} className="p-5 flex flex-col justify-between hover:border-forest-700 transition">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <Badge tone="mint">{lang === 'bn' ? svc.badgeBn : svc.badgeEn}</Badge>
                    </div>
                    <h3 className="text-base font-extrabold text-charcoal mb-1.5">
                      {lang === 'bn' ? svc.titleBn : svc.titleEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {lang === 'bn' ? svc.descBn : svc.descEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setServiceType(svc.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:underline"
                  >
                    Select this service <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </Card>
              ))}
            </div>
          </section>

          {/* Verified Reviews Section (Strictly Genuine Data or Honest Placeholder) */}
          <section className="bg-white border-y border-slate-200/80 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="text-center max-w-2xl mx-auto mb-8">
                <Badge tone="amber" className="mb-2">100% Trip-Verified Feedback</Badge>
                <h2 className="text-2xl font-extrabold text-charcoal">
                  {lang === 'bn' ? 'যাত্রীদের প্রকৃত অভিজ্ঞতা' : 'Verified Passenger Experiences'}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Reviews can only be submitted after a completed booking — zero fabricated ratings.
                </p>
              </div>

              {publicData && publicData.reviews.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {publicData.reviews.slice(0, 6).map((rev) => (
                    <Card key={rev.review_id} className="p-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-sm text-charcoal">{rev.passenger_first_name}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-dark">
                          <Star className="h-4 w-4 fill-amber-warm text-amber-warm" /> {rev.rating}.0
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mb-2">Driver: {rev.driver_name}</p>
                      <p className="text-sm text-slate-700">{rev.comment || 'Verified completed ride.'}</p>
                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Star className="h-6 w-6" />}
                  title="Verified Reviews Placeholder — Awaiting Completed Trips"
                  description="We never publish synthetic testimonials. As passengers complete rides in Purbasthali and Chupi, their trip-verified ratings appear here automatically."
                />
              )}
            </div>
          </section>

          {/* Dual CTA: Drivers & Hotel QR Partners */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6 bg-forest-700 text-white">
                <Badge tone="amber" className="mb-3">For Local Toto Drivers</Badge>
                <h3 className="text-xl font-extrabold mb-2">Reduce Idle Stand Time & Earn More</h3>
                <p className="text-sm text-mint/90 mb-5">
                  Receive advance station pickups, Chupi tourist packages, and fair transparent payouts with optional 0%-commission passes.
                </p>
                <Button variant="amber" onClick={() => navigate('/driver-onboarding')}>
                  Register as Driver Partner
                </Button>
              </Card>

              <Card className="p-6 bg-mint/60 border-forest-200">
                <Badge tone="forest" className="mb-3">
                  <QrCode className="h-3.5 w-3.5" /> Hotel & Homestay QR Booking
                </Badge>
                <h3 className="text-xl font-extrabold text-charcoal mb-2">Instant Guest Transfers via QR</h3>
                <p className="text-sm text-slate-700 mb-5">
                  Give guests a scannable reception QR code so they can book verified totos without installing an app, while you track referral commissions.
                </p>
                <Button variant="primary" onClick={() => navigate('/contact')}>
                  Partner With RickshawRoute™
                </Button>
              </Card>
            </div>
          </section>
        </>
      )}

      {/* GUEST VERIFICATION MODAL (Before Booking Confirmation) */}
      <Modal
        open={guestModalOpen}
        onClose={() => setGuestModalOpen(false)}
        title={lang === 'bn' ? 'বুকিং নিশ্চিত করতে যাচাই করুন' : 'Verify Contact to Confirm Booking'}
      >
        {!otpSent ? (
          <form onSubmit={handleSendGuestOtp} className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-600">
              No lengthy signup needed. Enter your name, mobile, and email—we will send a quick 6-digit verification code so your driver can reach you.
            </p>
            <Input
              label="Full Name"
              placeholder="e.g. Anirban Sen"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              required
            />
            <Input
              label="10-Digit Mobile Number"
              placeholder="e.g. 9876543210"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              required
            />
            <Input
              type="email"
              label="Email Address (for 6-digit code & confirmation)"
              placeholder="you@example.com"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              required
            />
            <Button type="submit" fullWidth loading={verifyingGuest}>
              Send 6-Digit Verification Code
            </Button>
            <p className="text-center text-xs text-slate-500">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setGuestModalOpen(false);
                  navigate('/login');
                }}
                className="font-bold text-forest-700 hover:underline"
              >
                Sign in with password
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleVerifyAndBook} className="space-y-4">
            <p className="text-sm text-slate-700">
              Enter the 6-digit verification code sent to <strong>{guestEmail}</strong>.
            </p>
            <Input
              label="6-Digit Code"
              placeholder="123456"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setOtpSent(false)}>
                Back
              </Button>
              <Button type="submit" fullWidth loading={verifyingGuest || submittingBooking}>
                Verify & Confirm Ride
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
