import React, { useMemo } from 'react';
import { Bookmark, PenLine, Search, Trash2, X } from 'lucide-react';
import { Article, CATEGORIES, Category } from '../types';

interface WritingViewProps {
  articles: Article[];
  bookmarks: string[];
  getArticleViews: (article: Article) => number;
  selectedCategory: Category | 'Semua';
  selectedTag: string | null;
  searchQuery: string;
  savedOnly: boolean;
  sortBy: 'terbaru' | 'populer';
  onChangeCategory: (cat: Category | 'Semua') => void;
  onChangeTag: (tag: string | null) => void;
  onChangeSearch: (q: string) => void;
  onToggleSavedOnly: () => void;
  onChangeSort: (sort: 'terbaru' | 'populer') => void;
  onToggleBookmark: (id: string) => void;
  onSelectArticle: (id: string) => void;
  onEditArticle: (article: Article) => void;
  onDeleteArticle: (id: string) => void;
  onOpenEditor: () => void;
  onResetFilters: () => void;
}

export const WritingView: React.FC<WritingViewProps> = ({
  articles,
  bookmarks,
  getArticleViews,
  selectedCategory,
  selectedTag,
  searchQuery,
  savedOnly,
  sortBy,
  onChangeCategory,
  onChangeTag,
  onChangeSearch,
  onToggleSavedOnly,
  onChangeSort,
  onToggleBookmark,
  onSelectArticle,
  onEditArticle,
  onDeleteArticle,
  onOpenEditor,
  onResetFilters,
}) => {
  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    articles.forEach((a) => {
      a.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1));
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => tag);
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = articles.filter((article) => {
      if (savedOnly && !bookmarks.includes(article.id)) return false;
      if (selectedCategory !== 'Semua' && article.category !== selectedCategory) {
        return false;
      }
      if (selectedTag && !article.tags.includes(selectedTag)) return false;
      if (q) {
        const haystack = [
          article.title,
          article.summary,
          article.category,
          article.tags.join(' '),
          article.paragraphs.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'populer') {
      return [...list].sort((a, b) => getArticleViews(b) - getArticleViews(a));
    }
    return [...list].sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
  }, [
    articles,
    bookmarks,
    savedOnly,
    selectedCategory,
    selectedTag,
    searchQuery,
    sortBy,
    getArticleViews,
  ]);

  const hasActiveFilter =
    selectedCategory !== 'Semua' ||
    Boolean(selectedTag) ||
    Boolean(searchQuery.trim()) ||
    savedOnly;

  return (
    <div className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-8 animate-page-settle">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-[#E2DBD0] dark:border-[#342F2A]">
        <div className="max-w-2xl">
          <h1 className="font-serif text-[clamp(2.2rem,4vw,3.1rem)] font-medium leading-[1.12] text-[#1F1D1A] dark:text-[#EDE7DD]">
            {savedOnly ? 'Tulisan Tersimpan' : 'Arsip Tulisan'}
          </h1>
          <p className="mt-3 text-[15px] leading-[1.75] text-[#4B463F] dark:text-[#C7BEB2]">
            {savedOnly
              ? 'Daftar bacaan yang Anda tandai untuk dibaca kembali di waktu tenang.'
              : 'Kumpulan esai, refleksi kehidupan, gagasan pendidikan, psikologi, dan opini yang disusun menurut kategori dan tag.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenEditor}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium rounded-md border border-[#1F1D1A] dark:border-[#EDE7DD] text-[#1F1D1A] dark:text-[#EDE7DD] hover:bg-[#1F1D1A] hover:text-[#FAF7F2] dark:hover:bg-[#EDE7DD] dark:hover:text-[#171513] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <PenLine className="w-3.5 h-3.5" strokeWidth={1.7} />
          <span>Tulis Baru</span>
        </button>
      </div>

      {/* Controls: Search, Sort, Saved Toggle, Category Filters */}
      <div className="py-7 space-y-5 border-b border-[#E2DBD0] dark:border-[#342F2A]">
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#6E675D] dark:text-[#9D9387] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.6}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Cari judul, topik, atau kalimat…"
              aria-label="Cari tulisan"
              className="w-full pl-10 pr-9 py-2.5 text-[14px] rounded-md bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#6E675D]/80 dark:placeholder:text-[#9D9387]/80 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6E675D] hover:text-[#1F1D1A] dark:text-[#9D9387] dark:hover:text-[#EDE7DD] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onToggleSavedOnly}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-[13px] rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                savedOnly
                  ? 'bg-[#1F1D1A] text-[#FAF7F2] border-[#1F1D1A] dark:bg-[#EDE7DD] dark:text-[#171513] dark:border-[#EDE7DD]'
                  : 'border-[#E2DBD0] dark:border-[#342F2A] text-[#4B463F] dark:text-[#C7BEB2] hover:border-[#5C4936] dark:hover:border-[#C9B296]'
              }`}
            >
              <Bookmark
                className="w-3.5 h-3.5"
                strokeWidth={1.6}
                fill={savedOnly ? 'currentColor' : 'none'}
              />
              <span>Tersimpan</span>
            </button>

            <div className="flex items-center gap-1 p-1 rounded-md bg-[#EFEAE0] dark:bg-[#24201C] text-[13px]">
              <button
                type="button"
                onClick={() => onChangeSort('terbaru')}
                className={`px-3 py-1 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sortBy === 'terbaru'
                    ? 'bg-[#FAF7F2] dark:bg-[#171513] text-[#1F1D1A] dark:text-[#EDE7DD] font-medium'
                    : 'text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD]'
                }`}
              >
                Terbaru
              </button>
              <button
                type="button"
                onClick={() => onChangeSort('populer')}
                className={`px-3 py-1 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sortBy === 'populer'
                    ? 'bg-[#FAF7F2] dark:bg-[#171513] text-[#1F1D1A] dark:text-[#EDE7DD] font-medium'
                    : 'text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD]'
                }`}
              >
                Terpopuler
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div
          className="flex flex-wrap items-center gap-x-5 gap-y-2"
          role="tablist"
          aria-label="Filter kategori"
        >
          {(['Semua', ...CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                data-active={active}
                onClick={() => onChangeCategory(cat)}
                className={`editorial-link py-1 text-[14px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'font-medium text-[#1F1D1A] dark:text-[#EDE7DD]'
                    : 'text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Quiet Inline Tag Links */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-[#6E675D] dark:text-[#9D9387] pt-1">
            <span>Topik:</span>
            {allTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onChangeTag(active ? null : tag)}
                  className={`transition-colors cursor-pointer ${
                    active
                      ? 'text-[#5C4936] dark:text-[#C9B296] font-medium underline underline-offset-4'
                      : 'hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between py-5 text-[13px] text-[#6E675D] dark:text-[#9D9387]">
        <span className="tabular-nums">
          Menampilkan {filteredArticles.length} tulisan
          {selectedTag ? ` dengan topik “${selectedTag}”` : ''}
        </span>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onResetFilters}
            className="editorial-link text-[#5C4936] dark:text-[#C9B296] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
          >
            Atur ulang saringan
          </button>
        )}
      </div>

      {/* Article Listing */}
      {filteredArticles.length === 0 ? (
        <div className="py-20 text-center border-y border-[#E2DBD0] dark:border-[#342F2A]">
          <p className="font-serif italic text-[21px] text-[#1F1D1A] dark:text-[#EDE7DD]">
            {savedOnly
              ? 'Belum ada tulisan yang disimpan.'
              : 'Belum ditemukan tulisan yang sesuai.'}
          </p>
          <p className="mt-2 text-[14px] text-[#6E675D] dark:text-[#9D9387] max-w-md mx-auto">
            {savedOnly
              ? 'Tekan ikon penanda pada tulisan mana pun agar mudah dibuka kembali nanti.'
              : 'Coba ubah kata kunci pencarian atau pilih kategori lain.'}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 px-4 py-2 text-[13px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] dark:bg-[#EDE7DD] dark:text-[#171513] cursor-pointer"
            >
              Tampilkan Semua Tulisan
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[#E2DBD0] dark:divide-[#342F2A] border-t border-[#E2DBD0] dark:border-[#342F2A]">
          {filteredArticles.map((article) => {
            const isSaved = bookmarks.includes(article.id);
            return (
              <article key={article.id} className="py-8">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8">
                  <div className="md:col-span-3 text-[13px] text-[#6E675D] dark:text-[#9D9387] space-y-1">
                    <p>{article.dateLabel}</p>
                    <p className="text-[#5C4936] dark:text-[#C9B296]">
                      {article.category}
                    </p>
                    <p className="tabular-nums">
                      {article.readingTime} · {getArticleViews(article)} dibaca
                    </p>
                  </div>

                  <div className="md:col-span-9">
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="font-serif text-[24px] sm:text-[26px] font-medium leading-[1.25] text-[#1F1D1A] dark:text-[#EDE7DD]">
                        <button
                          type="button"
                          onClick={() => onSelectArticle(article.id)}
                          className="text-left hover:text-[#5C4936] dark:hover:text-[#C9B296] transition-colors cursor-pointer"
                        >
                          {article.title}
                        </button>
                      </h2>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(article.id)}
                        aria-label={isSaved ? 'Hapus simpanan' : 'Simpan tulisan'}
                        className="p-2 text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] shrink-0 cursor-pointer rounded-md"
                      >
                        <Bookmark
                          className="w-4 h-4"
                          strokeWidth={1.6}
                          fill={isSaved ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>

                    <p className="mt-2.5 text-[15px] leading-[1.75] text-[#4B463F] dark:text-[#C7BEB2] max-w-[65ch]">
                      {article.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                        {article.tags.map((tag, idx) => (
                          <React.Fragment key={tag}>
                            {idx > 0 && <span aria-hidden="true">·</span>}
                            <button
                              type="button"
                              onClick={() => onChangeTag(tag)}
                              className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
                            >
                              {tag}
                            </button>
                          </React.Fragment>
                        ))}
                        {article.isUserCreated && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="italic">Tulisan pribadi</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-[13px]">
                        {article.isUserCreated && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditArticle(article)}
                              className="text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
                            >
                              Sunting
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteArticle(article.id)}
                              aria-label="Hapus tulisan"
                              className="inline-flex items-center gap-1 text-[#6E675D] dark:text-[#9D9387] hover:text-[#8A3B2B] dark:hover:text-[#E29A8B] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                              <span>Hapus</span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectArticle(article.id)}
                          className="editorial-link font-medium text-[#5C4936] dark:text-[#C9B296] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
                        >
                          Baca selengkapnya
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
