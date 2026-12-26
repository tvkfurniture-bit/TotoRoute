import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Train
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Badge, Button, Card, Input, Select } from '../../components/ui/Primitives';

// --- 1. ABOUT PAGE ---
export const AboutPage: React.FC = () => {
  const navigate = useNavigate();
  const stages = [
    { stage: 'Stage 1 (Launch)', places: 'Purbasthali, Chupi Bird Sanctuary & Kasthashali', status: 'Active' },
    { stage: 'Stage 2', places: 'Ambika Kalna, Samudragarh & Nabadwip', status: 'Expanding' },
    { stage: 'Stage 3', places: 'Wider Purba Bardhaman & Neighbouring Rural Hubs', status: 'Planned' },
    { stage: 'Stage 4', places: 'Rural Tourism & Semi-Urban Corridors across West Bengal', status: 'Planned' },
    { stage: 'Stage 5', places: 'National Rural Mobility Network across India', status: 'Vision' }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      <div className="rounded-3xl bg-forest-700 text-white p-6 sm:p-10 shadow-soft">
        <Badge tone="amber" className="mb-3">About RickshawRoute™</Badge>
        <h1 className="text-2xl sm:text-4xl font-extrabold mb-3">
          Organizing Rural Electric Mobility, One Village at a Time
        </h1>
        <p className="text-sm sm:text-base text-mint/90 max-w-3xl leading-relaxed">
          RickshawRoute™ is an asset-light digital marketplace connecting tourists, railway passengers, families, and local homestays with verified electric <em>toto</em> drivers. Launching in Purbasthali, Purba Bardhaman, we eliminate guesswork at rural stations while creating dependable, dignified income opportunities for local owner-drivers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-extrabold text-forest-700 mb-2">Our Mission</h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Make rural transportation easier to discover, book, manage, and trust while creating better earning opportunities and digital visibility for local toto drivers.
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-extrabold text-forest-700 mb-2">Our Vision</h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Build India's connected rural mobility network—supporting passenger travel, eco-tourism circuits, local small-goods delivery, and institutional transport—one destination and one driver at a time.
          </p>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-extrabold text-charcoal mb-4">Geographic Expansion Roadmap</h2>
        <div className="space-y-3">
          {stages.map((s) => (
            <div key={s.stage} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-ivory border border-slate-200">
              <div>
                <span className="text-xs font-extrabold uppercase text-forest-700">{s.stage}</span>
                <p className="font-bold text-sm text-charcoal">{s.places}</p>
              </div>
              <Badge tone={s.status === 'Active' ? 'success' : s.status === 'Expanding' ? 'amber' : 'neutral'}>
                {s.status}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      <div className="text-center">
        <Button size="lg" onClick={() => navigate('/')}>
          Book a Toto in Purbasthali
        </Button>
      </div>
    </div>
  );
};

// --- 2. HOW IT WORKS PAGE ---
export const HowItWorksPage: React.FC = () => {
  const navigate = useNavigate();
  const sections = [
    {
      title: 'For Passengers & Tourists',
      icon: Train,
      steps: [
        'Select your pickup & destination landmarks (or scan a Hotel QR code).',
        'View transparent indicative fares and available verified local totos.',
        'Confirm quickly via email verification or account login—no app install required.',
        'Track 5-step trip milestones, call/WhatsApp your driver, and pay via Cash or Direct UPI.'
      ]
    },
    {
      title: 'For Local Toto Drivers',
      icon: ShieldCheck,
      steps: [
        'Register online with your vehicle registration and KYC documents.',
        'Once verified by Admin, toggle ONLINE whenever you are ready to accept rides.',
        'Accept or decline ride requests freely—zero forced trips.',
        'Track daily & weekly earnings clearly with optional 0%-commission passes.'
      ]
    },
    {
      title: 'For Hotels, Homestays & Institutions',
      icon: QrCode,
      steps: [
        'Register as a Partner to receive your unique printable reception QR code.',
        'Arriving guests scan the QR code or use your concierge portal to request station pickups.',
        'Track guest arrival rides in real time and earn transparent partner referral commissions.'
      ]
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <Badge tone="mint" className="mb-2">Simple 3-Sided Marketplace</Badge>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-charcoal">How RickshawRoute™ Works</h1>
        <p className="text-sm text-slate-600 mt-2">
          Designed for first-time smartphone users, visiting tourists, and busy local drivers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <Card key={sec.title} className="p-6 space-y-4">
              <div className="h-11 w-11 rounded-2xl bg-mint text-forest-700 flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-extrabold text-charcoal">{sec.title}</h2>
              <ol className="space-y-3">
                {sec.steps.map((st, idx) => (
                  <li key={st} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span className="h-5 w-5 rounded-full bg-forest-700 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={() => navigate('/')}>Try Booking Now</Button>
        <Button variant="outline" onClick={() => navigate('/driver-onboarding')}>
          Register as Driver
        </Button>
      </div>
    </div>
  );
};

// --- 3. PRICING & TRANSPARENCY PAGE ---
export const PricingPage: React.FC = () => {
  const { publicData } = useApp();
  const navigate = useNavigate();
  const zones = publicData?.zones || [];
  const cfg = publicData?.publicConfig;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <Badge tone="amber" className="mb-2">Deterministic & Transparent</Badge>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-charcoal">Fares & Driver Commission</h1>
        <p className="text-sm text-slate-600 mt-2">
          Indicative fares are calculated transparently before you book. Pay directly to your driver via Cash or UPI after trip completion.
        </p>
      </div>

      {/* Zone Fare Table */}
      <Card className="p-6 overflow-x-auto">
        <h2 className="text-lg font-extrabold text-charcoal mb-4">Active Zone Rate Cards</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <th className="py-2.5 pr-4">Zone</th>
              <th className="py-2.5 pr-4">Base Fare (First 2 km)</th>
              <th className="py-2.5 pr-4">Additional Per km</th>
              <th className="py-2.5">Platform Fee (Drivers)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {zones.length > 0 ? (
              zones.map((z) => (
                <tr key={z.zone_id}>
                  <td className="py-3 pr-4 font-bold text-charcoal">{z.zone_name}</td>
                  <td className="py-3 pr-4 rr-tabular">₹{z.base_fare_inr}</td>
                  <td className="py-3 pr-4 rr-tabular">₹{z.per_km_inr}/km</td>
                  <td className="py-3 rr-tabular">{z.commission_pct}% per completed ride</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="py-3 pr-4 font-bold">Purbasthali & Chupi (Default)</td>
                <td className="py-3 pr-4">₹30</td>
                <td className="py-3 pr-4">₹12/km</td>
                <td className="py-3">12% per completed ride</td>
              </tr>
            )}
          </tbody>
        </table>
        <p className="text-xs text-slate-500 mt-3">
          Note: Early-morning/late-night Railway Station pickups (22:00 – 05:30 IST) include a flat ₹20 convenience surcharge. Round trips apply a 1.85× multiplier (saving ~15% on the return leg).
        </p>
      </Card>

      {/* Driver Subscription Passes (Optional) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 border-forest-200">
          <Badge tone="mint" className="mb-2">Pay-Per-Ride (Default)</Badge>
          <h3 className="text-xl font-extrabold text-charcoal mb-1">
            {cfg?.defaultCommissionPct ?? 12}% Standard Commission
          </h3>
          <p className="text-sm text-slate-600 mb-4">
            Zero upfront fees or mandatory subscriptions. Drivers pay commission only on successfully completed bookings.
          </p>
          <ul className="space-y-1.5 text-xs text-slate-700">
            <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-brandSuccess" /> Free registration & digital profile</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-brandSuccess" /> Full freedom to accept or decline rides</li>
          </ul>
        </Card>

        <Card className="p-6 bg-forest-700 text-white">
          <Badge tone="amber" className="mb-2">Optional High-Volume Pass</Badge>
          <h3 className="text-xl font-extrabold mb-1">0% Commission Driver Passes</h3>
          <p className="text-sm text-mint/90 mb-4">
            Active drivers can optionally switch to a Weekly (₹{cfg?.weeklyPassInr ?? 199}) or Monthly (₹{cfg?.monthlyPassInr ?? 649}) 0%-commission pass.
          </p>
          <Button variant="amber" size="sm" onClick={() => navigate('/driver-onboarding')}>
            Join as Driver Partner
          </Button>
        </Card>
      </div>
    </div>
  );
};

// --- 4. CONTACT & PARTNER ENQUIRY PAGE ---
export const ContactPage: React.FC = () => {
  const { notify, publicData } = useApp();
  const [category, setCategory] = useState('HOTEL_PARTNER');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.submitSupportOrPartnerEnquiry({
        category,
        contact_name: name,
        contact_phone_or_email: contact,
        subject,
        message
      });
      setSubmittedId(res.ticket.ticket_id);
      notify('success', 'Enquiry submitted! Reference: ' + res.ticket.ticket_id);
      setSubject('');
      setMessage('');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to send enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-6">
      <div className="md:col-span-5 space-y-4">
        <Badge tone="forest">Get in Touch</Badge>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">
          Contact & Partner Enquiries
        </h1>
        <p className="text-sm text-slate-600">
          Are you a homestay, hotel, tour operator, or school in Purbasthali or Kalna looking for reliable toto coordination? Send us an enquiry.
        </p>

        <Card className="p-4 space-y-2.5 text-sm">
          <p className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-forest-700 shrink-0 mt-1" />
            <span>Purbasthali Operations Hub, Purba Bardhaman, West Bengal 713513</span>
          </p>
          <p className="flex items-start gap-2">
            <Building2 className="h-4 w-4 text-forest-700 shrink-0 mt-1" />
            <span>Hotel QR & Institutional Mobility Desk</span>
          </p>
          {publicData?.publicConfig.supportWhatsappNo && (
            <p className="text-xs font-semibold text-forest-700">
              Operations Support: +91-{publicData.publicConfig.supportWhatsappNo}
            </p>
          )}
        </Card>
      </div>

      <Card className="md:col-span-7 p-6">
        {submittedId ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle2 className="h-10 w-10 text-brandSuccess mx-auto" />
            <h2 className="text-lg font-extrabold text-charcoal">Enquiry Received</h2>
            <p className="text-sm text-slate-600">
              Your reference ID is <strong>{submittedId}</strong>. Our local operations team will contact you shortly.
            </p>
            <Button variant="outline" onClick={() => setSubmittedId('')}>
              Send Another Message
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select label="Enquiry Type" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="HOTEL_PARTNER">Hotel / Homestay QR Partnership</option>
              <option value="CORPORATE">School / Business Transport</option>
              <option value="SUPPORT_RIDE">Ride / Booking Support</option>
              <option value="GENERAL">General Question</option>
            </Select>
            <Input
              label="Your Name"
              placeholder="e.g. Subhajit Das"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Mobile Number or Email"
              placeholder="e.g. 9876543210 or name@hotel.com"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              required
            />
            <Input
              label="Subject"
              placeholder="e.g. QR Standee for Chupi Homestay"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
            <div>
              <label className="block text-sm font-semibold text-charcoal mb-1.5">Message</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your mobility requirement..."
                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-forest-700/20 focus:border-forest-700"
                required
              />
            </div>
            <Button type="submit" fullWidth loading={submitting}>
              <Sparkles className="h-4 w-4" /> Submit Enquiry
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
};

// --- 5. FAQS PAGE ---
export const FaqsPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = [
    {
      q: 'Do I need to install a mobile app to book a toto?',
      a: 'No. RickshawRoute™ works in any mobile browser (and can be saved to your home screen as a lightweight PWA). Hotel guests can also scan a reception QR code directly.'
    },
    {
      q: 'How is the fare calculated and paid?',
      a: 'Fares are calculated deterministically using zone base rates (starting at ₹30 for the first 2 km) or fixed sightseeing package rates. You pay the confirmed fare directly to your driver via Cash or UPI after the ride.'
    },
    {
      q: 'What is the difference between Indicative Fare and Confirmed Fare?',
      a: 'Before a driver accepts a point-to-point ride, we show a clear Indicative Estimate based on landmark distance. Fixed sightseeing packages and driver-accepted bookings show a Confirmed Fare.'
    },
    {
      q: 'Can I book an early-morning pickup at Purbasthali Railway Station?',
      a: 'Yes! Select "Railway Station Pickup & Drop", choose "Schedule Later", and enter your train number. Scheduled pickups between 22:00 and 05:30 IST include a flat ₹20 convenience surcharge and automated reminders.'
    },
    {
      q: 'How do local toto drivers join RickshawRoute™?',
      a: 'Drivers register via "Drive With Us", upload their ID/permit documents securely, and once verified by Admin can toggle ONLINE to accept rides with full autonomy.'
    }
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="text-center">
        <Badge tone="mint" className="mb-2">
          <HelpCircle className="h-3.5 w-3.5" /> Help Centre
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">Frequently Asked Questions</h1>
      </div>

      <div className="space-y-3">
        {faqs.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <Card key={item.q} className="overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-charcoal hover:bg-ivory/60"
                aria-expanded={isOpen}
              >
                <span className="text-sm sm:text-base">{item.q}</span>
                {isOpen ? <ChevronUp className="h-5 w-5 shrink-0" /> : <ChevronDown className="h-5 w-5 shrink-0" />}
              </button>
              {isOpen && (
                <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {item.a}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};

// --- 6. TERMS & PRIVACY PAGES ---
export const LegalPage: React.FC<{ type: 'terms' | 'privacy' }> = ({ type }) => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
    <Card className="p-6 sm:p-8 space-y-5 text-sm text-slate-700 leading-relaxed">
      <Badge tone="neutral">{type === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}</Badge>
      <h1 className="text-2xl font-extrabold text-charcoal">
        {type === 'terms' ? 'RickshawRoute™ Marketplace Terms' : 'RickshawRoute™ Privacy Policy'}
      </h1>
      {type === 'terms' ? (
        <>
          <p>
            RickshawRoute™ operates as a digital mobility marketplace connecting passengers and partner institutions with independent, verified local electric <em>toto</em> drivers. RickshawRoute™ does not own vehicles or employ drivers directly.
          </p>
          <p>
            <strong>Fares & Payment:</strong> Point-to-point estimates are indicative until accepted by a driver or confirmed in a fixed sightseeing package. Passengers settle rides directly with drivers in Cash or UPI upon trip completion.
          </p>
          <p>
            <strong>Cancellations & Parcels:</strong> Passengers may cancel bookings prior to trip start. Local parcel coordination is restricted strictly to lawful, non-hazardous small goods suitable for electric rickshaws.
          </p>
        </>
      ) : (
        <>
          <p>
            We collect only the essential details required to coordinate safe local rides: your name, phone number, email address, and pickup/drop landmarks. Passwords are stored using salted SHA-256 cryptographic hashes and are never stored in plaintext.
          </p>
          <p>
            <strong>Driver KYC Privacy:</strong> Verification documents uploaded by drivers are stored in private, restricted-access administrative storage and are never shared publicly.
          </p>
          <p>
            <strong>Contact Isolation:</strong> Passenger phone numbers are shared only with the confirmed assigned driver for active trip coordination.
          </p>
        </>
      )}
    </Card>
  </div>
);
