import React, { useState } from 'react';
import { Bookmark, Menu, Moon, PenLine, SlidersHorizontal, Sun, X } from 'lucide-react';
import { PageRoute } from '../types';

interface HeaderProps {
  siteName: string;
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute, options?: { savedOnly?: boolean }) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  bookmarkCount: number;
  unreadMessageCount: number;
  onOpenEditor: () => void;
}

const NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Beranda' },
  { route: 'writing', label: 'Tulisan' },
  { route: 'notes', label: 'Catatan' },
  { route: 'about', label: 'Tentang' },
  { route: 'contact', label: 'Kontak' },
];

export const Header: React.FC<HeaderProps> = ({
  siteName,
  currentRoute,
  onNavigate,
  theme,
  onToggleTheme,
  bookmarkCount,
  unreadMessageCount,
  onOpenEditor,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: PageRoute, options?: { savedOnly?: boolean }) => {
    onNavigate(route, options);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/92 dark:bg-[#171513]/92 backdrop-blur-md border-b border-[#E2DBD0] dark:border-[#342F2A] transition-colors">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single wordmark element */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-serif text-[22px] font-medium tracking-[-0.015em] text-[#1F1D1A] dark:text-[#EDE7DD] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C4936] dark:focus-visible:ring-[#C9B296] rounded-sm"
        >
          {siteName}
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-[14px] text-[#4B463F] dark:text-[#C7BEB2]"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                data-active={active}
                onClick={() => handleNav(item.route)}
                className={`editorial-link whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C4936] dark:focus-visible:ring-[#C9B296] rounded-sm ${
                  active
                    ? 'text-[#1F1D1A] dark:text-[#EDE7DD] font-medium'
                    : 'hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action & quiet reading/admin utilities */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('writing', { savedOnly: true })}
            aria-label="Lihat tulisan tersimpan"
            title="Tulisan tersimpan"
            className="inline-flex items-center gap-1.5 h-10 px-2 text-[#4B463F] dark:text-[#C7BEB2] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C4936] dark:focus-visible:ring-[#C9B296] rounded-md"
          >
            <Bookmark className="w-[18px] h-[18px]" strokeWidth={1.6} />
            {bookmarkCount > 0 && (
              <span className="text-[12px] font-medium tabular-nums">
                {bookmarkCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
            title={theme === 'light' ? 'Mode gelap' : 'Mode terang'}
            className="inline-flex items-center justify-center w-10 h-10 text-[#4B463F] dark:text-[#C7BEB2] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C4936] dark:focus-visible:ring-[#C9B296] rounded-md"
          >
            {theme === 'light' ? (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.6} />
            ) : (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.6} />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav('admin')}
            aria-label="Buka halaman administrator"
            title="Administrator"
            className={`inline-flex items-center gap-1.5 h-10 px-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C4936] dark:focus-visible:ring-[#C9B296] rounded-md ${
              currentRoute === 'admin'
                ? 'text-[#1F1D1A] dark:text-[#EDE7DD] font-medium'
                : 'text-[#4B463F] dark:text-[#C7BEB2] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD]'
            }`}
          >
            <SlidersHorizontal className="w-[17px] h-[17px]" strokeWidth={1.6} />
            {unreadMessageCount > 0 && (
              <span className="text-[12px] font-medium tabular-nums">
                {unreadMessageCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenEditor}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] hover:bg-[#3A352F] dark:bg-[#EDE7DD] dark:text-[#171513] dark:hover:bg-[#DDD4C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#5C4936] dark:focus-visible:ring-[#C9B296]"
          >
            <PenLine className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Tulis</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#1F1D1A] dark:text-[#EDE7DD] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C4936] dark:focus-visible:ring-[#C9B296] rounded-md"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.6} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2DBD0] dark:border-[#342F2A] bg-[#FAF7F2] dark:bg-[#171513] px-5 py-5 animate-page-settle">
          <nav className="flex flex-col space-y-1" aria-label="Navigasi seluler">
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`text-left py-2.5 text-[15px] border-b border-[#E2DBD0]/60 dark:border-[#342F2A]/60 transition-colors cursor-pointer ${
                    active
                      ? 'font-medium text-[#1F1D1A] dark:text-[#EDE7DD]'
                      : 'text-[#4B463F] dark:text-[#C7BEB2]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`text-left py-2.5 text-[15px] border-b border-[#E2DBD0]/60 dark:border-[#342F2A]/60 transition-colors cursor-pointer ${
                currentRoute === 'admin'
                  ? 'font-medium text-[#1F1D1A] dark:text-[#EDE7DD]'
                  : 'text-[#4B463F] dark:text-[#C7BEB2]'
              }`}
            >
              Administrator{unreadMessageCount > 0 ? ` (${unreadMessageCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenEditor();
              }}
              className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-3 text-[14px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] dark:bg-[#EDE7DD] dark:text-[#171513] cursor-pointer"
            >
              <PenLine className="w-4 h-4" strokeWidth={1.7} />
              <span>Tulis Gagasan Baru</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
