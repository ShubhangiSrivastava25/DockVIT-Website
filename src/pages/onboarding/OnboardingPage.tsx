import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { TextInput, SelectInput } from '@/components/forms/FormField';
import {
  authContent,
  departmentsContent,
  resourcesContent,
  VIT_DEPARTMENT_NAMES,
} from '@/config/content';
import { usePortal } from '@/hooks';
import { formatTemplate } from '@/utils/formatters';
import { sanitizeEmployeeId, validateEmployeeProfile } from '@/utils/validation';
import type { ValidationErrors } from '@/types';

const copy = authContent.onboarding;
const maxDigits = resourcesContent.validation.employeeIdDigits;
const emailDomainLabels = resourcesContent.validation.allowedEmailDomains.map(
  (domain) => `@${domain}`,
);

export const OnboardingPage: React.FC = () => {
  const { session, employee, completeOnboarding, signOut } = usePortal();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: employee.fullName,
    employeeId: sanitizeEmployeeId(employee.employeeId),
    email: employee.email || session.userEmail || '',
    mobileNumber: employee.mobileNumber,
    department: employee.department,
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: keyof typeof form, value: string) => {
    const nextValue = field === 'employeeId' ? sanitizeEmployeeId(value) : value;
    setForm((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateEmployeeProfile(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await completeOnboarding(form);
      navigate('/dashboard');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : copy.saveErrorFallback);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <BrandMark variant="dark" showSubtitle />
          <button
            type="button"
            onClick={handleSignOut}
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            {copy.signOutLabel}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            {copy.eyebrow}
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-navy-900">
            {copy.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{copy.description}</p>
        </div>

        <ErrorBanner
          variant="info"
          message={
            <p>
              {copy.infoBannerPrefix}{' '}
              {emailDomainLabels.map((label, idx) => (
                <React.Fragment key={label}>
                  {idx > 0 && (idx === emailDomainLabels.length - 1 ? ' or ' : ', ')}
                  <span className="font-mono">{label}</span>
                </React.Fragment>
              ))}{' '}
              {copy.infoBannerSuffix}
            </p>
          }
          className="mb-6"
        />

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-md border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          {submitError && (
            <ErrorBanner variant="error" message={submitError} className="mb-5" />
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <TextInput
                label={copy.fields.fullName.label}
                name="fullName"
                required
                value={form.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                error={errors.fullName}
                placeholder={copy.fields.fullName.placeholder}
                hint={copy.fields.fullName.hint}
              />
            </div>

            <div className="sm:col-span-2">
              <TextInput
                label={copy.fields.employeeId.label}
                name="employeeId"
                type="text"
                inputMode="numeric"
                pattern={`\\d{${maxDigits}}`}
                maxLength={maxDigits}
                autoComplete="off"
                required
                value={form.employeeId}
                onChange={(e) => handleChange('employeeId', e.target.value)}
                error={errors.employeeId}
                placeholder={copy.fields.employeeId.placeholder}
                className="font-mono tracking-wider"
                labelRight={
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {formatTemplate(copy.digitsCounterTemplate, {
                      current: form.employeeId.length,
                      max: maxDigits,
                    })}
                  </span>
                }
                hint={copy.fields.employeeId.hint}
              />
            </div>

            <div className="sm:col-span-2">
              <SelectInput
                label={copy.fields.department.label}
                name="department"
                required
                value={form.department}
                onChange={(e) => handleChange('department', e.target.value)}
                options={VIT_DEPARTMENT_NAMES}
                placeholder={copy.fields.department.placeholder ?? departmentsContent.placeholder}
                error={errors.department}
                hint={copy.fields.department.hint}
              />
            </div>

            <TextInput
              label={copy.fields.email.label}
              name="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              error={errors.email}
              placeholder={copy.fields.email.placeholder}
              hint={copy.fields.email.hint}
            />

            <TextInput
              label={copy.fields.mobileNumber.label}
              name="mobileNumber"
              type="tel"
              required
              value={form.mobileNumber}
              onChange={(e) => handleChange('mobileNumber', e.target.value)}
              error={errors.mobileNumber}
              placeholder={copy.fields.mobileNumber.placeholder}
              hint={copy.fields.mobileNumber.hint}
            />
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              {copy.requiredNotePrefix} <span className="text-rose-600">*</span>{' '}
              {copy.requiredNoteSuffix}
            </p>
            <Button
              type="submit"
              isLoading={isSubmitting}
              rightIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            >
              {copy.submitLabel}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
};
