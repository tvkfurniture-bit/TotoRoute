import React, { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { UserRole } from './types';
import { Button, Card, SkeletonCard } from './components/ui/Primitives';
import { AppShell } from './components/layout/Layout';
import { PassengerHomeAndBookPage } from './pages/passenger/PassengerHomeAndBookPage';
import { ExploreAndOffersPage } from './pages/passenger/ExploreAndOffersPage';
import { PassengerBookingsAndProfilePage } from './pages/passenger/PassengerBookingsAndProfilePage';
import {
  AboutPage,
  ContactPage,
  FaqsPage,
  HowItWorksPage,
  LegalPage,
  PricingPage
} from './pages/public/InfoAndLegalPages';
import { DriverOnboardingPage, LoginPage, RegisterPage } from './pages/auth/AuthPages';
import { DriverAppPages } from './pages/driver/DriverAppPages';
import { HotelPartnerPage } from './pages/partner/HotelPartnerPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected UI error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-6 text-center space-y-4">
            <h1 className="text-xl font-extrabold text-charcoal">Something went wrong</h1>
            <p className="text-sm text-slate-600">{this.state.message}</p>
            <Button onClick={() => window.location.reload()}>Reload RickshawRoute™</Button>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const ProtectedRoute: React.FC<{
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { user, authLoading } = useApp();

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-4">
        <SkeletonCard lines={4} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const homeForRole =
      user.role === 'ADMIN'
        ? '/admin'
        : user.role === 'DRIVER'
        ? '/driver'
        : user.role === 'PARTNER'
        ? '/partner'
        : '/bookings';
    return <Navigate to={homeForRole} replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => (
  <>
    <ScrollToTop />
    <Routes>
      {/* Dedicated Driver Mobile Shell */}
      <Route
        path="/driver"
        element={
          <ProtectedRoute allowedRoles={['DRIVER', 'ADMIN']}>
            <DriverAppPages />
          </ProtectedRoute>
        }
      />

      {/* Dedicated Desktop-First Admin Command Center Shell */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Public & Passenger Shell Routes */}
      <Route
        path="/*"
        element={
          <AppShell>
            <Routes>
              <Route path="/" element={<PassengerHomeAndBookPage />} />
              <Route path="/book" element={<PassengerHomeAndBookPage />} />
              <Route path="/explore" element={<ExploreAndOffersPage initialMode="explore" />} />
              <Route path="/offers" element={<ExploreAndOffersPage initialMode="offers" />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faqs" element={<FaqsPage />} />
              <Route path="/terms" element={<LegalPage type="terms" />} />
              <Route path="/privacy" element={<LegalPage type="privacy" />} />

              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/driver-onboarding" element={<DriverOnboardingPage />} />

              <Route
                path="/bookings"
                element={
                  <ProtectedRoute>
                    <PassengerBookingsAndProfilePage initialTab="bookings" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <PassengerBookingsAndProfilePage initialTab="profile" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/partner"
                element={
                  <ProtectedRoute allowedRoles={['PARTNER', 'ADMIN']}>
                    <HotelPartnerPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        }
      />
    </Routes>
  </>
);

export const App: React.FC = () => (
  <ErrorBoundary>
    <AppProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppProvider>
  </ErrorBoundary>
);

export default App;
