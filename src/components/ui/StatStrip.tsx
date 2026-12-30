import React from 'react';
import type { StatTone } from '@/types';

export interface StatStripItem {
  label: string;
  value: string | number;
  unit?: string;
  description?: string;
  tone?: StatTone;
}

interface StatStripProps {
  items: StatStripItem[];
  ariaLabel: string;
  columns?: 2 | 4;
  className?: string;
}

const toneClasses: Record<StatTone, string> = {
  default: 'text-slate-900',
  amber: 'text-amber-700',
  blue: 'text-blue-700',
  emerald: 'text-emerald-700',
  rose: 'text-rose-700',
};

export const StatStrip: React.FC<StatStripProps> = ({
  items,
  ariaLabel,
  columns = 4,
  className = '',
}) => {
  const gridCols = columns === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4';
  return (
    <section aria-label={ariaLabel} className={className}>
      <div
        className={`grid ${gridCols} divide-x divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white sm:divide-y-0`}
      >
        {items.map((item) => (
          <div key={item.label} className="px-5 py-4">
            <p className="text-xs font-medium text-slate-500">{item.label}</p>
            <p
              className={`mt-1.5 flex items-baseline gap-1.5 text-2xl font-semibold tabular-nums ${
                toneClasses[item.tone ?? 'default']
              }`}
            >
              <span>{item.value}</span>
              {item.unit && (
                <span className="text-xs font-medium text-slate-500">{item.unit}</span>
              )}
            </p>
            {item.description && (
              <p className="mt-0.5 text-[11px] text-slate-500">{item.description}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
