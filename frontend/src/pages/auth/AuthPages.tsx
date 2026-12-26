import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Car, KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { UserRole } from '../../types';
import { Badge, Button, Card, Input, Modal, Select } from '../../components/ui/Primitives';

function routeForRole(role: UserRole): string {
  if (role === 'ADMIN') return '/admin';
  if (role === 'DRIVER') return '/driver';
  if (role === 'PARTNER') return '/partner';
  return '/bookings';
}

// --- 1. LOGIN PAGE ---
export const LoginPage: React.FC = () => {
  const { applyAuthSession, notify } = useApp();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [persist, setPersist] = useState(true);
  const [loading, setLoading] = useState(false);

  // Admin Bootstrap Modal state
  const [bootstrapOpen, setBootstrapOpen] = useState(false);
  const [bootstrapKey, setBootstrapKey] = useState('');
  const [admName, setAdmName] = useState('');
  const [admEmail, setAdmEmail] = useState('');
  const [admPhone, setAdmPhone] = useState('');
  const [admPass, setAdmPass] = useState('');
  const [bootstrapping, setBootstrapping] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.loginUser({ identifier, password });
      applyAuthSession(res, persist);
      notify('success', `Welcome back, ${res.user.full_name}!`);
      navigate(routeForRole(res.user.role));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setBootstrapping(true);
    try {
      const res = await api.bootstrapAdmin({
        bootstrap_key: bootstrapKey,
        full_name: admName,
        email: admEmail,
        phone: admPhone,
        password: admPass
      });
      applyAuthSession(res, false);
      setBootstrapOpen(false);
      notify('success', 'Administrator account initialized!');
      navigate('/admin');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Admin setup failed.');
    } finally {
      setBootstrapping(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8 sm:py-12">
      <Card className="p-6 sm:p-8 space-y-5">
        <div className="text-center">
          <Badge tone="mint" className="mb-2">RickshawRoute™ Account</Badge>
          <h1 className="text-2xl font-extrabold text-charcoal">Sign In</h1>
          <p className="text-xs text-slate-500 mt-1">
            Passengers, Driver Partners, Hotel Partners & Operations Admin
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            label="Email or 10-Digit Mobile"
            placeholder="e.g. 9876543210 or name@example.com"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
          <Input
            type="password"
            label="Password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={persist}
              onChange={(e) => setPersist(e.target.checked)}
              className="h-4 w-4 accent-forest-700"
            />
            Keep me signed in on this device
          </label>
          <Button type="submit" fullWidth loading={loading}>
            <KeyRound className="h-4 w-4" /> Sign In
          </Button>
        </form>

        <div className="pt-4 border-t border-slate-100 space-y-2 text-center text-xs text-slate-600">
          <p>
            New passenger or hotel?{' '}
            <Link to="/register" className="font-bold text-forest-700 hover:underline">
              Create an account
            </Link>
          </p>
          <p>
            Local toto driver?{' '}
            <Link to="/driver-onboarding" className="font-bold text-forest-700 hover:underline">
              Register your toto here
            </Link>
          </p>
          <button
            type="button"
            onClick={() => setBootstrapOpen(true)}
            className="text-[11px] text-slate-400 hover:text-charcoal underline pt-2"
          >
            First-time Admin Setup
          </button>
        </div>
      </Card>

      <Modal open={bootstrapOpen} onClose={() => setBootstrapOpen(false)} title="Initialize Admin Account">
        <form onSubmit={handleAdminBootstrap} className="space-y-3">
          <p className="text-xs text-slate-600">
            Requires the <code>ADMIN_BOOTSTRAP_KEY</code> stored in your Google Apps Script <strong>Script Properties</strong>.
          </p>
          <Input
            type="password"
            label="Admin Bootstrap Key"
            value={bootstrapKey}
            onChange={(e) => setBootstrapKey(e.target.value)}
            required
          />
          <Input
            label="Admin Full Name"
            value={admName}
            onChange={(e) => setAdmName(e.target.value)}
            required
          />
          <Input
            type="email"
            label="Admin Email"
            value={admEmail}
            onChange={(e) => setAdmEmail(e.target.value)}
            required
          />
          <Input
            label="10-Digit Mobile"
            value={admPhone}
            onChange={(e) => setAdmPhone(e.target.value)}
            required
          />
          <Input
            type="password"
            label="Admin Password (min 10 chars)"
            value={admPass}
            onChange={(e) => setAdmPass(e.target.value)}
            required
          />
          <Button type="submit" fullWidth loading={bootstrapping}>
            <ShieldCheck className="h-4 w-4" /> Create Admin Account
          </Button>
        </form>
      </Modal>
    </div>
  );
};

// --- 2. PASSENGER & HOTEL PARTNER REGISTRATION PAGE ---
export const RegisterPage: React.FC = () => {
  const { applyAuthSession, referralRef, notify } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState<'PASSENGER' | 'PARTNER'>('PASSENGER');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [hotelName, setHotelName] = useState('');
  const [referredBy, setReferredBy] = useState(referralRef || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.registerUser({
        role,
        full_name: fullName,
        email,
        phone,
        password,
        hotel_name: role === 'PARTNER' ? hotelName : '',
        referred_by: referredBy
      });
      applyAuthSession(res, true);
      notify('success', 'Account created successfully!');
      navigate(routeForRole(res.user.role));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-8 sm:py-12">
      <Card className="p-6 sm:p-8 space-y-5">
        <div className="text-center">
          <Badge tone="mint" className="mb-2">Join RickshawRoute™</Badge>
          <h1 className="text-2xl font-extrabold text-charcoal">Create Account</h1>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-ivory border border-slate-200">
          <button
            type="button"
            onClick={() => setRole('PASSENGER')}
            className={`min-h-[44px] rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
              role === 'PASSENGER' ? 'bg-forest-700 text-white' : 'text-slate-600'
            }`}
          >
            <UserPlus className="h-4 w-4" /> Passenger
          </button>
          <button
            type="button"
            onClick={() => setRole('PARTNER')}
            className={`min-h-[44px] rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
              role === 'PARTNER' ? 'bg-forest-700 text-white' : 'text-slate-600'
            }`}
          >
            <Building2 className="h-4 w-4" /> Hotel / B2B Partner
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="e.g. Riya Chatterjee"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          {role === 'PARTNER' && (
            <Input
              label="Hotel / Homestay / Institution Name"
              placeholder="e.g. Chupi Eco Homestay"
              value={hotelName}
              onChange={(e) => setHotelName(e.target.value)}
              required
            />
          )}
          <Input
            type="email"
            label="Email Address"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="10-Digit Mobile Number"
            placeholder="e.g. 9876543210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <Input
            type="password"
            label="Password (min 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            label="Referral Code (Optional)"
            placeholder="RR-XXXXXX"
            value={referredBy}
            onChange={(e) => setReferredBy(e.target.value)}
          />
          <Button type="submit" fullWidth loading={loading}>
            Create {role === 'PARTNER' ? 'Partner' : 'Passenger'} Account
          </Button>
        </form>

        <p className="text-center text-xs text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-forest-700 hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
};

// --- 3. DRIVER PARTNER ONBOARDING PAGE ---
export const DriverOnboardingPage: React.FC = () => {
  const { publicData, applyAuthSession, notify } = useApp();
  const navigate = useNavigate();
  const zones = publicData?.zones || [];

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsappNo, setWhatsappNo] = useState('');
  const [password, setPassword] = useState('');
  const [zoneId, setZoneId] = useState('ZON-PURBASTHALI');
  const [totoRegNo, setTotoRegNo] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [capacity, setCapacity] = useState(4);
  const [languages, setLanguages] = useState('Bengali, Hindi, Basic English');
  const [scheduleNotes, setScheduleNotes] = useState('06:00 AM - 09:00 PM');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.registerUser({
        role: 'DRIVER',
        full_name: fullName,
        email,
        phone,
        whatsapp_no: whatsappNo || phone,
        password,
        zone_id: zoneId,
        toto_reg_no: totoRegNo,
        license_or_id_no: licenseNo,
        seating_capacity: capacity,
        languages,
        schedule_notes: scheduleNotes
      });
      applyAuthSession(res, true);
      notify('success', 'Driver profile created! Upload your KYC document in your Profile tab for Admin approval.');
      navigate('/driver');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Driver registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
      <Card className="p-6 sm:p-8 space-y-6">
        <div>
          <Badge tone="amber" className="mb-2">
            <Car className="h-3.5 w-3.5" /> Local Driver Partner Network
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal">
            Register Your Electric Toto
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Receive railway pickups, Chupi tourist packages, and scheduled rides. No mandatory subscription—pay commission only on completed rides.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Driver Full Name"
              placeholder="e.g. Tapas Mondal"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              type="email"
              label="Email Address"
              placeholder="driver@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="10-Digit Mobile Number"
              placeholder="e.g. 9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <Input
              label="WhatsApp Number (if different)"
              placeholder="Same as mobile if blank"
              value={whatsappNo}
              onChange={(e) => setWhatsappNo(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Primary Service Zone"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
            >
              {zones.length > 0 ? (
                zones.map((z) => (
                  <option key={z.zone_id} value={z.zone_id}>
                    {z.zone_name}
                  </option>
                ))
              ) : (
                <option value="ZON-PURBASTHALI">Purbasthali & Chupi</option>
              )}
            </Select>
            <Input
              type="number"
              min={1}
              max={6}
              label="Passenger Capacity"
              value={capacity}
              onChange={(e) => setCapacity(Math.max(1, Math.min(6, Number(e.target.value) || 4)))}
              required
            />
            <Input
              label="Toto Registration / Stand Number"
              placeholder="e.g. WB-41-TOTO-042"
              value={totoRegNo}
              onChange={(e) => setTotoRegNo(e.target.value)}
              required
            />
            <Input
              label="ID / Driving Permit Number"
              placeholder="Government ID / Permit Ref"
              value={licenseNo}
              onChange={(e) => setLicenseNo(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Languages Spoken"
              value={languages}
              onChange={(e) => setLanguages(e.target.value)}
            />
            <Input
              label="Preferred Working Hours"
              value={scheduleNotes}
              onChange={(e) => setScheduleNotes(e.target.value)}
            />
          </div>

          <Input
            type="password"
            label="Create Password (min 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button type="submit" size="lg" fullWidth loading={loading}>
            Complete Driver Registration
          </Button>
        </form>
      </Card>
    </div>
  );
};
