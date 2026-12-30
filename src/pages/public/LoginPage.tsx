import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert, Loader2 } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { authContent, resourcesContent } from '@/config/content';
import { usePortal } from '@/hooks';
import { formatTemplate } from '@/utils/formatters';

const copy = authContent.login;
const emailDomainLabels = resourcesContent.validation.allowedEmailDomains.map(
  (domain) => `@${domain}`,
);

function renderDomainList(className: string): React.ReactNode {
  return emailDomainLabels.map((label, idx) => (
    <React.Fragment key={label}>
      {idx > 0 && (idx === emailDomainLabels.length - 1 ? ' or ' : ', ')}
      <span className={className}>{label}</span>
    </React.Fragment>
  ));
}

const GoogleIcon: React.FC = () => (
  <svg className="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const LoginPage: React.FC = () => {
  const { session, employee, isAuthLoading, signInWithGoogle } = usePortal();
  const navigate = useNavigate();

  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isAuthLoading && session.isAuthenticated) {
    return <Navigate to={employee.onboardingCompleted ? '/dashboard' : '/onboarding'} replace />;
  }

  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);
    try {
      const { needsOnboarding } = await signInWithGoogle();
      navigate(needsOnboarding ? '/onboarding' : '/dashboard');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : copy.firebaseErrors.defaultGoogleError,
      );
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] lg:flex-row">
      <div className="hidden bg-navy-900 p-12 text-white lg:flex lg:w-[44%] lg:flex-col lg:justify-between">
        <div>
          <Link to="/" className="inline-flex focus:outline-none">
            <BrandMark variant="light" showSubtitle />
          </Link>
        </div>

        <div className="max-w-md">
          <p className="text-xs font-medium uppercase tracking-wider text-blue-300">
            {copy.panelEyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-snug tracking-tight">
            {copy.panelHeading}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">{copy.panelDescription}</p>
          <div className="mt-8 border-t border-white/15 pt-6 text-xs text-slate-300">
            <p className="font-medium text-white">{copy.panelAuthorizedTitle}</p>
            <p className="mt-1 leading-relaxed text-slate-300">{copy.panelAuthorizedBody}</p>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          {formatTemplate(copy.panelCopyrightTemplate, { year: new Date().getFullYear() })}
        </p>
      </div>

      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-8 lg:border-b-0 lg:bg-transparent">
          <div className="lg:hidden">
            <Link to="/">
              <BrandMark variant="dark" size="sm" />
            </Link>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-navy-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{copy.backLinkLabel}</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-md rounded-md border border-slate-200 bg-white p-7 shadow-xs sm:p-9">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-navy-900">
                {copy.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {copy.descriptionPrefix}{' '}
                {renderDomainList('font-mono text-xs font-medium text-slate-800')}{' '}
                {copy.descriptionSuffix}
              </p>
            </div>

            {errorMessage && (
              <ErrorBanner variant="error" message={errorMessage} className="mt-5" />
            )}

            <div className="mt-7">
              <button
                type="button"
                onClick={() => void handleGoogleLogin()}
                disabled={isGoogleLoading}
                className="flex h-11 w-full items-center justify-center gap-3 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isGoogleLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-slate-600" aria-hidden="true" />
                ) : (
                  <GoogleIcon />
                )}
                <span>{isGoogleLoading ? copy.googleSigningIn : copy.googleButton}</span>
              </button>
            </div>

            <div className="mt-7 rounded-md border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
                <div className="space-y-1 text-xs leading-relaxed text-slate-600">
                  <p className="font-medium text-slate-800">{copy.authorizedBoxTitle}</p>
                  <p>
                    {copy.authorizedBoxBodyPrefix}{' '}
                    {renderDomainList('font-mono font-medium text-slate-800')}{' '}
                    {copy.authorizedBoxBodySuffix}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
