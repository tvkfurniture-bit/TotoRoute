import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Car,
  Compass,
  CreditCard,
  Globe,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  QrCode,
  Settings,
  Shield,
  Tag,
  User as UserIcon,
  WifiOff,
  X
} from 'lucide-react';
import { APP_META, SOCIAL_LINKS } from '../../config/constants';
import { useApp } from '../../context/AppContext';
import { Button, Input, Modal, ToastContainer } from '../ui/Primitives';
import { BrandLogoMark } from '../visuals/Illustrations';

// --- Language Switcher Pill (EN | বাংলা) ---
export const LanguageToggle: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { lang, setLang } = useApp();
  return (
    <div
      className="inline-flex items-center rounded-xl bg-mint/90 p-1 border border-forest-200"
      role="group"
      aria-label="Language selector"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold transition ${
          lang === 'en' ? 'bg-forest-700 text-white shadow-sm' : 'text-forest-800 hover:bg-white/70'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('bn')}
        className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold transition ${
          lang === 'bn' ? 'bg-forest-700 text-white shadow-sm' : 'text-forest-800 hover:bg-white/70'
        }`}
      >
        {compact ? 'বাং' : 'বাংলা'}
      </button>
    </div>
  );
};

// --- Backend Connection Banner Modal ---
const GasSetupBanner: React.FC = () => {
  const { gasUrlConfigured, saveGasApiUrl, notify } = useApp();
  const [open, setOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [saving, setSaving] = useState(false);

  if (gasUrlConfigured) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim().startsWith('https://script.google.com/')) {
      notify('error', 'Please paste a valid Google Apps Script Web App URL (https://script.google.com/.../exec).');
      return;
    }
    setSaving(true);
    try {
      await saveGasApiUrl(urlInput);
      notify('success', 'Connected to RickshawRoute™ Apps Script backend!');
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="bg-amber-soft border-b border-amber-warm/50 px-4 py-2.5 text-xs sm:text-sm text-charcoal">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Setup Required:</strong> Connect your deployed Google Apps Script Web App <code>/exec</code> URL to load live zones & bookings.
          </span>
          <Button size="sm" variant="amber" onClick={() => setOpen(true)}>
            Connect Backend
          </Button>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Connect Google Apps Script Backend">
        <form onSubmit={handleSave} className="space-y-4">
          <p className="text-sm text-slate-600">
            Paste the public Web App URL generated from <strong>Apps Script → Deploy → Web app</strong>. This connects the PWA directly to your Google Sheets database.
          </p>
          <Input
            label="GAS Web App URL (/exec)"
            placeholder="https://script.google.com/macros/s/.../exec"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save & Connect
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

// --- 1. Public & Passenger Shell ---
export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, t, isOnline, user, unreadCount, publicData, toasts, dismissToast, signOut } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const dashboardRoute =
    user?.role === 'ADMIN'
      ? '/admin'
      : user?.role === 'DRIVER'
      ? '/driver'
      : user?.role === 'PARTNER'
      ? '/partner'
      : '/bookings';

  const navLinks = [
    { to: '/', label: t('navHome') },
    { to: '/explore', label: t('navExplore') },
    { to: '/offers', label: t('navOffers') },
    { to: '/how-it-works', label: lang === 'bn' ? 'কীভাবে কাজ করে' : 'How It Works' },
    { to: '/pricing', label: lang === 'bn' ? 'ভাড়া ও নীতি' : 'Pricing' },
    { to: '/about', label: lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About' },
    { to: '/contact', label: lang === 'bn' ? 'যোগাযোগ' : 'Contact' }
  ];

  const passengerBottomNav = [
    { to: '/', label: t('navHome'), icon: Home },
    { to: '/bookings', label: t('navBookings'), icon: ListChecks },
    { to: '/explore', label: t('navExplore'), icon: Compass },
    { to: '/offers', label: t('navOffers'), icon: Tag },
    { to: user ? '/profile' : '/login', label: t('navProfile'), icon: UserIcon }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <GasSetupBanner />

      {!isOnline && (
        <div className="bg-charcoal text-white px-4 py-2 text-xs sm:text-sm flex items-center justify-center gap-2">
          <WifiOff className="h-4 w-4 text-amber-warm shrink-0" />
          <span>{t('offlineBanner')}</span>
        </div>
      )}

      {publicData?.partnerHotel && (
        <div className="bg-mint border-b border-forest-200 px-4 py-2 text-xs sm:text-sm text-forest-800">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 font-medium">
            <QrCode className="h-4 w-4 text-forest-700 shrink-0" />
            <span>
              {lang === 'bn'
                ? `${publicData.partnerHotel.hotel_name} এর অতিথি হিসেবে কিউআর বুকিং সক্রিয়`
                : `Hotel QR Concierge Active: ${publicData.partnerHotel.hotel_name}`}
            </span>
          </div>
        </div>
      )}

      {/* Desktop & Mobile Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <BrandLogoMark size="sm" />
            <div className="leading-tight">
              <span className="font-extrabold text-base sm:text-lg text-forest-700 tracking-tight block">
                {APP_META.name}
              </span>
              <span className="text-[11px] text-slate-500 hidden sm:block">
                {lang === 'bn' ? APP_META.taglineBn : APP_META.taglineEn}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-semibold transition ${
                    isActive
                      ? 'bg-mint text-forest-800'
                      : 'text-slate-600 hover:text-forest-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            <LanguageToggle compact />

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to={dashboardRoute}
                  className="relative min-h-[40px] px-3 py-2 rounded-xl bg-mint text-forest-800 text-sm font-bold hover:bg-forest-200 inline-flex items-center gap-1.5"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>{user.role === 'ADMIN' ? 'Admin' : user.role === 'DRIVER' ? 'Driver App' : user.role === 'PARTNER' ? 'Partner QR' : t('navBookings')}</span>
                  {unreadCount > 0 && (
                    <span className="ml-1 inline-flex items-center justify-center h-5 min-w-[20px] px-1 rounded-full bg-amber-warm text-charcoal text-[11px] font-extrabold">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => navigate('/driver-onboarding')}>
                  {t('navDriverJoin')}
                </Button>
                <Button size="sm" variant="primary" onClick={() => navigate('/login')}>
                  {t('navLogin')}
                </Button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 flex items-center justify-center text-charcoal hover:bg-slate-50"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                  location.pathname === item.to ? 'bg-mint text-forest-800' : 'text-charcoal hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
              {user ? (
                <>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(dashboardRoute);
                    }}
                  >
                    Dashboard
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      signOut();
                    }}
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/driver-onboarding');
                    }}
                  >
                    {t('navDriverJoin')}
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/login');
                    }}
                  >
                    {t('navLogin')}
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 lg:pb-12">{children}</main>

      {/* Enterprise Footer */}
      <footer className="bg-forest-900 text-white pt-12 pb-28 lg:pb-10 border-t border-forest-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <BrandLogoMark size="sm" />
              <span className="font-extrabold text-lg">{APP_META.name}</span>
            </div>
            <p className="text-sm text-mint/85 leading-relaxed mb-3">
              {lang === 'bn' ? APP_META.taglineBn : APP_META.taglineEn}
            </p>
            <p className="text-xs text-mint/70">
              {lang === 'bn' ? APP_META.regionBn : APP_META.regionEn}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-amber-warm uppercase tracking-wider mb-3">
              {lang === 'bn' ? 'সেবাসমূহ' : 'Mobility Services'}
            </h3>
            <ul className="space-y-2 text-sm text-mint/85">
              <li><Link to="/" className="hover:text-white">Book Local Toto</Link></li>
              <li><Link to="/explore" className="hover:text-white">Explore Purbasthali</Link></li>
              <li><Link to="/offers" className="hover:text-white">Sightseeing Packages</Link></li>
              <li><Link to="/driver-onboarding" className="hover:text-white">Driver Partner Registration</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-amber-warm uppercase tracking-wider mb-3">
              {lang === 'bn' ? 'তথ্য ও সহায়তা' : 'Information & Legal'}
            </h3>
            <ul className="space-y-2 text-sm text-mint/85">
              <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
              <li><Link to="/pricing" className="hover:text-white">Transparent Pricing</Link></li>
              <li><Link to="/faqs" className="hover:text-white">FAQs</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact & Hotel Partner Enquiry</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms & Conditions</Link></li>
              <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-amber-warm uppercase tracking-wider mb-3">
              {lang === 'bn' ? 'সংযুক্ত থাকুন' : 'Connect With Us'}
            </h3>
            <p className="text-xs text-mint/80 mb-3">
              Purbasthali, Purba Bardhaman, West Bengal, India
            </p>
            <div className="flex flex-wrap gap-2">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.key}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition"
                >
                  <Globe className="h-3.5 w-3.5 text-amber-warm" />
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 pt-6 border-t border-forest-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-mint/70">
          <span>© {APP_META.copyrightYear} {APP_META.name}. All rights reserved.</span>
          <span>Rural Electric Mobility Infrastructure • West Bengal</span>
        </div>
      </footer>

      {/* Mobile Passenger 5-Tab Bottom Navigation */}
      <nav
        aria-label="Mobile passenger navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-safe"
      >
        <div className="grid grid-cols-5">
          {passengerBottomNav.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center py-2.5 min-h-[56px] text-[11px] font-semibold transition ${
                  active ? 'text-forest-700' : 'text-slate-500 hover:text-charcoal'
                }`}
              >
                <Icon className={`h-5 w-5 mb-0.5 ${active ? 'stroke-[2.5]' : ''}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

// --- 2. Driver Mobile-First 4-Tab Shell ---
export type DriverTab = 'home' | 'bookings' | 'earnings' | 'profile';

export const DriverShell: React.FC<{
  activeTab: DriverTab;
  onTabChange: (tab: DriverTab) => void;
  children: React.ReactNode;
}> = ({ activeTab, onTabChange, children }) => {
  const { t, isOnline, signOut, toasts, dismissToast } = useApp();

  const tabs: Array<{ id: DriverTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: t('navHome'), icon: Home },
    { id: 'bookings', label: t('navBookings'), icon: Car },
    { id: 'earnings', label: t('navEarnings'), icon: CreditCard },
    { id: 'profile', label: t('navProfile'), icon: UserIcon }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      {!isOnline && (
        <div className="bg-charcoal text-white px-4 py-2 text-xs flex items-center justify-center gap-2">
          <WifiOff className="h-4 w-4 text-amber-warm" />
          <span>{t('offlineBanner')}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-forest-700 text-white px-4 h-16 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <BrandLogoMark size="sm" />
          <div>
            <span className="font-extrabold text-base block leading-none">{APP_META.name}</span>
            <span className="text-[11px] text-mint/90">{t('driverDashboard')}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle compact />
          <button
            type="button"
            onClick={() => signOut()}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-5 pb-24">{children}</main>

      <nav
        aria-label="Driver bottom navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-safe"
      >
        <div className="max-w-2xl mx-auto grid grid-cols-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center justify-center py-2.5 min-h-[58px] text-xs font-semibold transition ${
                  active ? 'text-forest-700 bg-mint/40' : 'text-slate-500 hover:text-charcoal'
                }`}
              >
                <Icon className={`h-5 w-5 mb-0.5 ${active ? 'stroke-[2.5]' : ''}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

// --- 3. Admin Desktop-First Control Centre Shell ---
export interface AdminNavItem {
  id: string;
  label: string;
  badge?: number;
  icon: React.ComponentType<{ className?: string }>;
}

export const AdminShell: React.FC<{
  navItems: AdminNavItem[];
  activeModule: string;
  onSelectModule: (id: string) => void;
  title: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ navItems, activeModule, onSelectModule, title, headerActions, children }) => {
  const { user, signOut, toasts, dismissToast } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100">
        <Link to="/" className="flex items-center gap-2">
          <BrandLogoMark size="sm" />
          <div>
            <span className="font-extrabold text-sm text-forest-700 block leading-tight">{APP_META.name}</span>
            <span className="text-[11px] text-slate-500">Operations Control</span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Admin modules">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectModule(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                active
                  ? 'bg-mint text-forest-800'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-charcoal'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className={`h-4 w-4 ${active ? 'text-forest-700' : 'text-slate-400'}`} />
                {item.label}
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-warm text-charcoal">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-ivory text-xs">
          <p className="font-bold text-charcoal truncate">{user?.full_name}</p>
          <p className="text-slate-500 flex items-center gap-1 mt-0.5">
            <Shield className="h-3 w-3 text-forest-700" /> Administrator
          </p>
        </div>
        <Button size="sm" variant="outline" fullWidth onClick={() => signOut()}>
          <LogOut className="h-4 w-4" /> Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-charcoal">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 max-w-[85vw] h-full">{sidebarContent}</div>
          <div className="flex-1 bg-charcoal/45" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 flex items-center justify-center"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-extrabold text-charcoal truncate">{title}</h1>
          </div>

          <div className="flex items-center gap-2">
            {headerActions}
            <LanguageToggle compact />
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold hover:bg-slate-50"
            >
              <Settings className="h-3.5 w-3.5" /> Public Site
            </Link>
            <Bell className="h-4 w-4 text-slate-400 hidden sm:block" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
