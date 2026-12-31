import React, { useState } from 'react';
import { Pencil } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { SectionCard } from '@/components/ui/Card';
import { TextInput, SelectInput } from '@/components/forms/FormField';
import {
  authContent,
  departmentsContent,
  resourcesContent,
  VIT_DEPARTMENT_NAMES,
} from '@/config/content';
import { usePortal } from '@/hooks';
import { formatDateTime, formatTemplate } from '@/utils/formatters';
import { sanitizeEmployeeId, validateEmployeeProfile } from '@/utils/validation';
import type { ValidationErrors } from '@/types';

const copy = authContent.profile;
const maxDigits = resourcesContent.validation.employeeIdDigits;

export const ProfilePage: React.FC = () => {
  const { session, employee, allowStudentEmail, updateProfile } = usePortal();

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: employee.fullName,
    employeeId: sanitizeEmployeeId(employee.employeeId),
    email: employee.email,
    mobileNumber: employee.mobileNumber,
    department: employee.department,
    designation: employee.designation ?? '',
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const resetFormFromEmployee = () => {
    setForm({
      fullName: employee.fullName,
      employeeId: sanitizeEmployeeId(employee.employeeId),
      email: employee.email,
      mobileNumber: employee.mobileNumber,
      department: employee.department,
      designation: employee.designation ?? '',
    });
    setErrors({});
    setSubmitError(null);
  };

  const handleStartEdit = () => {
    resetFormFromEmployee();
    setSavedNotice(false);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    resetFormFromEmployee();
    setIsEditing(false);
  };

  const handleChange = (field: keyof typeof form, value: string) => {
    const nextValue = field === 'employeeId' ? sanitizeEmployeeId(value) : value;
    setForm((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError(null);
    if (savedNotice) setSavedNotice(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditing) return;

    setSubmitError(null);
    const validationErrors = validateEmployeeProfile(form, { allowStudentEmail });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile(form);
      setIsEditing(false);
      setSavedNotice(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : copy.saveErrorFallback);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <SectionCard
            title={copy.cardTitle}
            subtitle={isEditing ? copy.editingSubtitle : copy.readOnlySubtitle}
            noBodyPadding={isEditing}
            headerAction={
              !isEditing ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleStartEdit}
                  leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  {copy.editButtonLabel}
                </Button>
              ) : undefined
            }
          >
            {isEditing ? (
              <form onSubmit={handleSubmit} noValidate>
                <div className="p-6">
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
                      />
                    </div>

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

                    <TextInput
                      label={copy.fields.mobileNumber.label}
                      name="mobileNumber"
                      type="tel"
                      required
                      value={form.mobileNumber}
                      onChange={(e) => handleChange('mobileNumber', e.target.value)}
                      error={errors.mobileNumber}
                      placeholder={copy.fields.mobileNumber.placeholder}
                    />

                    <div className="sm:col-span-2">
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
                    </div>

                    <div className="sm:col-span-2">
                      <SelectInput
                        label={copy.fields.department.label}
                        name="department"
                        required
                        value={form.department}
                        onChange={(e) => handleChange('department', e.target.value)}
                        options={VIT_DEPARTMENT_NAMES}
                        placeholder={
                          copy.fields.department.placeholder ?? departmentsContent.placeholder
                        }
                        error={errors.department}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
                  <Button variant="secondary" onClick={handleCancelEdit} disabled={isSaving}>
                    {copy.cancelButtonLabel}
                  </Button>
                  <Button type="submit" isLoading={isSaving}>
                    {copy.saveButtonLabel}
                  </Button>
                </div>
              </form>
            ) : (
              <div>
                {savedNotice && (
                  <ErrorBanner
                    variant="success"
                    message={copy.savedSuccessMessage}
                    className="mb-5"
                  />
                )}

                <dl className="grid gap-5 text-sm sm:grid-cols-2">
                  <div className="sm:col-span-2 border-b border-slate-100 pb-4">
                    <dt className="text-xs font-medium text-slate-500">
                      {copy.fields.fullName.label}
                    </dt>
                    <dd className="mt-1 font-medium text-slate-900">{employee.fullName}</dd>
                  </div>

                  <div className="border-b border-slate-100 pb-4">
                    <dt className="text-xs font-medium text-slate-500">
                      {copy.fields.employeeId.label}
                    </dt>
                    <dd className="mt-1 font-mono font-medium text-slate-900 tracking-wider">
                      {employee.employeeId}
                    </dd>
                  </div>

                  <div className="border-b border-slate-100 pb-4">
                    <dt className="text-xs font-medium text-slate-500">
                      {copy.fields.mobileNumber.label}
                    </dt>
                    <dd className="mt-1 text-slate-900">{employee.mobileNumber}</dd>
                  </div>

                  <div className="sm:col-span-2 border-b border-slate-100 pb-4">
                    <dt className="text-xs font-medium text-slate-500">
                      {copy.fields.email.label}
                    </dt>
                    <dd className="mt-1 text-slate-900 break-all">{employee.email}</dd>
                  </div>

                  <div className="sm:col-span-2">
                    <dt className="text-xs font-medium text-slate-500">
                      {copy.fields.department.label}
                    </dt>
                    <dd className="mt-1 text-slate-900">{employee.department}</dd>
                  </div>
                </dl>
              </div>
            )}
          </SectionCard>
        </div>

        <aside className="lg:col-span-4">
          <SectionCard title={copy.metadataCardTitle}>
            <dl className="space-y-3 divide-y divide-slate-100 text-xs">
              <div className="pt-0">
                <dt className="text-slate-500">{copy.metadataLabels.department}</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{employee.department}</dd>
              </div>
              <div className="pt-3">
                <dt className="text-slate-500">{copy.metadataLabels.provider}</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {session.provider === 'google'
                    ? copy.providerLabels.google
                    : copy.providerLabels.email}
                </dd>
              </div>
              <div className="pt-3">
                <dt className="text-slate-500">{copy.metadataLabels.onboardingStatus}</dt>
                <dd className="mt-0.5 font-medium text-emerald-700">
                  {employee.onboardingCompleted
                    ? copy.onboardingStatusLabels.completed
                    : copy.onboardingStatusLabels.pending}
                </dd>
              </div>
              <div className="pt-3">
                <dt className="text-slate-500">{copy.metadataLabels.lastUpdated}</dt>
                <dd className="mt-0.5 text-slate-800">{formatDateTime(employee.updatedAt)}</dd>
              </div>
            </dl>
          </SectionCard>
        </aside>
      </div>
    </div>
  );
};
