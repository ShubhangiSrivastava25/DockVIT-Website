import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { siteContent } from '@/config/content';
import { usePortal } from '@/hooks';
import { LandingPage } from '@/pages/public/LandingPage';
import { LoginPage } from '@/pages/public/LoginPage';
import { OnboardingPage } from '@/pages/onboarding/OnboardingPage';
import { DashboardPage } from '@/pages/portal/DashboardPage';
import { NewRequestPage } from '@/pages/portal/NewRequestPage';
import { MyRequestsPage } from '@/pages/portal/MyRequestsPage';
import { RequestDetailsPage } from '@/pages/portal/RequestDetailsPage';
import { MyContainerPage } from '@/pages/portal/MyContainerPage';
import { ProfilePage } from '@/pages/portal/ProfilePage';

const FullPageLoader: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
    <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
      <Loader2 className="h-4.5 w-4.5 animate-spin text-navy-900" aria-hidden="true" />
      <span>{siteContent.appShell.loadingMessage}</span>
    </div>
  </div>
);

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, employee, isAuthLoading, isDataLoading } = usePortal();

  if (isAuthLoading || (session.isAuthenticated && isDataLoading && !employee.id)) {
    return <FullPageLoader />;
  }

  if (!session.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!employee.onboardingCompleted) {
    return <Navigate to="/onboarding" replace />;
  }

  return <AppLayout>{children}</AppLayout>;
};

const RequireOnboardingAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, isAuthLoading } = usePortal();

  if (isAuthLoading) {
    return <FullPageLoader />;
  }

  if (!session.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/onboarding"
          element={
            <RequireOnboardingAuth>
              <OnboardingPage />
            </RequireOnboardingAuth>
          }
        />

        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <DashboardPage />
            </RequireAuth>
          }
        />
        <Route
          path="/requests"
          element={
            <RequireAuth>
              <MyRequestsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/requests/new"
          element={
            <RequireAuth>
              <NewRequestPage />
            </RequireAuth>
          }
        />
        <Route
          path="/requests/:requestId"
          element={
            <RequireAuth>
              <RequestDetailsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/container"
          element={
            <RequireAuth>
              <MyContainerPage />
            </RequireAuth>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <ProfilePage />
            </RequireAuth>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
