import React, { useState } from 'react';
import { AlertCircle, Plus, X } from 'lucide-react';
import { resourcesContent } from '@/config/content';
import { formatTemplate } from '@/utils/formatters';
import { hasDuplicatePackage, normalizePackageName } from '@/utils/validation';

interface PackageTagInputProps {
  packages: string[];
  onChange: (next: string[]) => void;
}

const copy = resourcesContent.pythonPackages;

export const PackageTagInput: React.FC<PackageTagInputProps> = ({ packages, onChange }) => {
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const handleAdd = () => {
    const cleaned = normalizePackageName(inputValue);
    if (!cleaned) {
      setInputError(copy.emptyError);
      return;
    }

    if (hasDuplicatePackage(packages, cleaned)) {
      setInputError(formatTemplate(copy.duplicateErrorTemplate, { name: cleaned }));
      return;
    }

    onChange([...packages, cleaned]);
    setInputValue('');
    setInputError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  const handleRemove = (indexToRemove: number) => {
    onChange(packages.filter((_, index) => index !== indexToRemove));
    if (inputError) setInputError(null);
  };

  const countLabel = packages.length === 1 ? copy.countSingular : copy.countPlural;

  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor="python-package-input" className="block text-sm font-medium text-slate-800">
          {copy.label}
        </label>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {packages.length} {countLabel} {copy.countSuffix}
        </span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
        <input
          id="python-package-input"
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (inputError) setInputError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={copy.placeholder}
          autoComplete="off"
          aria-invalid={Boolean(inputError)}
          aria-describedby="python-package-helper"
          className={`block flex-1 rounded-md border bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
            inputError
              ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600/15'
              : 'border-slate-300 hover:border-slate-400 focus:border-blue-700 focus:ring-blue-700/15'
          }`}
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex h-9.5 shrink-0 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 active:bg-slate-100 sm:h-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{copy.addButtonLabel}</span>
        </button>
      </div>

      {inputError ? (
        <p className="flex items-center gap-1.5 text-xs font-medium text-rose-700" role="alert">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{inputError}</span>
        </p>
      ) : (
        <p id="python-package-helper" className="text-xs text-slate-500">
          {copy.helperText}
        </p>
      )}

      {packages.length > 0 ? (
        <div
          className="flex flex-wrap gap-2 rounded-md border border-slate-200 bg-slate-50 p-3"
          aria-label={copy.chipsAriaLabel}
        >
          {packages.map((pkg, index) => (
            <span
              key={`${pkg}-${index}`}
              className="inline-flex items-center gap-1.5 rounded border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono text-xs font-medium text-blue-900"
            >
              <span>{pkg}</span>
              <button
                type="button"
                onClick={() => handleRemove(index)}
                aria-label={formatTemplate(copy.removeAriaTemplate, { name: pkg })}
                className="rounded p-0.5 text-blue-700 transition-colors hover:bg-blue-100 hover:text-blue-950"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400">{copy.emptyStateText}</p>
      )}
    </div>
  );
};
