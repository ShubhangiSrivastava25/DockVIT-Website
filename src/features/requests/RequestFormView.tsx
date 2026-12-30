import React from 'react';
import { Eye, Info } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SectionCard } from '@/components/ui/Card';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { TextInput, TextArea } from '@/components/forms/FormField';
import { PackageTagInput } from '@/components/forms/PackageTagInput';
import { requestsContent, resourcesContent } from '@/config/content';
import { formatTemplate } from '@/utils/formatters';
import { PURPOSE_MAX_WORDS } from '@/utils/validation';
import type { GpuPerformanceLevel, NewRequestDraft, ValidationErrors } from '@/types';

interface RequestFormViewProps {
  draft: NewRequestDraft;
  errors: ValidationErrors;
  formBannerError: string | null;
  purposeWordCount: number;
  durationDays: number | null;
  onFieldChange: <K extends keyof NewRequestDraft>(field: K, value: NewRequestDraft[K]) => void;
  onCancel: () => void;
  onSubmitReview: (e: React.FormEvent) => void;
}

const copy = requestsContent.newRequest;
const { sections, actions } = copy;
const rules = resourcesContent.validation;

export const RequestFormView: React.FC<RequestFormViewProps> = ({
  draft,
  errors,
  formBannerError,
  purposeWordCount,
  durationDays,
  onFieldChange,
  onCancel,
  onSubmitReview,
}) => {
  const isOverWordLimit = purposeWordCount > PURPOSE_MAX_WORDS;
  const durationUnit = durationDays === 1 ? copy.durationDaySingular : copy.durationDayPlural;

  return (
    <>
      {formBannerError && (
        <ErrorBanner
          variant="error"
          message={<span className="font-medium text-sm">{formBannerError}</span>}
          className="mb-6"
        />
      )}

      <form onSubmit={onSubmitReview} noValidate className="space-y-6">
        <SectionCard
          eyebrow={sections.research.eyebrow}
          title={sections.research.title}
          subtitle={sections.research.subtitle}
        >
          <div className="space-y-5">
            <TextArea
              label={sections.research.purposeLabel}
              name="purpose"
              required
              rows={3}
              value={draft.purpose}
              onChange={(e) => onFieldChange('purpose', e.target.value)}
              error={errors.purpose}
              placeholder={sections.research.purposePlaceholder}
              labelRight={
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isOverWordLimit
                      ? 'font-semibold text-rose-700'
                      : purposeWordCount >= rules.purposeWarningWords
                        ? 'font-medium text-amber-700'
                        : 'text-slate-500'
                  }`}
                >
                  {formatTemplate(copy.wordsCounterTemplate, {
                    count: purposeWordCount,
                    max: PURPOSE_MAX_WORDS,
                  })}
                </span>
              }
              hint={formatTemplate(sections.research.purposeHintTemplate, {
                max: PURPOSE_MAX_WORDS,
              })}
            />

            <TextArea
              label={sections.research.expectedOutcomeLabel}
              name="expectedOutcome"
              required
              rows={3}
              value={draft.expectedOutcome}
              onChange={(e) => onFieldChange('expectedOutcome', e.target.value)}
              error={errors.expectedOutcome}
              placeholder={sections.research.expectedOutcomePlaceholder}
              hint={sections.research.expectedOutcomeHint}
            />
          </div>
        </SectionCard>

        <SectionCard
          eyebrow={sections.computing.eyebrow}
          title={sections.computing.title}
          subtitle={sections.computing.subtitle}
        >
          <div className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput
                label={sections.computing.storageLabel}
                name="storageGb"
                type="number"
                min={rules.storageGb.min}
                max={rules.storageGb.max}
                step={rules.storageGb.step}
                required
                unit={rules.storageGb.unit}
                value={draft.storageGb}
                onChange={(e) => onFieldChange('storageGb', e.target.value)}
                error={errors.storageGb}
                hint={formatTemplate(sections.computing.storageHintTemplate, {
                  min: rules.storageGb.min.toLocaleString('en-US'),
                  max: rules.storageGb.max.toLocaleString('en-US'),
                  unit: rules.storageGb.unit,
                })}
              />
              <TextInput
                label={sections.computing.ramLabel}
                name="ramGb"
                type="number"
                min={rules.ramGb.min}
                max={rules.ramGb.max}
                step={rules.ramGb.step}
                required
                unit={rules.ramGb.unit}
                value={draft.ramGb}
                onChange={(e) => onFieldChange('ramGb', e.target.value)}
                error={errors.ramGb}
                hint={formatTemplate(sections.computing.ramHintTemplate, {
                  min: rules.ramGb.min.toLocaleString('en-US'),
                  max: rules.ramGb.max.toLocaleString('en-US'),
                  unit: rules.ramGb.unit,
                })}
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-800">
                {sections.computing.gpuLabel} <span className="text-rose-600">*</span>
              </span>
              <p className="mt-0.5 text-xs text-slate-500">{sections.computing.gpuDescription}</p>

              <div
                className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
                role="radiogroup"
                aria-label={sections.computing.gpuLabel}
              >
                {resourcesContent.gpuTiers.map((tier) => {
                  const isSelected = draft.gpuPerformance === tier.level;
                  return (
                    <label
                      key={tier.level}
                      className={`relative flex cursor-pointer flex-col rounded-md border p-4 transition-colors ${
                        isSelected
                          ? 'border-blue-700 bg-blue-50/60 ring-1 ring-blue-700'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="gpuPerformance"
                        value={tier.level}
                        checked={isSelected}
                        onChange={() =>
                          onFieldChange('gpuPerformance', tier.level as GpuPerformanceLevel)
                        }
                        className="sr-only"
                      />
                      <span className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">{tier.level}</span>
                        <span
                          className={`h-3.5 w-3.5 rounded-full border ${
                            isSelected
                              ? 'border-4 border-blue-700 bg-white'
                              : 'border-slate-300 bg-white'
                          }`}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="mt-1.5 text-xs font-medium text-slate-700">
                        {tier.summary}
                      </span>
                      <span className="mt-1 text-[11px] leading-relaxed text-slate-500">
                        {tier.guidance}
                      </span>
                    </label>
                  );
                })}
              </div>
              {errors.gpuPerformance && (
                <p className="mt-1.5 text-xs font-medium text-rose-700">{errors.gpuPerformance}</p>
              )}
            </div>

            <div className="flex items-start gap-2.5 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <p>{sections.computing.gpuNotice}</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          eyebrow={sections.software.eyebrow}
          title={sections.software.title}
          subtitle={sections.software.subtitle}
        >
          <PackageTagInput
            packages={draft.pythonPackages}
            onChange={(next) => onFieldChange('pythonPackages', next)}
          />
        </SectionCard>

        <SectionCard
          eyebrow={sections.duration.eyebrow}
          title={sections.duration.title}
          subtitle={sections.duration.subtitle}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <TextInput
              label={sections.duration.startDateLabel}
              name="startDate"
              type="date"
              required
              value={draft.startDate}
              onChange={(e) => onFieldChange('startDate', e.target.value)}
              error={errors.startDate}
            />
            <TextInput
              label={sections.duration.endDateLabel}
              name="endDate"
              type="date"
              required
              min={draft.startDate || undefined}
              value={draft.endDate}
              onChange={(e) => onFieldChange('endDate', e.target.value)}
              error={errors.endDate}
            />
          </div>
          {durationDays !== null && (
            <p className="mt-3 text-xs text-slate-600">
              {copy.durationPrefix}{' '}
              <strong className="font-medium text-slate-900 tabular-nums">
                {durationDays} {durationUnit}
              </strong>
            </p>
          )}
        </SectionCard>

        <div className="flex flex-col-reverse gap-3 rounded-md border border-slate-200 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="secondary" onClick={onCancel}>
            {actions.cancelLabel}
          </Button>
          <Button type="submit" leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}>
            {actions.reviewLabel}
          </Button>
        </div>
      </form>
    </>
  );
};
