export function formatTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) =>
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : '',
  );
}

export function formatDate(isoOrDate: string): string {
  if (!isoOrDate) return '—';
  const parsed = isoOrDate.length === 10 ? new Date(`${isoOrDate}T00:00:00`) : new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRequestDisplayId(id: string): string {
  if (!id) return '—';
  if (id.startsWith('DV-')) return id;
  return `REQ-${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

export function parseSizeToGb(raw: string | null | undefined): number {
  if (!raw) return 0;
  const trimmed = raw.trim().toLowerCase();
  const match = /^(\d+(?:\.\d+)?)\s*(gb|g|mb|m|tb|t)?$/.exec(trimmed);
  if (!match) return 0;
  const value = Number(match[1]);
  const unit = match[2] ?? 'g';
  if (unit === 'mb' || unit === 'm') return Math.round((value / 1024) * 100) / 100;
  if (unit === 'tb' || unit === 't') return Math.round(value * 1024);
  return value;
}

export function getDurationDays(startDate: string, endDate: string): number | null {
  if (!startDate || !endDate || endDate < startDate) return null;
  const start = new Date(`${startDate}T00:00:00`).getTime();
  const end = new Date(`${endDate}T00:00:00`).getTime();
  return Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s*/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
