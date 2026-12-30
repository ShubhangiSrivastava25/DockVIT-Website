import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { requestsContent } from '@/config/content';
import { formatDate, formatTemplate } from '@/utils/formatters';
import type { ResourceRequest } from '@/types';

interface RequestConfirmationViewProps {
  request: ResourceRequest;
  onGoToDashboard: () => void;
}

const copy = requestsContent.newRequest.confirmation;

export const RequestConfirmationView: React.FC<RequestConfirmationViewProps> = ({
  request,
  onGoToDashboard,
}) => (
  <div className="mx-auto max-w-2xl">
    <div className="rounded-md border border-slate-200 bg-white p-7 sm:p-9">
      <div className="flex h-11 w-11 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700">
        <CheckCircle2 className="h-5.5 w-5.5" aria-hidden="true" />
      </div>

      <h1 className="mt-5 text-xl font-semibold tracking-tight text-navy-900 sm:text-2xl">
        {copy.title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        {copy.descriptionPrefix}{' '}
        <strong className="font-medium text-slate-900">{copy.pendingStatusText}</strong>{' '}
        {copy.descriptionSuffix}
      </p>

      <dl className="mt-6 grid gap-4 rounded-md border border-slate-200 bg-slate-50 p-5 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-slate-500">{copy.requestIdLabel}</dt>
          <dd className="mt-1 font-mono text-base font-semibold text-navy-900">
            {request.displayId}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">{copy.windowLabel}</dt>
          <dd className="mt-1 font-medium text-slate-900">
            {formatDate(request.startDate)} – {formatDate(request.endDate)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">{copy.computeLabel}</dt>
          <dd className="mt-1 text-slate-800">
            {formatTemplate(copy.computeSummaryTemplate, {
              ram: request.requestedResources.ramGb,
              storage: request.requestedResources.storageGb,
              gpu: request.requestedResources.gpuPerformance,
            })}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-slate-500">{copy.nextStepLabel}</dt>
          <dd className="mt-1 text-slate-800">{copy.nextStepValue}</dd>
        </div>
      </dl>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Link
          to={`/requests/${request.id}`}
          className="inline-flex h-9.5 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"
        >
          <span>{copy.viewDetailsLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          to="/requests"
          className="inline-flex h-9.5 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          {copy.goToRequestsLabel}
        </Link>
        <button
          type="button"
          onClick={onGoToDashboard}
          className="text-sm font-medium text-slate-600 hover:text-slate-900 sm:ml-auto"
        >
          {copy.backToDashboardLabel}
        </button>
      </div>
    </div>
  </div>
);
