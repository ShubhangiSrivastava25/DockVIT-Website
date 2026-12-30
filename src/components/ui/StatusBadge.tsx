import React from 'react';
import type { ContainerRuntimeStatus, RequestStatus } from '@/types';

const requestStatusStyles: Record<RequestStatus, { wrapper: string; dot: string }> = {
  'Pending Review': {
    wrapper: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-600',
  },
  Approved: {
    wrapper: 'bg-blue-50 text-blue-800 border-blue-200',
    dot: 'bg-blue-700',
  },
  Provisioning: {
    wrapper: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dot: 'bg-indigo-600',
  },
  Provisioned: {
    wrapper: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  Rejected: {
    wrapper: 'bg-rose-50 text-rose-800 border-rose-200',
    dot: 'bg-rose-600',
  },
  Cancelled: {
    wrapper: 'bg-slate-100 text-slate-700 border-slate-300',
    dot: 'bg-slate-500',
  },
  Failed: {
    wrapper: 'bg-red-50 text-red-800 border-red-200',
    dot: 'bg-red-600',
  },
};

export const RequestStatusBadge: React.FC<{ status: RequestStatus; className?: string }> = ({
  status,
  className = '',
}) => {
  const style = requestStatusStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${style.wrapper} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
};

const containerStatusStyles: Record<ContainerRuntimeStatus, { wrapper: string; dot: string }> = {
  Running: {
    wrapper: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  Initializing: {
    wrapper: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dot: 'bg-indigo-600',
  },
  Stopped: {
    wrapper: 'bg-slate-100 text-slate-700 border-slate-300',
    dot: 'bg-slate-500',
  },
  Unavailable: {
    wrapper: 'bg-rose-50 text-rose-800 border-rose-200',
    dot: 'bg-rose-600',
  },
};

export const ContainerStatusBadge: React.FC<{ status: ContainerRuntimeStatus }> = ({ status }) => {
  const style = containerStatusStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${style.wrapper}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
};
