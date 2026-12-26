import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  Car,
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
  MatchedDriverPreview,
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

  // Screen 1 State
  const [step, setStep] = useState<ScreenStep>('SEARCH');
  const [pickupLandmarkId, setPickupLandmarkId] = useState('LMK-PBS-STN');
  const [dropLandmarkId, setDropLandmarkId] = useState('LMK-CHUPI-CHAR');
  const [pickupLocation, setPickupLocation] = useState('Purbasthali Railway Station');
  const [dropLocation, setDropLocation] = useState('Chupi Bird Sanctuary (Pakhiralay)');

  // Compact Options State
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [zoneId, setZoneId] = useState('ZON-PURBASTHALI');
  const [serviceType, setServiceType] = useState<ServiceType>('POINT_TO_POINT');
  const [packageId, setPackageId] = useState('');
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

  // Screen 2 Discovery State
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [fareEstimate, setFareEstimate] = useState<FareEstimate | null>(null);
  const [availableDrivers, setAvailableDrivers] = useState<AvailableTotoOption[]>([]);
  const [dispatchNote, setDispatchNote] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');

  // Guest Verification Modal State
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [verifyingGuest, setVerifyingGuest] = useState(false);

  // Screen 3 Confirmation State
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [matchedDriver, setMatchedDriver] = useState<MatchedDriverPreview | null>(null);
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
        setDropLocation(lang === 'bn' ? matched.title_bn : matched.title);
        setEstimatedKm(matched.distance_km_est);
        setShowAdvancedOptions(true);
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
      notify('warning', lang === 'bn' ? 'এই ব্রাউজারে জিপিএস পাওয়া যায়নি।' : 'GPS is not supported on this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coordsLabel = `GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`;
        setPickupLandmarkId('');
        setPickupLocation(coordsLabel);
        notify('success', lang === 'bn' ? 'বর্তমান অবস্থান নেওয়া হয়েছে।' : 'Current coordinates captured.');
      },
      () => {
        notify('info', lang === 'bn' ? 'অনুগ্রহ করে নিকটবর্তী ল্যান্ডমার্ক বেছে নিন।' : 'Location permission declined. Please select your nearest landmark.');
      },
      { timeout: 8000 }
    );
  };

  const handleFindTotos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pickupLocation.trim().length < 2 || dropLocation.trim().length < 2) {
      notify('error', lang === 'bn' ? 'পিকআপ ও গন্তব্য স্থান আবশ্যক।' : 'Please enter both pickup and destination landmarks.');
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
      setMatchedDriver(res.matched_driver);
      setWhatsappShareLink(res.whatsappShareLink);
      setStep('CONFIRMED');
      notify('success', lang === 'bn' ? 'রাইড অনুরোধ সফলভাবে সম্পন্ন হয়েছে!' : 'Ride request submitted!');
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
      notify('success', lang === 'bn' ? '৬-সংখ্যার কোড ইমেইলে পাঠানো হয়েছে।' : '6-digit verification code sent to your email.');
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
    setMatchedDriver(null);
    setFareEstimate(null);
  };

  return (
    <div>
      {/* SCREEN 1 / 2 / 3 CORE PASSENGER FLOW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-8">
        {/* SCREEN 1: DISCOVER & QUICK BOOK A TOTO (MATCHES IMAGE #1) */}
        {step === 'SEARCH' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              {/* Forest Green Header Card */}
              <div className="rounded-3xl bg-forest-700 text-white p-5 sm:p-7 shadow-soft">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs sm:text-sm font-bold tracking-wide text-mint uppercase">
                    {lang === 'bn' ? 'পূর্বস্থলী • চুপি • কালনা' : 'Purbasthali • Chupi • Kalna'}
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

              {/* Segmented Top Toggle: Book a Toto | Explore Places */}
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

              {/* Form Card (Where would you like to go? -> Inputs FIRST as in Image #1) */}
              <Card className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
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
                      onClick={() => {
                        setScheduleMode('LATER');
                        setShowAdvancedOptions(true);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        scheduleMode === 'LATER' ? 'bg-forest-700 text-white' : 'text-slate-600'
                      }`}
                    >
                      {t('scheduleLater')}
                    </button>
                  </div>
                </div>

                <form onSubmit={handleFindTotos} className="space-y-4">
                  {/* 1. Pickup Landmark Input First */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-sm font-semibold text-charcoal">
                        {t('pickupLandmark')}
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
                        aria-label="Quick pickup landmark preset"
                        value={pickupLandmarkId}
                        onChange={(e) => handleSelectPickupLandmark(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-ivory px-3 text-sm text-charcoal mb-1"
                      >
                        <option value="">{lang === 'bn' ? 'বাছাই করা পিকআপ ল্যান্ডমার্ক...' : 'Preset Landmark Dropdown...'}</option>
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

                  {/* 2. Destination Landmark Input Second */}
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-charcoal">
                      {t('destinationLandmark')}
                    </label>
                    {zoneLandmarks.length > 0 && (
                      <select
                        aria-label="Quick destination landmark preset"
                        value={dropLandmarkId}
                        onChange={(e) => handleSelectDropLandmark(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-ivory px-3 text-sm text-charcoal mb-1"
                      >
                        <option value="">{lang === 'bn' ? 'বাছাই করা গন্তব্য ল্যান্ডমার্ক...' : 'Preset Landmark Dropdown...'}</option>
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

                  {/* Expandable Ride Customization Options (Zone, Service, Schedule, Groups) */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAdvancedOptions((v) => !v)}
                      className="text-xs font-bold text-forest-700 hover:underline inline-flex items-center gap-1"
                    >
                      {showAdvancedOptions
                        ? (lang === 'bn' ? '− অপশন সংক্ষেপ করুন' : '− Hide Ride Options')
                        : (lang === 'bn' ? '+ সার্ভিস ও সময় পরিবর্তন করুন' : '+ More Ride Options (Service, Zone, Group, Schedule)')}
                    </button>

                    {showAdvancedOptions && (
                      <div className="mt-3 p-4 rounded-2xl bg-ivory border border-slate-200 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Select
                            label={lang === 'bn' ? 'সার্ভিস জোন' : 'Service Zone'}
                            value={zoneId}
                            onChange={(e) => setZoneId(e.target.value)}
                          >
                            {zones.map((z) => (
                              <option key={z.zone_id} value={z.zone_id}>
                                {lang === 'bn' ? z.zone_name_bn : z.zone_name}
                              </option>
                            ))}
                          </Select>

                          <Select
                            label={lang === 'bn' ? 'সার্ভিসের ধরন' : 'Ride Type'}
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
                            <option value="">-- Choose Package --</option>
                            {packages.map((pkg) => (
                              <option key={pkg.package_id} value={pkg.package_id}>
                                {lang === 'bn' ? pkg.title_bn : pkg.title} — ₹{pkg.fixed_fare_inr}
                              </option>
                            ))}
                          </Select>
                        )}

                        {scheduleMode === 'LATER' && (
                          <Input
                            type="datetime-local"
                            label={t('scheduledPickupTime')}
                            icon={<CalendarClock className="h-4 w-4" />}
                            value={pickupDatetime}
                            onChange={(e) => setPickupDatetime(e.target.value)}
                            required
                          />
                        )}

                        {serviceType === 'RAILWAY_PICKUP' && (
                          <Input
                            label={t('trainNumberOptional')}
                            placeholder="e.g. 37917 Howrah–Katwa Local"
                            icon={<Train className="h-4 w-4" />}
                            value={trainNumber}
                            onChange={(e) => setTrainNumber(e.target.value)}
                          />
                        )}

                        {serviceType === 'LOCAL_PARCEL' && (
                          <Input
                            label={t('parcelDetailsLabel')}
                            placeholder="e.g. 1 grocery bag / sealed documents (<10 kg)"
                            icon={<Package className="h-4 w-4" />}
                            value={parcelDetails}
                            onChange={(e) => setParcelDetails(e.target.value)}
                            required
                          />
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
                          <Input
                            type="number"
                            min={1}
                            max={20}
                            label={t('passengerCount')}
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
                            label={t('totosNeeded')}
                            value={totoCount}
                            onChange={(e) => setTotoCount(Math.max(1, Math.min(5, Number(e.target.value) || 1)))}
                          />
                          <label className="col-span-2 sm:col-span-1 flex items-center gap-2 min-h-[48px] px-3 rounded-xl border border-slate-200 bg-white cursor-pointer text-xs font-semibold">
                            <input
                              type="checkbox"
                              checked={isRoundTrip}
                              onChange={(e) => setIsRoundTrip(e.target.checked)}
                              className="h-4 w-4 accent-forest-700"
                            />
                            <span>{t('roundTripOption')}</span>
                          </label>
                        </div>
                      </div>
                    )}
                  </div>

                  {searchError && <ErrorBanner message={searchError} />}

                  <Button type="submit" size="lg" fullWidth loading={searching}>
                    {t('findAvailableTotos')}
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </form>
              </Card>

              {/* Popular Local Destinations Strip (Directly from Image #1) */}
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
                    {lang === 'bn' ? 'সব দর্শনীয় স্থান →' : 'Explore All →'}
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
                      label: lang === 'bn' ? 'পূর্বস্থলী স্টেশন' : 'Railway Station',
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
                        notify('info', `${item.label} selected.`);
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

            {/* Right Column: Hero Mobility Visual Showcase */}
            <div className="lg:col-span-5 space-y-4">
              <HeroMobilityShowcase lang={lang} />

              <Card className="p-5 bg-mint/45 border-forest-200">
                <h3 className="text-sm font-extrabold text-forest-800 mb-3 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-forest-700" />
                  {lang === 'bn' ? 'গ্রামীণ বাংলার উপযোগী বিশেষ সুবিধা' : 'Designed for Rural Mobility'}
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-charcoal">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brandSuccess shrink-0 mt-0.5" />
                    <span>
                      {lang === 'bn'
                        ? 'বুক করার আগেই স্বচ্ছ আনুমানিক ভাড়া দেখে নিন'
                        : 'Transparent indicative fare breakdown before booking'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brandSuccess shrink-0 mt-0.5" />
                    <span>
                      {lang === 'bn'
                        ? 'স্থানীয় যাচাইকৃত টোটো চালক ও নির্দিষ্ট পিকআপ পয়েন্ট'
                        : 'Verified local toto owner-drivers & landmark pickup points'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brandSuccess shrink-0 mt-0.5" />
                    <span>
                      {lang === 'bn'
                        ? 'নগদ বা সরাসরি চালকের ইউপিআই-তে (UPI) পেমেন্ট'
                        : 'Pay directly via Cash or Driver UPI after arrival'}
                    </span>
                  </li>
                </ul>
              </Card>
            </div>
          </div>
        )}

        {/* SCREEN 2: SELECT YOUR RIDE (COMPLIES WITH SCREEN 2 SPEC) */}
        {step === 'SELECT_RIDE' && fareEstimate && (
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={() => setStep('SEARCH')}>
                ← {t('editRoute')}
              </Button>
              <Badge tone="mint">
                {pickupLocation} → {dropLocation}
              </Badge>
            </div>

            {/* Fare Banner */}
            <Card className="p-5 bg-forest-700 text-white">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-mint font-bold">
                    {fareEstimate.is_fare_confirmed ? t('confirmedFare') : t('indicativeFare')}
                  </span>
                  <p className="text-3xl font-extrabold rr-tabular mt-0.5">₹{fareEstimate.fare_inr}</p>
                  <p className="text-xs text-mint/85 mt-1">
                    ~{fareEstimate.estimated_km} km • {fareEstimate.toto_count} Toto(s) • {t('cashOrUpi')}
                  </p>
                </div>
                <Badge tone="amber">
                  {fareEstimate.is_fare_confirmed ? 'Fixed Package' : 'Estimate'}
                </Badge>
              </div>
            </Card>

            <div className="text-xs font-semibold text-slate-600 px-1">{dispatchNote}</div>

            {/* Available Driver Options */}
            <div className="space-y-3">
              {availableDrivers.map((drv) => (
                <Card key={drv.driver_id} className="p-4 sm:p-5 hover:border-forest-700 transition">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-base text-charcoal">{drv.driver_name}</span>
                        <Badge tone="success">{drv.request_status_label}</Badge>
                        {drv.rating_count > 0 ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-dark">
                            <Star className="h-3.5 w-3.5 fill-amber-warm text-amber-warm" />
                            {drv.rating_avg} ({drv.rating_count})
                          </span>
                        ) : (
                          <Badge tone="neutral">Verified Partner</Badge>
                        )}
                      </div>

                      {/* Screen 2 Required Indicators */}
                      <p className="text-xs text-slate-600">
                        {t('vehicleRegNo')}: <strong>{drv.toto_reg_no}</strong> • {drv.seating_capacity} {t('seatsCapacity')} • {drv.languages}
                      </p>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-forest-700" />
                        <span><strong>{t('distanceFromPickup')}:</strong> {drv.pickup_proximity_label}</span>
                      </p>
                      <p className="text-xs text-forest-700 font-semibold">
                        Estimated arrival: {drv.estimated_pickup_window}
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

              {/* Auto-Match Option */}
              <Card className="p-5 bg-mint/40 border-forest-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="h-4 w-4 text-forest-700" />
                      <h3 className="font-extrabold text-charcoal">
                        {availableDrivers.length > 0 ? t('autoMatchOption') : t('priorityQueueOption')}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600">
                      {availableDrivers.length > 0 ? t('autoMatchDesc') : t('priorityQueueDesc')}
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

        {/* SCREEN 3: BOOKING CONFIRMATION (COMPLIES WITH SCREEN 3 SPEC) */}
        {step === 'CONFIRMED' && confirmedBooking && (
          <div className="max-w-xl mx-auto space-y-4">
            <Card className="p-6 border-2 border-forest-700 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-brandSuccess">
                  <CheckCircle2 className="h-6 w-6" />
                  <h2 className="text-xl font-extrabold text-charcoal">{t('bookingConfirmed')}</h2>
                </div>
                <StatusBadge status={confirmedBooking.status} />
              </div>

              {/* Screen 3 Assigned Driver Identity Card */}
              {matchedDriver ? (
                <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 rounded-2xl bg-mint text-forest-700 flex items-center justify-center overflow-hidden shrink-0 border border-forest-200">
                      {matchedDriver.photo_url ? (
                        <img
                          src={matchedDriver.photo_url}
                          alt={matchedDriver.full_name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Car className="h-7 w-7" />
                      )}
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase text-slate-500">
                        {t('assignedDriver')}
                      </span>
                      <p className="font-extrabold text-base text-charcoal">{matchedDriver.full_name}</p>
                      <p className="text-xs text-slate-600">
                        {t('vehicleRegNo')}: <strong>{matchedDriver.toto_reg_no}</strong> • {matchedDriver.seating_capacity} {t('seatsCapacity')}
                      </p>
                      {matchedDriver.rating_avg > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-dark">
                          <Star className="h-3 w-3 fill-amber-warm text-amber-warm" /> {matchedDriver.rating_avg}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge tone="success">{t('readyToAccept')}</Badge>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-ivory border border-slate-200 text-xs text-slate-700">
                  {confirmedBooking.status === 'OFFERED'
                    ? t('awaitingDriverAcceptance')
                    : t('inPriorityQueueNotice')}
                </div>
              )}

              {/* Booking Details Card */}
              <div className="rounded-2xl bg-ivory p-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">{t('bookingId')}</span>
                  <span className="font-extrabold text-forest-700 font-mono">{confirmedBooking.booking_id}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">{t('pickupLandmark')}</span>
                  <span className="font-semibold text-right">{confirmedBooking.pickup_location}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">{t('destinationLandmark')}</span>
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

              {/* Primary Call Driver CTA + WhatsApp Action */}
              <div className="space-y-2">
                <Button
                  size="lg"
                  fullWidth
                  variant="primary"
                  onClick={() => navigate('/bookings')}
                >
                  <Phone className="h-5 w-5" />
                  {t('callDriverNow')}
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

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={resetToSearch}
                  className="text-xs font-bold text-forest-700 hover:underline py-1"
                >
                  {t('bookAnotherRide')}
                </button>
              </div>
            </Card>
          </div>
        )}
      </section>

      {/* MARKETING SECTIONS BELOW FOLD ON SEARCH STEP */}
      {step === 'SEARCH' && (
        <>
          {/* Honest Platform Stats */}
          <section className="bg-white border-y border-slate-200/80 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-forest-700 rr-tabular">
                  {publicData?.stats.verifiedDriversCount ?? '—'}
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  {lang === 'bn' ? 'যাচাইকৃত স্থানীয় টোটো চালক' : 'Verified Local Toto Drivers'}
                </p>
              </div>
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-forest-700 rr-tabular">
                  {publicData?.stats.activeZonesCount ?? 3}
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  {lang === 'bn' ? 'সক্রিয় গ্রামীণ জোন' : 'Active Rural Mobility Zones'}
                </p>
              </div>
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-forest-700 rr-tabular">
                  {publicData?.stats.completedRidesCount ?? '—'}
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  {lang === 'bn' ? 'সম্পন্ন গ্রামীণ রাইড' : 'Completed Connected Rides'}
                </p>
              </div>
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-forest-700 rr-tabular">
                  ₹{publicData?.publicConfig.baseFareInr ?? 30}
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  {lang === 'bn' ? 'স্বচ্ছ বেস ভাড়া (প্রথম ২ কিমি)' : 'Transparent Base Fare (First 2 km)'}
                </p>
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
                {lang === 'bn' ? 'সাইটসিয়িং প্যাকেজ দেখুন' : 'View Sightseeing Packages'}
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
                      setShowAdvancedOptions(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:underline"
                  >
                    {lang === 'bn' ? 'এই সার্ভিস নির্বাচন করুন' : 'Select this service'} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </Card>
              ))}
            </div>
          </section>
        </>
      )}

      {/* GUEST VERIFICATION MODAL */}
      <Modal
        open={guestModalOpen}
        onClose={() => setGuestModalOpen(false)}
        title={t('verifyToConfirm')}
      >
        {!otpSent ? (
          <form onSubmit={handleSendGuestOtp} className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-600">
              {t('noSignupNeeded')}
            </p>
            <Input
              label={t('fullNameLabel')}
              placeholder="e.g. Subir Karmakar"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              required
            />
            <Input
              label={t('mobileLabel')}
              placeholder="e.g. 9876543210"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              required
            />
            <Input
              type="email"
              label={t('emailLabel')}
              placeholder="you@example.com"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              required
            />
            <Button type="submit" fullWidth loading={verifyingGuest}>
              {t('sendVerificationCode')}
            </Button>
            <p className="text-center text-xs text-slate-500">
              <button
                type="button"
                onClick={() => {
                  setGuestModalOpen(false);
                  navigate('/login');
                }}
                className="font-bold text-forest-700 hover:underline"
              >
                {t('signInExisting')}
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleVerifyAndBook} className="space-y-4">
            <p className="text-sm text-slate-700">
              {t('enterCodePrompt')} (<strong>{guestEmail}</strong>).
            </p>
            <Input
              label="6-Digit Verification Code"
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
                {t('verifyAndConfirmBtn')}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
