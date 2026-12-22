'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText, Moon, Settings, Sun, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { useApp } from '@/features/app/AppProvider';
import { cn } from '@/lib/cn';

const NAV = [
  { href: '/documents', label: 'Documents', icon: FileText },
  { href: '/clients', label: 'Clients', icon: Users },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({
  children,
  actions,
  mainClassName,
  fullHeight = false,
}: {
  children: ReactNode;
  actions?: ReactNode;
  mainClassName?: string;
  fullHeight?: boolean;
}) {
  const pathname = usePathname();
  const { settings, setTheme } = useApp();
  const dark = settings.theme === 'dark';

  return (
    <div className={cn('flex flex-col bg-desk text-ink', fullHeight ? 'h-dvh overflow-hidden' : 'min-h-dvh')}>
      <header className="no-print sticky top-0 z-40 border-b border-hairline bg-panel backdrop-blur-[2px]">
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-2 px-3 sm:gap-4 sm:px-6">
          <Link
            href="/"
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-control pr-1 text-ink"
            aria-label="InvoiceFlow home"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-ultramarine text-[11px] font-bold leading-none text-white">
              IF
            </span>
            <span className="hidden text-[15px] font-bold tracking-[-0.01em] min-[380px]:inline">InvoiceFlow</span>
          </Link>
          <nav className="flex min-w-0 flex-1 items-center gap-0.5 sm:gap-1" aria-label="Main">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 text-[11px] font-medium transition-colors duration-fast sm:px-3 sm:text-sm',
                    active
                      ? 'bg-panel-muted text-ink'
                      : 'text-ink-muted hover:bg-panel-muted hover:text-ink',
                  )}
                >
                  <item.icon size={15} strokeWidth={1.5} className="hidden sm:block" aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              className="icon-btn hidden sm:inline-flex"
              onClick={() => setTheme(dark ? 'light' : 'dark')}
              aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={dark ? 'Light theme' : 'Dark theme'}
            >
              {dark ? <Sun size={17} strokeWidth={1.5} aria-hidden /> : <Moon size={17} strokeWidth={1.5} aria-hidden />}
            </button>
            {actions}
          </div>
        </div>
      </header>
      <main id="main" className={cn('flex min-h-0 flex-1 flex-col', mainClassName)}>
        {children}
      </main>
    </div>
  );
}
