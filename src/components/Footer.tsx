import React from 'react';
import { PageRoute, SiteSettings } from '../types';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (route: PageRoute, options?: { savedOnly?: boolean }) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  bookmarkCount: number;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onNavigate,
  theme,
  onToggleTheme,
  bookmarkCount,
}) => {
  return (
    <footer className="mt-24 border-t border-[#E2DBD0] dark:border-[#342F2A] bg-[#F3EEE6]/60 dark:bg-[#1B1815]">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E2DBD0] dark:border-[#342F2A]">
          <div className="md:col-span-6 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-serif text-[26px] font-medium tracking-[-0.015em] text-[#1F1D1A] dark:text-[#EDE7DD] cursor-pointer"
            >
              {settings.siteName}
            </button>
            <p className="font-serif italic text-[15px] text-[#4B463F] dark:text-[#C7BEB2] max-w-md leading-relaxed">
              {settings.tagline}
            </p>
            <p className="text-[13px] text-[#6E675D] dark:text-[#9D9387] max-w-md leading-relaxed pt-1">
              {settings.footerDescription}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] tracking-wide">
              Jelajahi
            </p>
            <ul className="space-y-2 text-[14px] text-[#4B463F] dark:text-[#C7BEB2]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
                >
                  Beranda
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('writing')}
                  className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
                >
                  Tulisan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('notes')}
                  className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
                >
                  Catatan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
                >
                  Tentang
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
                >
                  Kontak
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] tracking-wide">
              Ruang Baca &amp; Kelola
            </p>
            <ul className="space-y-2 text-[14px] text-[#4B463F] dark:text-[#C7BEB2]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('writing', { savedOnly: true })}
                  className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
                >
                  Tulisan Tersimpan{bookmarkCount > 0 ? ` (${bookmarkCount})` : ''}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
                >
                  {theme === 'light' ? 'Ganti ke Mode Gelap' : 'Ganti ke Mode Terang'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
                >
                  Halaman Administrator
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#6E675D] dark:text-[#9D9387]">
          <p>
            © {new Date().getFullYear()} {settings.siteName}. Ditulis dan dirawat dengan tenang.
          </p>
          <p className="font-serif italic">{settings.footerClosing}</p>
        </div>
      </div>
    </footer>
  );
};
