import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

type BannerVariant = 'error' | 'success' | 'info' | 'warning';

interface ErrorBannerProps {
  variant?: BannerVariant;
  title?: string;
  message: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

const variantConfig: Record<
  BannerVariant,
  { wrapper: string; iconClass: string; role: 'alert' | 'status'; Icon: React.ComponentType<{ className?: string }> }
> = {
  error: {
    wrapper: 'border-rose-200 bg-rose-50 text-rose-800',
    iconClass: 'text-rose-600',
    role: 'alert',
    Icon: AlertCircle,
  },
  success: {
    wrapper: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    iconClass: 'text-emerald-600',
    role: 'status',
    Icon: CheckCircle2,
  },
  info: {
    wrapper: 'border-blue-200 bg-blue-50 text-blue-900',
    iconClass: 'text-blue-700',
    role: 'status',
    Icon: Info,
  },
  warning: {
    wrapper: 'border-amber-200 bg-amber-50 text-amber-900',
    iconClass: 'text-amber-700',
    role: 'status',
    Icon: AlertTriangle,
  },
};

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  variant = 'error',
  title,
  message,
  action,
  className = '',
}) => {
  const { wrapper, iconClass, role, Icon } = variantConfig[variant];
  return (
    <div
      role={role}
      className={`flex flex-wrap items-start justify-between gap-3 rounded-md border px-4 py-3 text-xs leading-relaxed ${wrapper} ${className}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconClass}`} aria-hidden="true" />
        <div className="min-w-0">
          {title && <p className="font-semibold">{title}</p>}
          <div className={title ? 'mt-0.5' : ''}>{message}</div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
