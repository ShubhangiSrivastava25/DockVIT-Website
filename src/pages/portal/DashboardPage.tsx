import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, FilePlus2, TerminalSquare } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { StatStrip } from '@/components/ui/StatStrip';
import { RequestStatusBadge, ContainerStatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { dashboardContent } from '@/config/content';
import { usePortal } from '@/hooks';
import { formatDate, formatTemplate } from '@/utils/formatters';
import {
  computeAllocationSummary,
  computeRequestStatistics,
  getRecentRequests,
} from '@/utils/statistics';

const copy = dashboardContent;

export const DashboardPage: React.FC = () => {
  const { requests, containers, container, dataError, refreshData } = usePortal();

  const requestStats = useMemo(() => computeRequestStatistics(requests), [requests]);
  const allocationStats = useMemo(() => computeAllocationSummary(containers), [containers]);
  const recentRequests = useMemo(
    () => getRecentRequests(requests, copy.recentRequestsLimit),
    [requests],
  );

  const requestStatItems = copy.requestOverview.metrics.map((metric) => ({
    label: metric.label,
    value: requestStats[metric.key],
    description: metric.description,
    tone: metric.tone,
  }));

  const allocationStatItems = copy.allocationOverview.metrics.map((metric) => ({
    label: metric.label,
    value: allocationStats[metric.key],
    unit: metric.unit || undefined,
  }));

  const additionalContainersCount = Math.max(0, containers.length - 1);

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

      {dataError && (
        <ErrorBanner
          variant="error"
          message={dataError}
          action={
            <button
              type="button"
              onClick={() => void refreshData()}
              className="font-medium underline hover:text-rose-950"
            >
              {copy.retryLabel}
            </button>
          }
          className="mb-6"
        />
      )}

      <StatStrip
        items={requestStatItems}
        ariaLabel={copy.requestOverview.ariaLabel}
        className="mb-6"
      />

      {containers.length > 0 && (
        <div className="mb-6">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              {copy.allocationOverview.heading}
            </h2>
            <p className="hidden text-xs text-slate-500 sm:block">
              {copy.allocationOverview.subtitle}
            </p>
          </div>
          <StatStrip
            items={allocationStatItems}
            ariaLabel={copy.allocationOverview.ariaLabel}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  {copy.recentRequests.heading}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {requests.length > copy.recentRequestsLimit
                    ? formatTemplate(copy.recentRequests.subtitleCappedTemplate, {
                        limit: copy.recentRequestsLimit,
                        total: requests.length,
                      })
                    : copy.recentRequests.subtitleAll}
                </p>
              </div>
              {requests.length > 0 && (
                <Link
                  to="/requests"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900"
                >
                  <span>{copy.recentRequests.viewAllLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>

            {recentRequests.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  compact
                  icon={<ClipboardList className="h-5 w-5" />}
                  title={copy.recentRequests.emptyTitle}
                  description={copy.recentRequests.emptyDescription}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                      <th className="px-5 py-3">{copy.recentRequests.columns.id}</th>
                      <th className="px-4 py-3">{copy.recentRequests.columns.purpose}</th>
                      <th className="px-4 py-3">{copy.recentRequests.columns.submitted}</th>
                      <th className="px-4 py-3">{copy.recentRequests.columns.status}</th>
                      <th className="px-5 py-3 text-right">
                        {copy.recentRequests.columns.action}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {recentRequests.map((req) => (
                      <tr key={req.id} className="transition-colors hover:bg-slate-50/80">
                        <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-900 whitespace-nowrap">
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
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <RequestStatusBadge status={req.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <Link
                            to={`/requests/${req.id}`}
                            className="text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline"
                          >
                            {copy.recentRequests.viewDetailsLabel}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <aside className="lg:col-span-4">
          <div className="rounded-md border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <TerminalSquare className="h-4 w-4 text-slate-600" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900">
                  {copy.activeContainer.heading}
                </h2>
              </div>
              {container && <ContainerStatusBadge status={container.status} />}
            </div>

            <div className="p-5">
              {container ? (
                <div>
                  <p className="font-mono text-xs font-medium text-slate-900 break-all">
                    {container.name}
                  </p>
                  <dl className="mt-3.5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3.5 text-xs">
                    <div>
                      <dt className="text-slate-500">{copy.activeContainer.allocatedCpuLabel}</dt>
                      <dd className="mt-0.5 font-medium text-slate-900 tabular-nums">
                        {container.allocatedCpuCores} {copy.activeContainer.cpuUnit}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">{copy.activeContainer.allocatedRamLabel}</dt>
                      <dd className="mt-0.5 font-medium text-slate-900 tabular-nums">
                        {container.allocatedRamGb} {copy.activeContainer.memoryUnit}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">{copy.activeContainer.linkedRequestLabel}</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-900">
                        {container.requestId
                          ? requests.find((r) => r.id === container.requestId)?.displayId ??
                            container.requestId.slice(0, 8).toUpperCase()
                          : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">{copy.activeContainer.allocationEndsLabel}</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">
                        {formatDate(container.expiresAt)}
                      </dd>
                    </div>
                  </dl>
                  {additionalContainersCount > 0 && (
                    <p className="mt-3 text-[11px] text-slate-500">
                      {formatTemplate(copy.activeContainer.additionalContainersTemplate, {
                        count: additionalContainersCount,
                      })}
                    </p>
                  )}
                  <Link
                    to="/container"
                    className="mt-4 inline-flex h-8.5 w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
                  >
                    <span>{copy.activeContainer.openDetailsLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    {copy.activeContainer.emptyTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {copy.activeContainer.emptyDescription}
                  </p>
                  <Link
                    to="/container"
                    className="mt-3.5 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900"
                  >
                    <span>{copy.activeContainer.viewStatusLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
