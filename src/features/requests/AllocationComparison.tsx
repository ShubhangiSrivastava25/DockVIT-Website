import React from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { SectionCard } from '@/components/ui/Card';
import { requestsContent } from '@/config/content';
import { formatDateTime, formatTemplate } from '@/utils/formatters';
import type { ResourceRequest } from '@/types';

interface AllocationComparisonProps {
  request: ResourceRequest;
}

const reqCopy = requestsContent.details.sections.requestedResources;
const appCopy = requestsContent.details.sections.approvedAllocation;

export const AllocationComparison: React.FC<AllocationComparisonProps> = ({ request }) => {
  const { requestedResources, approvedAllocation } = request;
  const ramMatched = approvedAllocation && approvedAllocation.ramGb === requestedResources.ramGb;
  const storageMatched =
    approvedAllocation &&
    approvedAllocation.storageGb !== null &&
    approvedAllocation.storageGb === requestedResources.storageGb;

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <SectionCard
        eyebrow={reqCopy.eyebrow}
        title={reqCopy.title}
        headerTone="subtle"
        noBodyPadding
      >
        <dl className="divide-y divide-slate-100 px-6 text-sm">
          <div className="flex items-center justify-between py-3.5">
            <dt className="text-slate-600">{reqCopy.ram}</dt>
            <dd className="font-semibold text-slate-900 tabular-nums">
              {requestedResources.ramGb} {appCopy.memoryUnit}
            </dd>
          </div>
          <div className="flex items-center justify-between py-3.5">
            <dt className="text-slate-600">{reqCopy.storage}</dt>
            <dd className="font-semibold text-slate-900 tabular-nums">
              {requestedResources.storageGb} {appCopy.memoryUnit}
            </dd>
          </div>
          <div className="flex items-center justify-between py-3.5">
            <dt className="text-slate-600">{reqCopy.gpu}</dt>
            <dd className="font-semibold text-slate-900">{requestedResources.gpuPerformance}</dd>
          </div>
          <div className="flex items-center justify-between py-3.5">
            <dt className="text-slate-600">{reqCopy.cpu}</dt>
            <dd className="text-xs text-slate-500">{reqCopy.cpuPendingValue}</dd>
          </div>
        </dl>
      </SectionCard>

      <SectionCard
        eyebrow={appCopy.eyebrow}
        title={appCopy.title}
        titleIcon={
          approvedAllocation ? (
            <CheckCircle2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
          ) : undefined
        }
        headerTone={approvedAllocation ? 'accent' : 'subtle'}
        className={approvedAllocation ? 'border-blue-200' : ''}
        noBodyPadding
      >
        {approvedAllocation ? (
          <div className="px-6 py-1">
            <dl className="divide-y divide-slate-100 text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-600">{appCopy.cpu}</dt>
                <dd className="font-semibold text-navy-900 tabular-nums">
                  {approvedAllocation.cpuCores} {appCopy.cpuUnit}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-600">{appCopy.ram}</dt>
                <dd className="flex items-center gap-2">
                  <span className="font-semibold text-navy-900 tabular-nums">
                    {approvedAllocation.ramGb} {appCopy.memoryUnit}
                  </span>
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${
                      ramMatched
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                  >
                    {ramMatched ? appCopy.matchedBadge : appCopy.adjustedBadge}
                  </span>
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-600">{appCopy.sharedMemory}</dt>
                <dd className="font-semibold text-navy-900 tabular-nums">
                  {approvedAllocation.sharedMemoryGb} {appCopy.memoryUnit}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-600">{appCopy.storage}</dt>
                <dd className="flex items-center gap-2">
                  {approvedAllocation.storageGb !== null ? (
                    <>
                      <span className="font-semibold text-navy-900 tabular-nums">
                        {approvedAllocation.storageGb} {appCopy.memoryUnit}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${
                          storageMatched
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {storageMatched ? appCopy.matchedBadge : appCopy.adjustedBadge}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-slate-500">{appCopy.storageNotSpecified}</span>
                  )}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-slate-600">{appCopy.gpu}</dt>
                <dd className="mt-0.5 text-xs font-medium text-slate-900">
                  {approvedAllocation.gpuLabel}
                </dd>
              </div>
            </dl>

            {approvedAllocation.reviewNotes && (
              <div className="mb-4 mt-2 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                <span className="font-medium text-slate-900">{appCopy.reviewNotePrefix} </span>
                {approvedAllocation.reviewNotes}
              </div>
            )}

            <p className="mb-3 text-[11px] text-slate-500">
              {formatTemplate(appCopy.reviewedByTemplate, {
                reviewer: approvedAllocation.reviewedBy,
                date: formatDateTime(approvedAllocation.reviewedAt),
              })}
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-3 p-6 text-sm text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <p>{appCopy.emptyMessage}</p>
          </div>
        )}
      </SectionCard>
    </section>
  );
};
