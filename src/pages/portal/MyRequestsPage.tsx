import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, FilePlus2, Search, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { RequestStatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { requestsContent, resourcesContent } from '@/config/content';
import { usePortal } from '@/hooks';
import { formatDate, formatTemplate } from '@/utils/formatters';
import { computeRequestStatistics, filterRequests } from '@/utils/statistics';
import type { RequestStatus } from '@/types';

const copy = requestsContent.myRequests;
const statusesCopy = requestsContent.statuses;
const storageUnit = resourcesContent.validation.storageGb.unit;
const ramUnit = resourcesContent.validation.ramGb.unit;

export const MyRequestsPage: React.FC = () => {
  const { requests } = usePortal();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | RequestStatus>(statusesCopy.allValue);

  const stats = useMemo(() => computeRequestStatistics(requests), [requests]);
  const filteredRequests = useMemo(
    () => filterRequests(requests, searchQuery, statusFilter),
    [requests, searchQuery, statusFilter],
  );

  const hasActiveFilters = searchQuery.trim().length > 0 || statusFilter !== statusesCopy.allValue;

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter(statusesCopy.allValue);
  };

  const countUnit = requests.length === 1 ? copy.unitSingular : copy.unitPlural;

  return (
    <div>
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        actions={
          <Link
            to="/requests/new"
            className="inline-flex h-9.5 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-800"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>{copy.newRequestButtonLabel}</span>
          </Link>
        }
      />

      {requests.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={copy.statusFilterLabel}>
          {copy.summaryPills.map((pill) => {
            const isActive = statusFilter === pill.status;
            const count = stats[pill.key];
            return (
              <button
                key={pill.label}
                type="button"
                onClick={() => setStatusFilter(pill.status)}
                className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-navy-900 bg-navy-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                    isActive ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mb-5 flex flex-col gap-3 rounded-md border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchAriaLabel}
            className="block h-9.5 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="status-filter" className="text-xs font-medium text-slate-600">
            {copy.statusFilterLabel}
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | RequestStatus)}
            className="h-9.5 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
          >
            {statusesCopy.filterOrder.map((option) => (
              <option key={option} value={option}>
                {option === statusesCopy.allValue ? statusesCopy.allLabel : option}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-9.5 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.clearFiltersLabel}</span>
            </button>
          )}
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
        <p className="tabular-nums">
          {formatTemplate(copy.countTemplate, {
            filtered: filteredRequests.length,
            total: requests.length,
            unit: countUnit,
          })}
        </p>
        <p className="hidden sm:block">{copy.rowHint}</p>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-5 w-5" />}
          title={copy.emptyNoRequests.title}
          description={copy.emptyNoRequests.description}
        />
      ) : filteredRequests.length === 0 ? (
        <EmptyState
          compact
          icon={<Search className="h-5 w-5" />}
          title={copy.emptyNoMatches.title}
          description={copy.emptyNoMatches.description}
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              {copy.emptyNoMatches.resetLabel}
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="px-5 py-3">{copy.columns.id}</th>
                  <th className="px-4 py-3">{copy.columns.purpose}</th>
                  <th className="px-4 py-3">{copy.columns.submitted}</th>
                  <th className="px-4 py-3 text-right">{copy.columns.ram}</th>
                  <th className="px-4 py-3 text-right">{copy.columns.storage}</th>
                  <th className="px-4 py-3">{copy.columns.gpu}</th>
                  <th className="px-4 py-3">{copy.columns.status}</th>
                  <th className="px-5 py-3 text-right">{copy.columns.details}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredRequests.map((req) => (
                  <tr
                    key={req.id}
                    onClick={() => navigate(`/requests/${req.id}`)}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-navy-900 whitespace-nowrap">
                      {req.displayId}
                    </td>
                    <td className="max-w-xs px-4 py-3.5">
                      <p className="truncate text-sm text-slate-800" title={req.purpose}>
                        {req.purpose}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {formatDate(req.submittedAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs font-medium text-slate-800 tabular-nums whitespace-nowrap">
                      {req.requestedResources.ramGb} {ramUnit}
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs font-medium text-slate-800 tabular-nums whitespace-nowrap">
                      {req.requestedResources.storageGb} {storageUnit}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                      {req.requestedResources.gpuPerformance}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <RequestStatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Link
                        to={`/requests/${req.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline"
                      >
                        {copy.viewLabel}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
