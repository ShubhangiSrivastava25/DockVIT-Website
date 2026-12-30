import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';
import { requestsContent, resourcesContent } from '@/config/content';
import { RequestStepIndicator } from '@/features/requests/RequestStepIndicator';
import { RequestFormView } from '@/features/requests/RequestFormView';
import { RequestReviewView } from '@/features/requests/RequestReviewView';
import { RequestConfirmationView } from '@/features/requests/RequestConfirmationView';
import { usePortal } from '@/hooks';
import { formatTemplate, getDurationDays } from '@/utils/formatters';
import { countWords, validateResourceRequest } from '@/utils/validation';
import type { NewRequestDraft, ResourceRequest, ValidationErrors } from '@/types';

type WorkflowStep = 'edit' | 'review' | 'submitted';

const copy = requestsContent.newRequest;
const rules = resourcesContent.validation;

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDefaultEndDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + rules.defaultDurationDays);
  return date.toISOString().slice(0, 10);
}

export const NewRequestPage: React.FC = () => {
  const { employee, submitRequest } = usePortal();
  const navigate = useNavigate();

  const [step, setStep] = useState<WorkflowStep>('edit');
  const [draft, setDraft] = useState<NewRequestDraft>({
    purpose: '',
    expectedOutcome: '',
    storageGb: rules.storageGb.default,
    ramGb: rules.ramGb.default,
    gpuPerformance: rules.defaultGpuTier,
    pythonPackages: [],
    startDate: getTodayIso(),
    endDate: getDefaultEndDate(),
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formBannerError, setFormBannerError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<ResourceRequest | null>(null);

  const purposeWordCount = useMemo(() => countWords(draft.purpose), [draft.purpose]);
  const durationDays = useMemo(
    () => getDurationDays(draft.startDate, draft.endDate),
    [draft.startDate, draft.endDate],
  );

  const updateField = <K extends keyof NewRequestDraft>(
    field: K,
    value: NewRequestDraft[K],
  ) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formBannerError) setFormBannerError(null);
  };

  const runValidation = (): boolean => {
    const validationErrors = validateResourceRequest(draft);
    const errorCount = Object.keys(validationErrors).length;
    if (errorCount > 0) {
      setErrors(validationErrors);
      const template =
        errorCount === 1 ? copy.bannerErrorSingularTemplate : copy.bannerErrorPluralTemplate;
      setFormBannerError(formatTemplate(template, { count: errorCount }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    }
    setErrors({});
    setFormBannerError(null);
    return true;
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (runValidation()) {
      setStep('review');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBackToEdit = () => {
    setStep('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinalSubmit = async () => {
    if (!runValidation()) {
      setStep('edit');
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const created = await submitRequest(draft);
      setSubmittedRequest(created);
      setStep('submitted');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : copy.submitErrorFallback);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'submitted' && submittedRequest) {
    return (
      <RequestConfirmationView
        request={submittedRequest}
        onGoToDashboard={() => navigate('/dashboard')}
      />
    );
  }

  if (step === 'review') {
    return (
      <div>
        <PageHeader
          eyebrow={copy.reviewHeader.eyebrow}
          title={copy.reviewHeader.title}
          description={copy.reviewHeader.description}
        />
        <RequestStepIndicator currentStep={2} />
        <RequestReviewView
          employee={employee}
          draft={draft}
          purposeWordCount={purposeWordCount}
          durationDays={durationDays}
          submitError={submitError}
          isSubmitting={isSubmitting}
          onBackToEdit={handleBackToEdit}
          onConfirmSubmit={() => void handleFinalSubmit()}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow={copy.formHeader.eyebrow}
        title={copy.formHeader.title}
        description={copy.formHeader.description}
      />
      <RequestStepIndicator currentStep={1} />
      <RequestFormView
        draft={draft}
        errors={errors}
        formBannerError={formBannerError}
        purposeWordCount={purposeWordCount}
        durationDays={durationDays}
        onFieldChange={updateField}
        onCancel={() => navigate('/dashboard')}
        onSubmitReview={handleReviewSubmit}
      />
    </div>
  );
};
