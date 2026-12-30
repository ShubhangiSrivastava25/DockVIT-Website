import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  Cpu,
  Gauge,
  HardDrive,
  Layers,
  MemoryStick,
  ShieldCheck,
  TerminalSquare,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { SectionCard } from '@/components/ui/Card';
import { ContainerStatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { containerContent } from '@/config/content';
import { useCopyToClipboard, usePortal } from '@/hooks';
import { formatDate, formatDateTime, formatRequestDisplayId, formatTemplate } from '@/utils/formatters';

const copy = containerContent;

export const MyContainerPage: React.FC = () => {
  const { containers } = usePortal();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { copied, copy: copyToClipboard } = useCopyToClipboard();

  const activeContainer =
    containers.find((item) => item.id === selectedId) ?? containers[0] ?? null;

  return (
    <div>
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      {!activeContainer ? (
        <EmptyState
          icon={<TerminalSquare className="h-5 w-5" />}
          title={copy.emptyState.title}
          description={copy.emptyState.description}
          action={
            <Link
              to="/requests"
              className="inline-flex h-9.5 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              {copy.emptyState.actionLabel}
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {containers.length > 1 && (
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={copy.selectorLabel}>
              {containers.map((item) => {
                const isSelected = item.id === activeContainer.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(item.id)}
                    className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-navy-900 bg-navy-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {activeContainer.ssh.hostPlaceholder.includes('placeholder') && (
            <ErrorBanner
              variant="warning"
              message={
                <p>
                  <strong>{copy.pendingHostNotice.title}</strong> {copy.pendingHostNotice.body}
                </p>
              }
            />
          )}

          <section className="rounded-md border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  {copy.identity.nameEyebrow}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <h2 className="font-mono text-base font-semibold text-navy-900 break-all sm:text-lg">
                    {activeContainer.name}
                  </h2>
                  <ContainerStatusBadge status={activeContainer.status} />
                </div>
              </div>
              {activeContainer.requestId && (
                <Link
                  to={`/requests/${activeContainer.requestId}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900"
                >
                  <span>
                    {formatTemplate(copy.identity.linkedRequestTemplate, {
                      id: formatRequestDisplayId(activeContainer.requestId),
                    })}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>

            <div className="grid divide-y divide-slate-200 sm:grid-cols-2 sm:divide-x lg:grid-cols-5 lg:divide-y-0">
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.metrics.cpuLabel}</span>
                </div>
                <p className="mt-2 text-lg font-semibold text-slate-900 tabular-nums">
                  {activeContainer.allocatedCpuCores} {copy.metrics.cpuUnit}
                </p>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <MemoryStick className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.metrics.ramLabel}</span>
                </div>
                <p className="mt-2 text-lg font-semibold text-slate-900 tabular-nums">
                  {activeContainer.allocatedRamGb} {copy.metrics.memoryUnit}
                </p>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.metrics.sharedMemoryLabel}</span>
                </div>
                <p className="mt-2 text-lg font-semibold text-slate-900 tabular-nums">
                  {activeContainer.allocatedSharedMemoryGb} {copy.metrics.memoryUnit}
                </p>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.metrics.storageLabel}</span>
                </div>
                <p className="mt-2 text-lg font-semibold text-slate-900 tabular-nums">
                  {activeContainer.allocatedStorageGb !== null
                    ? `${activeContainer.allocatedStorageGb} ${copy.metrics.memoryUnit}`
                    : '—'}
                </p>
              </div>
              <div className="p-5 sm:col-span-2 lg:col-span-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.metrics.expiresLabel}</span>
                </div>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  {formatDate(activeContainer.expiresAt)}
                </p>
              </div>
            </div>

            <div className="grid gap-4 border-t border-slate-200 bg-slate-50 px-6 py-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="font-medium text-slate-500">{copy.metadata.assignedGpuLabel}</p>
                <p className="mt-0.5 text-slate-800">{activeContainer.assignedGpu}</p>
              </div>
              <div>
                <p className="font-medium text-slate-500">{copy.metadata.baseImageLabel}</p>
                <p className="mt-0.5 text-slate-800">{activeContainer.baseImage}</p>
              </div>
              {activeContainer.volumeMount && (
                <div>
                  <p className="font-medium text-slate-500">{copy.metadata.volumeMountLabel}</p>
                  <p className="mt-0.5 font-mono text-slate-800 break-all">
                    {activeContainer.volumeMount}
                  </p>
                </div>
              )}
              <div>
                <p className="font-medium text-slate-500">{copy.metadata.provisionedOnLabel}</p>
                <p className="mt-0.5 text-slate-800">
                  {formatDateTime(activeContainer.provisionedAt)}
                </p>
              </div>
            </div>
          </section>

          <SectionCard title={copy.ssh.title} subtitle={copy.ssh.subtitle}>
            <div className="space-y-5">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-600">
                    {copy.ssh.commandLabel}
                  </label>
                  <span className="text-[11px] font-medium text-emerald-700" aria-live="polite">
                    {copied ? copy.ssh.copiedAnnouncement : ''}
                  </span>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
                  <div className="flex-1 overflow-x-auto rounded-md border border-navy-800 bg-navy-900 px-4 py-3">
                    <code className="font-mono text-xs text-slate-100 whitespace-nowrap sm:text-[13px]">
                      {activeContainer.ssh.commandPlaceholder}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyToClipboard(activeContainer.ssh.commandPlaceholder)}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 sm:h-auto"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                        <span>{copy.ssh.copiedButtonLabel}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>{copy.ssh.copyButtonLabel}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <dl className="grid gap-4 rounded-md border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-slate-500">{copy.ssh.hostLabel}</dt>
                  <dd className="mt-1 font-mono font-medium text-slate-900 break-all">
                    {activeContainer.ssh.hostPlaceholder}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">{copy.ssh.portLabel}</dt>
                  <dd className="mt-1 font-mono font-medium text-slate-900">
                    {activeContainer.ssh.portPlaceholder}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">{copy.ssh.usernameLabel}</dt>
                  <dd className="mt-1 font-mono font-medium text-slate-900">
                    {activeContainer.ssh.usernamePlaceholder}
                  </dd>
                </div>
              </dl>

              <p className="text-xs leading-relaxed text-slate-600">{activeContainer.ssh.note}</p>
            </div>
          </SectionCard>

          <section className="flex items-start gap-3 rounded-md border border-slate-200 border-l-4 border-l-navy-900 bg-white px-5 py-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                {copy.lifecyclePolicy.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {copy.lifecyclePolicy.body}
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
