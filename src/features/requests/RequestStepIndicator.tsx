import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { requestsContent } from '@/config/content';

interface RequestStepIndicatorProps {
  currentStep: 1 | 2;
}

export const RequestStepIndicator: React.FC<RequestStepIndicatorProps> = ({ currentStep }) => (
  <ol className="mb-6 grid grid-cols-2 gap-3 text-xs font-medium sm:max-w-md">
    {requestsContent.newRequest.steps.map((step) => {
      const isCompleted = step.number < currentStep;
      const isActive = step.number === currentStep;

      if (isCompleted) {
        return (
          <li
            key={step.number}
            className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{step.label}</span>
          </li>
        );
      }

      if (isActive) {
        return (
          <li
            key={step.number}
            className="flex items-center gap-2 rounded-md border border-blue-700 bg-blue-50 px-3 py-2 text-blue-900"
          >
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-700 text-[10px] font-semibold text-white">
              {step.number}
            </span>
            <span>{step.label}</span>
          </li>
        );
      }

      return (
        <li
          key={step.number}
          className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-500"
        >
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-slate-300 text-[10px] font-semibold text-slate-500">
            {step.number}
          </span>
          <span>{step.label}</span>
        </li>
      );
    })}
  </ol>
);
