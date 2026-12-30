import React from 'react';
import { AlertCircle } from 'lucide-react';

interface BaseFieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  error?: string;
  labelRight?: React.ReactNode;
  children: React.ReactNode;
}

export const FieldWrapper: React.FC<BaseFieldProps> = ({
  label,
  htmlFor,
  required,
  hint,
  error,
  labelRight,
  children,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-baseline justify-between gap-2">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-800">
        {label}
        {required && <span className="ml-0.5 text-rose-600" aria-hidden="true">*</span>}
      </label>
      {labelRight}
    </div>
    {children}
    {error ? (
      <p className="flex items-center gap-1.5 text-xs font-medium text-rose-700" role="alert">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{error}</span>
      </p>
    ) : hint ? (
      <p className="text-xs text-slate-500">{hint}</p>
    ) : null}
  </div>
);

export const inputBaseClasses =
  'block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 disabled:bg-slate-50 disabled:text-slate-500';

export const getInputStateClasses = (hasError?: boolean) =>
  hasError
    ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600/15'
    : 'border-slate-300 hover:border-slate-400';

interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  labelRight?: React.ReactNode;
  unit?: string;
}

export const TextInput: React.FC<TextInputProps> = ({
  label,
  id,
  name,
  required,
  hint,
  error,
  labelRight,
  unit,
  className = '',
  ...props
}) => {
  const inputId = id ?? name ?? label.toLowerCase().replace(/\s+/g, '-');

  return (
    <FieldWrapper
      label={label}
      htmlFor={inputId}
      required={required}
      hint={hint}
      error={error}
      labelRight={labelRight}
    >
      <div className="relative">
        <input
          id={inputId}
          name={name}
          required={required}
          aria-invalid={Boolean(error)}
          className={`${inputBaseClasses} ${getInputStateClasses(Boolean(error))} ${
            unit ? 'pr-12' : ''
          } ${className}`}
          {...props}
        />
        {unit && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-slate-500">
            {unit}
          </span>
        )}
      </div>
    </FieldWrapper>
  );
};

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
  labelRight?: React.ReactNode;
}

export const TextArea: React.FC<TextAreaProps> = ({
  label,
  id,
  name,
  required,
  hint,
  error,
  labelRight,
  className = '',
  rows = 3,
  ...props
}) => {
  const inputId = id ?? name ?? label.toLowerCase().replace(/\s+/g, '-');

  return (
    <FieldWrapper
      label={label}
      htmlFor={inputId}
      required={required}
      hint={hint}
      error={error}
      labelRight={labelRight}
    >
      <textarea
        id={inputId}
        name={name}
        required={required}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`${inputBaseClasses} ${getInputStateClasses(Boolean(error))} resize-y ${className}`}
        {...props}
      />
    </FieldWrapper>
  );
};

interface SelectInputProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  hint?: string;
  error?: string;
  labelRight?: React.ReactNode;
  placeholder?: string;
  options: readonly string[];
}

export const SelectInput: React.FC<SelectInputProps> = ({
  label,
  id,
  name,
  required,
  hint,
  error,
  labelRight,
  placeholder = 'Select an option',
  options,
  className = '',
  value,
  ...props
}) => {
  const inputId = id ?? name ?? label.toLowerCase().replace(/\s+/g, '-');

  return (
    <FieldWrapper
      label={label}
      htmlFor={inputId}
      required={required}
      hint={hint}
      error={error}
      labelRight={labelRight}
    >
      <select
        id={inputId}
        name={name}
        required={required}
        aria-invalid={Boolean(error)}
        value={value}
        className={`${inputBaseClasses} ${getInputStateClasses(Boolean(error))} ${
          !value ? 'text-slate-400' : 'text-slate-900'
        } ${className}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option} className="text-slate-900">
            {option}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );
};
