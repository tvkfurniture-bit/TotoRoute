import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Compass,
  Copy,
  MapPin,
  MessageCircle,
  Sparkles,
  Tag,
  Users
} from 'lucide-react';
import { EXPLORE_ATTRACTIONS } from '../../config/constants';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { PackageItem } from '../../types';
import { Badge, Button, Card, EmptyState, Input, Modal, Select, SkeletonCard } from '../../components/ui/Primitives';
import { DestinationArtwork } from '../../components/visuals/Illustrations';

export const ExploreAndOffersPage: React.FC<{ initialMode?: 'explore' | 'offers' }> = ({
  initialMode
}) => {
  const { lang, user, publicData, bootstrapLoading, notify } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const mode: 'explore' | 'offers' =
    initialMode || (location.pathname.includes('offers') ? 'offers' : 'explore');

  const packages = publicData?.packages || [];
  const [selectedPkg, setSelectedPkg] = useState<PackageItem | null>(null);

  // Smart Itinerary Planner state
  const [hours, setHours] = useState(4);
  const [groupSize, setGroupSize] = useState(2);
  const [arrival, setArrival] = useState('Purbasthali Railway Station');
  const [interests, setInterests] = useState('Migratory birds, riverfront & rural heritage');
  const [planning, setPlanning] = useState(false);
  const [planResult, setPlanResult] = useState<{
    usedAi: boolean;
    provider: string;
    summary: string;
    recommendedPackage: PackageItem | null;
  } | null>(null);

  const handlePlanItinerary = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlanning(true);
    try {
      const res = await api.suggestItinerary({
        hours_available: hours,
        group_size: groupSize,
        arrival_landmark: arrival,
        interests
      });
      setPlanResult(res);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to generate itinerary right now.');
    } finally {
      setPlanning(false);
    }
  };

  const buildShareUrl = (pkgId: string) => {
    const base = window.location.href.split('#')[0];
    const refPart = user?.referral_code ? `&ref=${encodeURIComponent(user.referral_code)}` : '';
    return `${base}#/?package=${encodeURIComponent(pkgId)}${refPart}`;
  };

  const handleCopyShareLink = async (pkg: PackageItem) => {
    const url = buildShareUrl(pkg.package_id);
    try {
      await navigator.clipboard.writeText(url);
      notify('success', lang === 'bn' ? 'শেয়ার লিংক কপি হয়েছে!' : 'Package share link copied!');
    } catch {
      notify('info', url);
    }
  };

  const handleWhatsAppShare = (pkg: PackageItem) => {
    const url = buildShareUrl(pkg.package_id);
    const msg = `Check out "${pkg.title}" on RickshawRoute™ (₹${pkg.fixed_fare_inr}, ${pkg.duration_hours} hrs): ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-10">
      {/* Mode Switch Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge tone="mint" className="mb-2">
            {mode === 'explore' ? (
              <>
                <Compass className="h-3.5 w-3.5" /> {lang === 'bn' ? 'পূর্বস্থলী ও কালনা ভ্রমণ' : 'Destination Discovery'}
              </>
            ) : (
              <>
                <Tag className="h-3.5 w-3.5" /> {lang === 'bn' ? 'নির্ধারিত ভ্রমণ প্যাকেজ' : 'Curated Packages & Offers'}
              </>
            )}
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">
            {mode === 'explore'
              ? lang === 'bn'
                ? 'পূর্বস্থলী ও পার্শ্ববর্তী দর্শনীয় স্থান'
                : 'Explore Purbasthali & Heritage Circuits'
              : lang === 'bn'
              ? 'ট্যুরিস্ট ও ফুল-ডে টোটো প্যাকেজ'
              : 'Sightseeing & Full-Day Toto Packages'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {mode === 'explore'
              ? 'Landmark distances, visiting hours, and instant electric toto connections from local stations.'
              : 'Transparent fixed-rate sightseeing packages confirmed directly with verified local drivers.'}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200 shadow-sm self-start">
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
              mode === 'explore' ? 'bg-forest-700 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Explore Places
          </button>
          <button
            type="button"
            onClick={() => navigate('/offers')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
              mode === 'offers' ? 'bg-forest-700 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Packages ({packages.length})
          </button>
        </div>
      </div>

      {/* EXPLORE PURBASTHALI ATTRACTIONS */}
      {mode === 'explore' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {EXPLORE_ATTRACTIONS.map((attr) => (
            <Card key={attr.id} className="overflow-hidden flex flex-col">
              <DestinationArtwork theme={attr.visualTheme} className="h-44 w-full" />
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <Badge tone="amber">{attr.distanceFromStation}</Badge>
                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {lang === 'bn' ? attr.bestTimeBn : attr.bestTimeEn}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-charcoal mb-1.5">
                    {lang === 'bn' ? attr.titleBn : attr.titleEn}
                  </h2>
                  <p className="text-sm text-slate-600 mb-3">
                    {lang === 'bn' ? attr.subtitleBn : attr.subtitleEn}
                  </p>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {(lang === 'bn' ? attr.highlightsBn : attr.highlightsEn).map((h) => (
                      <li key={h} className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-forest-700 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate(`/?destination=${encodeURIComponent(attr.landmarkId)}`)}
                  >
                    Book Toto Here <ArrowRight className="h-4 w-4" />
                  </Button>
                  {attr.recommendedPackageId && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate(`/?package=${encodeURIComponent(attr.recommendedPackageId)}`)}
                    >
                      Book Sightseeing Package
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* TOURIST PACKAGES / OFFERS GRID */}
      <section className="space-y-5">
        {mode === 'explore' && (
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-charcoal">
              {lang === 'bn' ? 'জনপ্রিয় সাইটসিয়িং প্যাকেজ' : 'Recommended Sightseeing Packages'}
            </h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/offers')}>
              View All Packages →
            </Button>
          </div>
        )}

        {bootstrapLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SkeletonCard lines={4} />
            <SkeletonCard lines={4} />
          </div>
        ) : packages.length === 0 ? (
          <EmptyState
            icon={<Tag className="h-6 w-6" />}
            title="No Packages Loaded Yet"
            description="Connect your Google Apps Script backend or configure active sightseeing packages in Admin."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {packages.map((pkg) => (
              <Card key={pkg.package_id} className="p-5 sm:p-6 flex flex-col justify-between hover:border-forest-700 transition">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="forest">{pkg.duration_hours} Hours</Badge>
                      <Badge tone="mint">~{pkg.distance_km_est} km</Badge>
                      <Badge tone="neutral">
                        <Users className="h-3 w-3" /> Max {pkg.max_passengers}
                      </Badge>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-2xl font-extrabold text-forest-700 rr-tabular">
                        ₹{pkg.fixed_fare_inr}
                      </span>
                      <span className="block text-[11px] text-slate-500">Per Toto</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-extrabold text-charcoal mb-1.5">
                    {lang === 'bn' ? pkg.title_bn : pkg.title}
                  </h3>
                  <p className="text-sm text-slate-600 mb-3">
                    {lang === 'bn' ? pkg.short_desc_bn : pkg.short_desc}
                  </p>

                  {pkg.itinerary.length > 0 && (
                    <div className="rounded-xl bg-ivory p-3 mb-3">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Circuit Stops
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-charcoal font-medium">
                        {pkg.itinerary.map((stop, idx) => (
                          <React.Fragment key={stop}>
                            <span>{stop}</span>
                            {idx < pkg.itinerary.length - 1 && (
                              <span className="text-forest-700 font-bold">→</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleWhatsAppShare(pkg)}
                      className="min-h-[40px] px-3 rounded-xl bg-mint/70 text-forest-800 hover:bg-mint text-xs font-bold inline-flex items-center gap-1"
                      title="Share on WhatsApp"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> Share
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyShareLink(pkg)}
                      className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold inline-flex items-center gap-1"
                      title="Copy link"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setSelectedPkg(pkg)}>
                      Details
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/?package=${encodeURIComponent(pkg.package_id)}`)}
                    >
                      Book Now
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* SMART / AI SIGHTSEEING ITINERARY ASSISTANT */}
      <Card className="p-5 sm:p-7 bg-forest-50 border-forest-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <Badge tone="forest" className="mb-2">
              <Sparkles className="h-3.5 w-3.5 text-amber-warm" /> Smart Trip Planner
            </Badge>
            <h2 className="text-xl font-extrabold text-charcoal mb-2">
              {lang === 'bn' ? 'কত ঘণ্টার সময় আছে? রুট সাজিয়ে নিন' : 'Need Help Choosing a Rural Circuit?'}
            </h2>
            <p className="text-sm text-slate-600">
              Tell us your arrival station, available hours, and group size. Our planner recommends the best verified package with exact toto count and transparent pricing.
            </p>
          </div>

          <form onSubmit={handlePlanItinerary} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Available Time"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
            >
              <option value={2}>2 Hours (Quick Express)</option>
              <option value={4}>4 Hours (Half-Day Trail)</option>
              <option value={8}>8 Hours (Full-Day Charter)</option>
            </Select>
            <Input
              type="number"
              min={1}
              max={20}
              label="Group Size"
              value={groupSize}
              onChange={(e) => setGroupSize(Math.max(1, Number(e.target.value) || 1))}
            />
            <Input
              label="Arrival Landmark"
              value={arrival}
              onChange={(e) => setArrival(e.target.value)}
            />
            <Input
              label="Interests"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
            />
            <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
              <Button type="submit" loading={planning}>
                <Sparkles className="h-4 w-4" /> Suggest Itinerary
              </Button>
            </div>

            {planResult && (
              <div className="sm:col-span-2 mt-2 rounded-2xl bg-white p-4 border border-forest-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-forest-700">Suggested Plan</span>
                  <Badge tone="neutral">
                    {planResult.usedAi ? 'Gemini AI' : 'Smart Rule Match'}
                  </Badge>
                </div>
                <p className="text-sm text-charcoal whitespace-pre-line leading-relaxed">
                  {planResult.summary}
                </p>
                {planResult.recommendedPackage && (
                  <Button
                    size="sm"
                    onClick={() =>
                      navigate(`/?package=${encodeURIComponent(planResult.recommendedPackage!.package_id)}`)
                    }
                  >
                    Book {planResult.recommendedPackage.title}
                  </Button>
                )}
              </div>
            )}
          </form>
        </div>
      </Card>

      {/* Package Details Modal */}
      <Modal
        open={Boolean(selectedPkg)}
        onClose={() => setSelectedPkg(null)}
        title={selectedPkg ? (lang === 'bn' ? selectedPkg.title_bn : selectedPkg.title) : ''}
      >
        {selectedPkg && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone="forest">₹{selectedPkg.fixed_fare_inr} / Toto</Badge>
              <Badge tone="mint">{selectedPkg.duration_hours} Hours</Badge>
              <Badge tone="amber">Up to {selectedPkg.max_passengers} Passengers</Badge>
            </div>
            <p className="text-sm text-slate-700">
              {lang === 'bn' ? selectedPkg.short_desc_bn : selectedPkg.short_desc}
            </p>
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">Itinerary</h4>
              <ol className="list-decimal list-inside space-y-1 text-sm text-charcoal">
                {selectedPkg.itinerary.map((stop) => (
                  <li key={stop}>{stop}</li>
                ))}
              </ol>
            </div>
            <div className="rounded-xl bg-ivory p-3 text-xs text-slate-700">
              <strong>Inclusions:</strong> {selectedPkg.inclusions || 'Electric toto & verified local driver'}
            </div>
            <Button
              fullWidth
              onClick={() => {
                const id = selectedPkg.package_id;
                setSelectedPkg(null);
                navigate(`/?package=${encodeURIComponent(id)}`);
              }}
            >
              Book This Package Now
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};
