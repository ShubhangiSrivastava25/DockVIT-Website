import React from 'react';

type HeaderTone = 'default' | 'subtle' | 'accent';

interface SectionCardProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  titleIcon?: React.ReactNode;
  headerAction?: React.ReactNode;
  headerTone?: HeaderTone;
  footer?: React.ReactNode;
  noBodyPadding?: boolean;
  className?: string;
  children: React.ReactNode;
}

const headerToneClasses: Record<HeaderTone, string> = {
  default: 'border-slate-200 bg-white',
  subtle: 'border-slate-200 bg-slate-50',
  accent: 'border-blue-200 bg-blue-50/70',
};

const eyebrowToneClasses: Record<HeaderTone, string> = {
  default: 'text-slate-500',
  subtle: 'text-slate-500',
  accent: 'text-blue-700',
};

export const SectionCard: React.FC<SectionCardProps> = ({
  eyebrow,
  title,
  subtitle,
  titleIcon,
  headerAction,
  headerTone = 'default',
  footer,
  noBodyPadding = false,
  className = '',
  children,
}) => (
  <section className={`overflow-hidden rounded-md border border-slate-200 bg-white ${className}`}>
    <div
      className={`flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4 ${headerToneClasses[headerTone]}`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p
            className={`font-mono text-[11px] font-medium uppercase tracking-wider ${eyebrowToneClasses[headerTone]}`}
          >
            {eyebrow}
          </p>
        )}
        <h2 className="mt-0.5 flex items-center gap-2 text-sm font-semibold text-slate-900 sm:text-[15px]">
          {titleIcon}
          <span>{title}</span>
        </h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {headerAction && <div className="shrink-0">{headerAction}</div>}
    </div>
    <div className={noBodyPadding ? '' : 'p-6'}>{children}</div>
    {footer && (
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
        {footer}
      </div>
    )}
  </section>
);

export interface DetailGridItem {
  label: string;
  value: React.ReactNode;
  secondary?: React.ReactNode;
  mono?: boolean;
  span?: 1 | 2 | 3 | 4;
}

interface DetailGridProps {
  items: DetailGridItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}

const columnClasses: Record<2 | 3 | 4, string> = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
};

const spanClasses: Record<1 | 2 | 3 | 4, string> = {
  1: '',
  2: 'sm:col-span-2',
  3: 'sm:col-span-2 lg:col-span-3',
  4: 'sm:col-span-2 lg:col-span-4',
};

export const DetailGrid: React.FC<DetailGridProps> = ({
  items,
  columns = 4,
  className = '',
}) => (
  <dl className={`grid gap-5 text-sm ${columnClasses[columns]} ${className}`}>
    {items.map((item) => (
      <div key={item.label} className={spanClasses[item.span ?? 1]}>
        <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
        <dd
          className={`mt-1 text-slate-900 break-words ${
            item.mono ? 'font-mono font-medium' : ''
          }`}
        >
          {item.value}
        </dd>
        {item.secondary && <dd className="mt-0.5 text-xs text-slate-500">{item.secondary}</dd>}
      </div>
    ))}
  </dl>
);
