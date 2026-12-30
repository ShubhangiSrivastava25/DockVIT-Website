import React from 'react';
import { ArrowLeft, Send, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DetailGrid, SectionCard } from '@/components/ui/Card';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { requestsContent, resourcesContent } from '@/config/content';
import { formatDate, formatTemplate } from '@/utils/formatters';
import type { EmployeeProfile, NewRequestDraft } from '@/types';

interface RequestReviewViewProps {
  employee: EmployeeProfile;
  draft: NewRequestDraft;
  purposeWordCount: number;
  durationDays: number | null;
  submitError: string | null;
  isSubmitting: boolean;
  onBackToEdit: () => void;
  onConfirmSubmit: () => void;
}

const copy = requestsContent.newRequest;
const { reviewSections, actions } = copy;
const rules = resourcesContent.validation;

export const RequestReviewView: React.FC<RequestReviewViewProps> = ({
  employee,
  draft,
  purposeWordCount,
  durationDays,
  submitError,
  isSubmitting,
  onBackToEdit,
  onConfirmSubmit,
}) => {
  const durationUnit = durationDays === 1 ? copy.durationDaySingular : copy.durationDayPlural;

  return (
    <div className="space-y-6">
      {submitError && (
        <ErrorBanner
          variant="error"
          message={<span className="font-medium text-sm">{submitError}</span>}
        />
      )}

      <SectionCard title={reviewSections.researchTitle}>
        <div className="space-y-4 text-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {formatTemplate(reviewSections.purposeLabelTemplate, { count: purposeWordCount })}
            </p>
            <p className="mt-1 leading-relaxed text-slate-900">{draft.purpose}</p>
          </div>
          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-medium text-slate-500">
              {reviewSections.expectedOutcomeLabel}
            </p>
            <p className="mt-1 leading-relaxed text-slate-900">{draft.expectedOutcome}</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title={reviewSections.computingTitle}>
        <DetailGrid
          columns={3}
          items={[
            {
              label: reviewSections.storageLabel,
              value: (
                <span className="text-base font-semibold text-navy-900 tabular-nums">
                  {draft.storageGb} {rules.storageGb.unit}
                </span>
              ),
            },
            {
              label: reviewSections.ramLabel,
              value: (
                <span className="text-base font-semibold text-navy-900 tabular-nums">
                  {draft.ramGb} {rules.ramGb.unit}
                </span>
              ),
            },
            {
              label: reviewSections.gpuLabel,
              value: (
                <span className="text-base font-semibold text-navy-900">
                  {draft.gpuPerformance}
                </span>
              ),
            },
            {
              label: reviewSections.startDateLabel,
              value: formatDate(draft.startDate),
            },
            {
              label: reviewSections.endDateLabel,
              value: formatDate(draft.endDate),
            },
            ...(durationDays !== null
              ? [
                  {
                    label: reviewSections.durationLabel,
                    value: (
                      <span className="tabular-nums">
                        {durationDays} {durationUnit}
                      </span>
                    ),
                  },
                ]
              : []),
          ]}
        />
      </SectionCard>

      <SectionCard title={reviewSections.packagesTitle}>
        {draft.pythonPackages.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {draft.pythonPackages.map((pkg, index) => (
              <span
                key={`${pkg}-${index}`}
                className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-800"
              >
                {pkg}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">{reviewSections.packagesEmpty}</p>
        )}
      </SectionCard>

      <SectionCard
        title={reviewSections.employeeTitle}
        titleIcon={<UserCheck className="h-4 w-4 text-slate-600" aria-hidden="true" />}
        headerTone="subtle"
        headerAction={
          <span className="text-[11px] font-medium text-slate-500">
            {reviewSections.employeeBadge}
          </span>
        }
      >
        <DetailGrid
          columns={3}
          items={[
            {
              label: reviewSections.employeeFields.employeeId,
              value: employee.employeeId,
              mono: true,
            },
            {
              label: reviewSections.employeeFields.fullName,
              value: employee.fullName,
            },
            {
              label: reviewSections.employeeFields.email,
              value: employee.email,
            },
            {
              label: reviewSections.employeeFields.mobileNumber,
              value: employee.mobileNumber,
            },
            {
              label: reviewSections.employeeFields.department,
              value: employee.department,
              span: 2,
            },
          ]}
        />
      </SectionCard>

      <div className="flex flex-col-reverse gap-3 rounded-md border border-slate-200 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="secondary"
          onClick={onBackToEdit}
          disabled={isSubmitting}
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
        >
          {actions.backToEditLabel}
        </Button>
        <Button
          onClick={onConfirmSubmit}
          isLoading={isSubmitting}
          leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
        >
          {actions.submitLabel}
        </Button>
      </div>
    </div>
  );
};
