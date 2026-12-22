'use client';

import { useEffect, type ReactNode } from 'react';
import { NewsTicker } from './newsticker';
import { useAppStore } from '@/stores/useappstore';
import { useMatches, useMediaQuery, BREAKPOINTS } from '@/hooks';
import { Header } from './header';
import { MatchesLoader } from './matchesloader';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';

const Sidebar = dynamic(() => import('./sidebar').then(m => ({ default: m.Sidebar })), { ssr: false });
const Ticker = dynamic(() => import('./ticker').then(m => ({ default: m.Ticker })), { ssr: false });
const SportTabs = dynamic(() => import('./sporttabs').then(m => ({ default: m.SportTabs })), { ssr: false });
const FilterBar = dynamic(() => import('./filterbar').then(m => ({ default: m.FilterBar })), { ssr: false });
const DateSelector = dynamic(() => import('./dateselector').then(m => ({ default: m.DateSelector })), { ssr: false });

interface Props {
  children: ReactNode;
  showFilters?: boolean;
}

export function AppLayout({ children, showFilters = true }: Props) {
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const setSidebarOpen = useAppStore((s) => s.setSidebarOpen);
  const isDesktop = useMediaQuery(BREAKPOINTS.lg);
  const { allMatches } = useMatches();
  const pathname = usePathname();
  // Sport tabs, filters and dates only make sense on the match list (the locale home page).
  const isHome = /^\/(fr|en|ar|es)\/?$/.test(pathname || '');

  // Phones start with the menu closed (a saved "open" state from desktop must not cover the page).
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.matchMedia(BREAKPOINTS.lg).matches) setSidebarOpen(false);
  }, [setSidebarOpen]);

  return (
    <div className="min-h-screen transition-colors" style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
      <MatchesLoader />
      <Header />
      <Sidebar onOpenCountryModal={() => {}} />
      <div className={`transition-[margin] duration-200 ${isDesktop && sidebarOpen ? 'ml-[280px]' : 'ml-0'}`}>
        <div className="pt-[56px]">
          <NewsTicker />
          <div className="hidden md:block"><Ticker matches={allMatches} /></div>
          {isHome && <SportTabs matches={allMatches} />}
          <div className="mx-auto w-full max-w-3xl md:border-x md:min-h-[calc(100vh-200px)]" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}>
            {showFilters && isHome && (
              <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b" style={{ borderColor: 'var(--border)' }}>
                <FilterBar />
                <DateSelector />
              </div>
            )}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
