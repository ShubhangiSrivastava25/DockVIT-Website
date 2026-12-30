import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { siteContent } from '@/config/content';
import { getIcon } from '@/config/icons';
import { usePortal } from '@/hooks';
import { getInitials } from '@/utils/formatters';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { employee, signOut } = usePortal();
  const navigate = useNavigate();

  const { appShell } = siteContent;

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await signOut();
    navigate('/login');
  };

  const sidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      <div className="flex h-15 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link to="/dashboard" onClick={onNavigate} className="focus:outline-none">
          <BrandMark variant="light" showSubtitle />
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label={appShell.closeNavAria}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Employee portal">
        <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
          {appShell.workspaceLabel}
        </p>
        {appShell.sidebarItems.map((item) => {
          const Icon = getIcon(item.icon);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/8 hover:text-white"
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>{appShell.logoutLabel}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <aside className="hidden w-64 shrink-0 lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
        {sidebarContent()}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/55"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[82vw] shadow-xl">
            {sidebarContent(() => setMobileMenuOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-15 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-md border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label={appShell.openNavAria}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <BrandMark variant="dark" size="sm" />
            </div>
            <div className="hidden items-center gap-2 text-xs text-slate-500 lg:flex">
              <span className="font-medium text-slate-700">{appShell.breadcrumbOrg}</span>
              <span aria-hidden="true">/</span>
              <span>{appShell.breadcrumbApp}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/profile"
              aria-label={appShell.profileAriaLabel}
              title={appShell.profileTooltip}
              className="flex items-center gap-2.5 rounded-md py-1 pl-1 pr-2 transition-colors hover:bg-slate-50"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-slate-100 text-xs font-semibold text-navy-900">
                {getInitials(employee.fullName)}
              </span>
              <span className="hidden text-left leading-tight sm:block">
                <span className="block text-sm font-medium text-slate-900">
                  {employee.fullName}
                </span>
                <span className="block font-mono text-[11px] text-slate-500">
                  {employee.employeeId}
                </span>
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>{appShell.footerLeft}</p>
            <p>{appShell.footerRight}</p>
          </div>
        </footer>
      </div>
    </div>
  );
};
