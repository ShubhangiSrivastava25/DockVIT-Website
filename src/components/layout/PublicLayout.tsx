import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { siteContent } from '@/config/content';
import { usePortal } from '@/hooks';
import { formatTemplate } from '@/utils/formatters';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { session } = usePortal();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const { publicNav, publicFooter } = siteContent;
  const currentYear = new Date().getFullYear();

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="focus:outline-none">
            <BrandMark variant="dark" />
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {publicNav.links.map((item) => {
              const target = isHome ? item.hash : item.path;
              return target.startsWith('#') ? (
                <a
                  key={item.label}
                  href={target}
                  className="text-sm font-medium text-slate-600 transition-colors hover:text-navy-900"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={target}
                  className="text-sm font-medium text-slate-600 transition-colors hover:text-navy-900"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {session.isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex h-9 items-center rounded-md bg-navy-900 px-4 text-sm font-medium text-white transition-colors hover:bg-navy-800"
              >
                {publicNav.openPortalLabel}
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
              >
                {publicNav.signInLabel}
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-md border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 md:hidden"
            aria-label={menuOpen ? publicNav.closeMenuAria : publicNav.openMenuAria}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col space-y-1">
              {publicNav.links.map((item) => {
                const target = isHome ? item.hash : item.path;
                return target.startsWith('#') ? (
                  <a
                    key={item.label}
                    href={target}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    to={target}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="pt-2">
                <Link
                  to={session.isAuthenticated ? '/dashboard' : '/login'}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-9.5 w-full items-center justify-center rounded-md bg-navy-900 px-4 text-sm font-medium text-white hover:bg-navy-800"
                >
                  {session.isAuthenticated ? publicNav.openPortalLabel : publicNav.signInLabel}
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <BrandMark variant="dark" />
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-600">
                {publicFooter.description}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                {publicFooter.platformHeading}
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {publicFooter.platformLinks.map((link) => (
                  <li key={link.label}>
                    {link.to ? (
                      <Link to={link.to} className="hover:text-navy-900">
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={isHome ? link.hash : link.path}
                        className="hover:text-navy-900"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                {publicFooter.supportHeading}
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>{publicFooter.supportDesk}</li>
                <li className="font-mono text-xs text-slate-500">{publicFooter.supportEmail}</li>
                <li className="text-xs text-slate-500">{publicFooter.supportHours}</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>{formatTemplate(publicFooter.copyrightTemplate, { year: currentYear })}</p>
            <p>{publicFooter.tagline}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
