import React from 'react';
import { ArrowRight, Bookmark } from 'lucide-react';
import { EDITORIAL_IMAGES } from '../data/seed';
import { Article, Category, Note, PageRoute, SiteSettings } from '../types';
import { EditorialImage } from './EditorialImage';

interface HomeViewProps {
  settings: SiteSettings;
  articles: Article[];
  popularArticles: Article[];
  notes: Note[];
  bookmarks: string[];
  getArticleViews: (article: Article) => number;
  onToggleBookmark: (id: string) => void;
  onSelectArticle: (id: string) => void;
  onNavigate: (route: PageRoute, options?: { category?: Category | 'Semua' }) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  settings,
  articles,
  popularArticles,
  notes,
  bookmarks,
  getArticleViews,
  onToggleBookmark,
  onSelectArticle,
  onNavigate,
}) => {
  const leadArticle = articles.find((a) => a.isLead) || articles[0];
  const secondaryFeatured = articles
    .filter((a) => a.featured && a.id !== leadArticle?.id)
    .slice(0, 2);
  const latestArticles = articles.slice(0, Math.max(1, settings.homeLatestCount || 5));
  const excerptNotes = notes.slice(0, 3);
  const showBottomSpread = settings.showPopularSection || settings.showNotesPreview;

  return (
    <div className="animate-page-settle">
      {/* Hero Section: balanced 2-column editorial opening */}
      <section className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-[13px] text-[#6E675D] dark:text-[#9D9387] tracking-wide mb-5">
              {settings.heroEyebrow}
            </p>
            <h1 className="font-serif text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#1F1D1A] dark:text-[#EDE7DD]">
              {settings.siteName}
            </h1>
            <p className="mt-4 font-serif italic text-[20px] sm:text-[23px] leading-[1.45] text-[#5C4936] dark:text-[#C9B296] max-w-[34ch]">
              {settings.tagline}
            </p>
            <div className="mt-6 space-y-4 text-[15px] leading-[1.8] text-[#4B463F] dark:text-[#C7BEB2] max-w-[52ch]">
              {settings.heroIntro
                .split(/\n{2,}|\r\n\r\n/)
                .map((p) => p.trim())
                .filter(Boolean)
                .map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onNavigate('writing')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] hover:bg-[#3A352F] dark:bg-[#EDE7DD] dark:text-[#171513] dark:hover:bg-[#DDD4C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Jelajahi Tulisan</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('notes')}
                className="editorial-link text-[14px] text-[#4B463F] dark:text-[#C7BEB2] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] py-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Buka Catatan Singkat
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <EditorialImage
              src={settings.heroImage || EDITORIAL_IMAGES.heroDesk}
              alt={settings.heroImageAlt || settings.siteName}
              fallbackTitle={settings.siteName}
              className="w-full aspect-[4/3] lg:aspect-auto lg:h-full rounded-sm border border-[#E2DBD0] dark:border-[#342F2A]"
              imgClassName="hover:scale-[1.02]"
            />
          </div>
        </div>
      </section>

      {/* Tulisan Pilihan — 3-tier editorial salience */}
      {leadArticle && (
        <section className="max-w-[1160px] mx-auto px-5 sm:px-8 py-16 sm:py-20 border-t border-[#E2DBD0] dark:border-[#342F2A]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-serif text-[28px] sm:text-[32px] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
                Tulisan Pilihan
              </h2>
              <p className="text-[14px] text-[#6E675D] dark:text-[#9D9387] mt-1">
                Beberapa esai dan refleksi yang direkomendasikan untuk dibaca perlahan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('writing')}
              className="editorial-link self-start sm:self-auto text-[13px] text-[#4B463F] dark:text-[#C7BEB2] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] whitespace-nowrap cursor-pointer"
            >
              Lihat seluruh arsip
            </button>
          </div>

          {/* Lead Story */}
          <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-12 border-b border-[#E2DBD0] dark:border-[#342F2A]">
            <div className="lg:col-span-7">
              <button
                type="button"
                onClick={() => onSelectArticle(leadArticle.id)}
                className="block w-full text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C4936] dark:focus-visible:ring-[#C9B296] rounded-sm"
              >
                <EditorialImage
                  src={leadArticle.coverImage}
                  alt={leadArticle.title}
                  fallbackTitle={leadArticle.title}
                  className="w-full aspect-[16/9] rounded-sm border border-[#E2DBD0] dark:border-[#342F2A]"
                  imgClassName="group-hover:scale-[1.02]"
                />
              </button>
            </div>

            <div className="lg:col-span-5 flex flex-col">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E675D] dark:text-[#9D9387] mb-3">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('writing', { category: leadArticle.category })
                  }
                  className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
                >
                  {leadArticle.category}
                </button>
                <span aria-hidden="true">·</span>
                <span>{leadArticle.dateLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{leadArticle.readingTime}</span>
              </div>

              <h3 className="font-serif text-[26px] sm:text-[30px] leading-[1.2] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
                <button
                  type="button"
                  onClick={() => onSelectArticle(leadArticle.id)}
                  className="text-left hover:text-[#5C4936] dark:hover:text-[#C9B296] transition-colors cursor-pointer"
                >
                  {leadArticle.title}
                </button>
              </h3>

              <p className="mt-4 text-[15px] leading-[1.75] text-[#4B463F] dark:text-[#C7BEB2]">
                {leadArticle.summary}
              </p>

              <div className="mt-6 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onSelectArticle(leadArticle.id)}
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#5C4936] dark:text-[#C9B296] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
                >
                  <span>Baca selengkapnya</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleBookmark(leadArticle.id)}
                  aria-label={
                    bookmarks.includes(leadArticle.id)
                      ? 'Hapus dari tulisan tersimpan'
                      : 'Simpan tulisan'
                  }
                  className="inline-flex items-center gap-1.5 text-[13px] text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
                >
                  <Bookmark
                    className="w-4 h-4"
                    strokeWidth={1.6}
                    fill={bookmarks.includes(leadArticle.id) ? 'currentColor' : 'none'}
                  />
                  <span>{bookmarks.includes(leadArticle.id) ? 'Tersimpan' : 'Simpan'}</span>
                </button>
              </div>
            </div>
          </article>

          {/* Secondary Featured Pair */}
          {secondaryFeatured.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12 pt-12">
              {secondaryFeatured.map((article) => {
                const isSaved = bookmarks.includes(article.id);
                return (
                  <article key={article.id} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => onSelectArticle(article.id)}
                      className="block w-full text-left group cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C4936] dark:focus-visible:ring-[#C9B296]"
                    >
                      <EditorialImage
                        src={article.coverImage}
                        alt={article.title}
                        fallbackTitle={article.title}
                        className="w-full aspect-[4/3] rounded-sm border border-[#E2DBD0] dark:border-[#342F2A]"
                        imgClassName="group-hover:scale-[1.02]"
                      />
                    </button>

                    <div className="mt-5 flex items-center gap-2 text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('writing', { category: article.category })
                        }
                        className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
                      >
                        {article.category}
                      </button>
                      <span aria-hidden="true">·</span>
                      <span>{article.dateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readingTime}</span>
                    </div>

                    <h3 className="mt-2 font-serif text-[22px] sm:text-[24px] leading-[1.25] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
                      <button
                        type="button"
                        onClick={() => onSelectArticle(article.id)}
                        className="text-left hover:text-[#5C4936] dark:hover:text-[#C9B296] transition-colors cursor-pointer"
                      >
                        {article.title}
                      </button>
                    </h3>

                    <p className="mt-2.5 text-[14px] leading-[1.75] text-[#4B463F] dark:text-[#C7BEB2] flex-1">
                      {article.summary}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-4 pt-2">
                      <button
                        type="button"
                        onClick={() => onSelectArticle(article.id)}
                        className="editorial-link text-[13px] text-[#5C4936] dark:text-[#C9B296] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
                      >
                        Baca tulisan
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(article.id)}
                        aria-label={isSaved ? 'Hapus simpanan' : 'Simpan tulisan'}
                        className="inline-flex items-center gap-1 text-[12px] text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
                      >
                        <Bookmark
                          className="w-3.5 h-3.5"
                          strokeWidth={1.6}
                          fill={isSaved ? 'currentColor' : 'none'}
                        />
                        <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Tulisan Terbaru */}
      <section className="max-w-[1160px] mx-auto px-5 sm:px-8 py-16 sm:py-20 border-t border-[#E2DBD0] dark:border-[#342F2A]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-4">
            <h2 className="font-serif text-[28px] sm:text-[32px] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
              Tulisan Terbaru
            </h2>
            <p className="mt-2 text-[14px] leading-[1.75] text-[#6E675D] dark:text-[#9D9387] max-w-[32ch]">
              Daftar catatan panjang, opini, dan refleksi yang baru dituangkan ke halaman jurnal.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('writing')}
              className="mt-5 editorial-link text-[14px] text-[#5C4936] dark:text-[#C9B296] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
            >
              Telusuri semua kategori
            </button>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E2DBD0] dark:divide-[#342F2A] border-t border-[#E2DBD0] dark:border-[#342F2A] lg:border-t-0">
            {latestArticles.map((article) => {
              const isSaved = bookmarks.includes(article.id);
              return (
                <article key={article.id} className="py-6 first:pt-0 sm:first:pt-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                        <span>{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.dateLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readingTime}</span>
                      </div>
                      <h3 className="mt-1.5 font-serif text-[21px] sm:text-[23px] font-medium leading-[1.3] text-[#1F1D1A] dark:text-[#EDE7DD]">
                        <button
                          type="button"
                          onClick={() => onSelectArticle(article.id)}
                          className="text-left hover:text-[#5C4936] dark:hover:text-[#C9B296] transition-colors cursor-pointer"
                        >
                          {article.title}
                        </button>
                      </h3>
                      <p className="mt-2 text-[14px] leading-[1.7] text-[#4B463F] dark:text-[#C7BEB2] max-w-[62ch]">
                        {article.summary}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(article.id)}
                      aria-label={isSaved ? 'Hapus simpanan' : 'Simpan tulisan'}
                      title={isSaved ? 'Tersimpan' : 'Simpan tulisan'}
                      className="mt-1 p-2 text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors shrink-0 cursor-pointer rounded-md"
                    >
                      <Bookmark
                        className="w-4 h-4"
                        strokeWidth={1.6}
                        fill={isSaved ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tulisan Populer & Potongan Catatan */}
      {showBottomSpread && (
        <section className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-16 sm:pt-20 border-t border-[#E2DBD0] dark:border-[#342F2A]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            {settings.showPopularSection && (
              <div
                className={
                  settings.showNotesPreview ? 'lg:col-span-6' : 'lg:col-span-12'
                }
              >
                <h2 className="font-serif text-[26px] font-medium text-[#1F1D1A] dark:text-[#EDE7DD] mb-2">
                  Tulisan Populer
                </h2>
                <p className="text-[14px] text-[#6E675D] dark:text-[#9D9387] mb-7">
                  Bacaan yang paling sering kembali dikunjungi.
                </p>
                <ol className="divide-y divide-[#E2DBD0] dark:divide-[#342F2A] border-y border-[#E2DBD0] dark:border-[#342F2A]">
                  {popularArticles.map((article, idx) => (
                    <li key={article.id} className="py-5 flex items-baseline gap-5">
                      <span className="font-serif text-[22px] text-[#9D9387] dark:text-[#7E7469] tabular-nums shrink-0 w-7">
                        0{idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-[19px] leading-[1.35] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
                          <button
                            type="button"
                            onClick={() => onSelectArticle(article.id)}
                            className="text-left hover:text-[#5C4936] dark:hover:text-[#C9B296] transition-colors cursor-pointer"
                          >
                            {article.title}
                          </button>
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                          <span>{article.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {getArticleViews(article)} kali dibaca
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {settings.showNotesPreview && (
              <div
                className={
                  settings.showPopularSection ? 'lg:col-span-6' : 'lg:col-span-12'
                }
              >
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <h2 className="font-serif text-[26px] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
                    Potongan Catatan
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('notes')}
                    className="editorial-link text-[13px] text-[#5C4936] dark:text-[#C9B296] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] whitespace-nowrap cursor-pointer"
                  >
                    Semua catatan
                  </button>
                </div>
                <p className="text-[14px] text-[#6E675D] dark:text-[#9D9387] mb-7">
                  Pemikiran singkat dan kutipan yang disimpan seperti lembar harian.
                </p>
                <div className="space-y-4">
                  {excerptNotes.map((note) => (
                    <div
                      key={note.id}
                      className="bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] rounded-sm px-6 py-5 paper-grain"
                    >
                      <div className="flex items-center justify-between gap-3 text-[12px] text-[#6E675D] dark:text-[#9D9387] mb-3">
                        <span>
                          Catatan No. {note.numberLabel} · {note.kind}
                        </span>
                        <span className="font-serif italic">{note.dateLabel}</span>
                      </div>
                      <p className="font-serif italic text-[17px] leading-[1.65] text-[#1F1D1A] dark:text-[#EDE7DD]">
                        “{note.content}”
                      </p>
                      {note.source && (
                        <p className="mt-2.5 text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                          — {note.source}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
