import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { landingContent } from '@/config/content';
import { getIcon } from '@/config/icons';
import { usePortal } from '@/hooks';

export const LandingPage: React.FC = () => {
  const { session } = usePortal();
  const primaryCtaTarget = session.isAuthenticated ? '/requests/new' : '/login';
  const { hero, howItWorks, resources, notice } = landingContent;

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="inline-flex items-center gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-700" aria-hidden="true" />
                {hero.badge}
              </p>

              <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-navy-900 sm:text-4xl lg:text-[42px]">
                {hero.heading}
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {hero.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to={primaryCtaTarget}
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-blue-700 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-800"
                >
                  <span>{hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex h-11 items-center rounded-md border border-slate-300 bg-white px-5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
                >
                  {hero.secondaryCta}
                </a>
              </div>
            </div>

            <aside className="rounded-md border border-slate-200 bg-slate-50 p-6 lg:col-span-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {hero.scopeHeading}
              </h2>
              <dl className="mt-4 space-y-4 divide-y divide-slate-200 text-sm">
                {hero.scopeItems.map((item, idx) => (
                  <div key={item.term} className={idx === 0 ? 'pt-0' : 'pt-4'}>
                    <dt className="font-medium text-slate-900">{item.term}</dt>
                    <dd className="mt-0.5 text-slate-600">{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-16 border-b border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              {howItWorks.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-navy-900">
              {howItWorks.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              {howItWorks.description}
            </p>
          </div>

          <div className="mt-10 grid gap-px overflow-hidden rounded-md border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
            {howItWorks.steps.map((step) => {
              const Icon = getIcon(step.icon);
              return (
                <div key={step.number} className="flex flex-col bg-white p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-slate-500">
                      {howItWorks.stagePrefix} {step.number}
                    </span>
                    <Icon className="h-4.5 w-4.5 text-navy-800" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="resources" className="scroll-mt-16 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              {resources.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-navy-900">
              {resources.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              {resources.description}
            </p>
          </div>

          <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
            {resources.items.map((item) => {
              const Icon = getIcon(item.icon);
              return (
                <div
                  key={item.name}
                  className="grid gap-4 py-6 md:grid-cols-12 md:items-start md:gap-8"
                >
                  <div className="flex items-start gap-3.5 md:col-span-4">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900">
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{item.name}</h3>
                      <p className="text-xs text-slate-500">{item.role}</p>
                    </div>
                  </div>
                  <div className="md:col-span-5">
                    <p className="text-sm leading-relaxed text-slate-700">{item.description}</p>
                  </div>
                  <div className="md:col-span-3">
                    <p className="text-xs leading-relaxed text-slate-500">{item.policy}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 rounded-md border border-slate-200 border-l-4 border-l-navy-900 bg-white p-6 sm:flex-row sm:items-start sm:justify-between sm:p-8">
            <div className="flex items-start gap-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-slate-900">{notice.heading}</h2>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
                  {notice.body}
                </p>
              </div>
            </div>
            <Link
              to={primaryCtaTarget}
              className="inline-flex h-9.5 shrink-0 items-center justify-center rounded-md bg-navy-900 px-4 text-sm font-medium text-white transition-colors hover:bg-navy-800"
            >
              {notice.ctaLabel}
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
