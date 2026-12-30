import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, TerminalSquare } from 'lucide-react';
import { DetailGrid, SectionCard } from '@/components/ui/Card';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { RequestStatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { AllocationComparison } from '@/features/requests/AllocationComparison';
import { requestsContent } from '@/config/content';
import { usePortal } from '@/hooks';
import {
  formatDate,
  formatDateTime,
  formatTemplate,
  getDurationDays,
} from '@/utils/formatters';

const copy = requestsContent.details;
const statusDescriptions = requestsContent.statuses.descriptions;
const reqCopy = requestsContent.newRequest;

export const RequestDetailsPage: React.FC = () => {
  const { requestId } = useParams<{ requestId: string }>();
  const { getRequestById, container } = usePortal();

  const request = requestId ? getRequestById(requestId) : undefined;

  if (!request) {
    return (
      <div>
        <Link
          to="/requests"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{copy.backLinkLabel}</span>
        </Link>
        <EmptyState
          icon={<AlertCircle className="h-5 w-5" />}
          title={copy.notFoundTitle}
          description={formatTemplate(copy.notFoundDescriptionTemplate, {
            id: requestId ?? '',
          })}
          action={
            <Link
              to="/requests"
              className="inline-flex h-9 items-center rounded-md bg-navy-900 px-4 text-sm font-medium text-white hover:bg-navy-800"
            >
              {copy.returnLinkLabel}
            </Link>
          }
        />
      </div>
    );
  }

  const durationDays = getDurationDays(request.startDate, request.endDate);
  const durationUnit = durationDays === 1 ? reqCopy.durationDaySingular : reqCopy.durationDayPlural;
  const linkedContainer = container && container.requestId === request.id ? container : null;

  return (
    <div>
      <div className="mb-4">
        <Link
          to="/requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{copy.backLinkLabel}</span>
        </Link>
      </div>

      <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-xl font-semibold text-navy-900 sm:text-2xl">
              {request.displayId}
            </h1>
            <RequestStatusBadge status={request.status} />
          </div>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            {statusDescriptions[request.status]}
          </p>
        </div>

        {linkedContainer && (
          <Link
            to="/container"
            className="inline-flex h-9.5 shrink-0 items-center gap-2 rounded-md bg-navy-900 px-4 text-sm font-medium text-white hover:bg-navy-800"
          >
            <TerminalSquare className="h-4 w-4" aria-hidden="true" />
            <span>{copy.viewContainerLabel}</span>
          </Link>
        )}
      </div>

      {request.status === 'Rejected' && request.rejectionReason && (
        <ErrorBanner
          variant="error"
          title={copy.rejectionBannerTitle}
          message={<p className="text-sm">{request.rejectionReason}</p>}
          className="mb-6 px-5 py-4"
        />
      )}

      {request.status === 'Failed' && request.failureReason && (
        <ErrorBanner
          variant="error"
          title={copy.failureBannerTitle}
          message={<p className="text-sm">{request.failureReason}</p>}
          className="mb-6 px-5 py-4"
        />
      )}

      <div className="space-y-6">
        <SectionCard title={copy.sections.requestInfo.title}>
          <DetailGrid
            columns={4}
            items={[
              {
                label: copy.sections.requestInfo.requestId,
                value: request.displayId,
                mono: true,
                secondary: (
                  <span className="font-mono text-[10.5px] text-slate-400 break-all">
                    {request.id}
                  </span>
                ),
              },
              {
                label: copy.sections.requestInfo.submittedOn,
                value: formatDateTime(request.submittedAt),
              },
              {
                label: copy.sections.requestInfo.lastUpdated,
                value: formatDateTime(request.updatedAt),
              },
              {
                label: copy.sections.requestInfo.usageDuration,
                value: `${formatDate(request.startDate)} – ${formatDate(request.endDate)}`,
                secondary:
                  durationDays !== null ? `${durationDays} ${durationUnit}` : undefined,
              },
            ]}
          />
        </SectionCard>

        <AllocationComparison request={request} />

        <SectionCard title={copy.sections.researchDetails.title}>
          <div className="space-y-5 text-sm">
            <div>
              <h3 className="text-xs font-medium text-slate-500">
                {copy.sections.researchDetails.purpose}
              </h3>
              <p className="mt-1.5 leading-relaxed text-slate-800">{request.purpose}</p>
            </div>
            <div className="border-t border-slate-100 pt-5">
              <h3 className="text-xs font-medium text-slate-500">
                {copy.sections.researchDetails.expectedOutcome}
              </h3>
              <p className="mt-1.5 leading-relaxed text-slate-800">{request.expectedOutcome}</p>
            </div>
            <div className="border-t border-slate-100 pt-5">
              <h3 className="text-xs font-medium text-slate-500">
                {copy.sections.researchDetails.packages}
              </h3>
              {request.pythonPackages.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {request.pythonPackages.map((pkg, idx) => (
                    <span
                      key={`${pkg}-${idx}`}
                      className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-800"
                    >
                      {pkg}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-slate-500">
                  {copy.sections.researchDetails.packagesEmpty}
                </p>
              )}
            </div>
          </div>
        </SectionCard>

        <SectionCard title={copy.sections.employeeInfo.title}>
          <DetailGrid
            columns={4}
            items={[
              {
                label: copy.sections.employeeInfo.employeeId,
                value: request.employeeSnapshot.employeeId,
                mono: true,
              },
              {
                label: copy.sections.employeeInfo.fullName,
                value: request.employeeSnapshot.fullName,
              },
              {
                label: copy.sections.employeeInfo.email,
                value: request.employeeSnapshot.email,
              },
              {
                label: copy.sections.employeeInfo.mobileNumber,
                value: request.employeeSnapshot.mobileNumber,
              },
              {
                label: copy.sections.employeeInfo.department,
                value: request.employeeSnapshot.department,
                span: 4,
              },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
};
