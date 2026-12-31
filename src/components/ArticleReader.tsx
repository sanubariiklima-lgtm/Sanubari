import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  PenLine,
  Trash2,
} from 'lucide-react';
import { Article, Category } from '../types';
import { parseInlineImageBlock } from '../utils/image';
import { EditorialImage } from './EditorialImage';

interface ArticleReaderProps {
  article: Article;
  allArticles: Article[];
  views: number;
  isBookmarked: boolean;
  fontScale: number;
  onAdjustFontScale: (delta: number) => void;
  onToggleBookmark: (id: string) => void;
  onBack: () => void;
  onSelectArticle: (id: string) => void;
  onSelectCategory: (cat: Category) => void;
  onSelectTag: (tag: string) => void;
  onEditArticle: (article: Article) => void;
  onDeleteArticle: (id: string) => void;
}

export const ArticleReader: React.FC<ArticleReaderProps> = ({
  article,
  allArticles,
  views,
  isBookmarked,
  fontScale,
  onAdjustFontScale,
  onToggleBookmark,
  onBack,
  onSelectArticle,
  onSelectCategory,
  onSelectTag,
  onEditArticle,
  onDeleteArticle,
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(100);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [article.id]);

  const currentIdx = allArticles.findIndex((a) => a.id === article.id);
  const prevArticle = currentIdx > 0 ? allArticles[currentIdx - 1] : null;
  const nextArticle =
    currentIdx >= 0 && currentIdx < allArticles.length - 1
      ? allArticles[currentIdx + 1]
      : null;

  const insertQuoteAfter =
    article.paragraphs.length >= 3 ? Math.floor(article.paragraphs.length / 2) - 1 : -1;

  return (
    <div className="animate-page-settle">
      {/* Subtle reading progress hairline */}
      <div
        aria-hidden="true"
        className="fixed top-16 left-0 right-0 h-[2px] z-30 bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-[#5C4936] dark:bg-[#C9B296] transition-[width] duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Reader Utility Strip */}
      <div className="max-w-[920px] mx-auto px-5 sm:px-8 pt-8 pb-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[14px] text-[#4B463F] dark:text-[#C7BEB2] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
          <span>Kembali ke arsip</span>
        </button>

        <div className="flex items-center gap-3 text-[13px] text-[#4B463F] dark:text-[#C7BEB2]">
          <div
            className="inline-flex items-center border border-[#E2DBD0] dark:border-[#342F2A] rounded-md overflow-hidden"
            aria-label="Atur ukuran huruf baca"
          >
            <button
              type="button"
              onClick={() => onAdjustFontScale(-0.08)}
              disabled={fontScale <= 0.9}
              className="px-2.5 py-1.5 hover:bg-[#EFEAE0] dark:hover:bg-[#24201C] disabled:opacity-40 cursor-pointer"
              title="Perkecil huruf"
            >
              A-
            </button>
            <span className="w-px h-4 bg-[#E2DBD0] dark:bg-[#342F2A]" />
            <button
              type="button"
              onClick={() => onAdjustFontScale(0.08)}
              disabled={fontScale >= 1.24}
              className="px-2.5 py-1.5 hover:bg-[#EFEAE0] dark:hover:bg-[#24201C] disabled:opacity-40 cursor-pointer"
              title="Perbesar huruf"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleBookmark(article.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DBD0] dark:border-[#342F2A] hover:border-[#5C4936] dark:hover:border-[#C9B296] transition-colors cursor-pointer"
          >
            <Bookmark
              className="w-3.5 h-3.5"
              strokeWidth={1.6}
              fill={isBookmarked ? 'currentColor' : 'none'}
            />
            <span>{isBookmarked ? 'Tersimpan' : 'Simpan'}</span>
          </button>

          {article.isUserCreated && (
            <>
              <button
                type="button"
                onClick={() => onEditArticle(article)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
                title="Sunting tulisan"
              >
                <PenLine className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span className="hidden sm:inline">Sunting</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteArticle(article.id);
                  onBack();
                }}
                className="inline-flex items-center gap-1 px-2 py-1.5 hover:text-[#8A3B2B] dark:hover:text-[#E29A8B] cursor-pointer"
                title="Hapus tulisan"
                aria-label="Hapus tulisan"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Article Header */}
      <article className="max-w-[920px] mx-auto px-5 sm:px-8 pb-12">
        <header className="max-w-[68ch] mx-auto text-center pt-6 pb-10">
          <div className="flex flex-wrap items-center justify-center gap-2 text-[13px] text-[#6E675D] dark:text-[#9D9387] mb-5">
            <button
              type="button"
              onClick={() => onSelectCategory(article.category)}
              className="text-[#5C4936] dark:text-[#C9B296] hover:underline underline-offset-4 cursor-pointer"
            >
              {article.category}
            </button>
            <span aria-hidden="true">·</span>
            <span>{article.dateLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readingTime}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{views} kali dibaca</span>
          </div>

          <h1 className="font-serif text-[clamp(2rem,4.5vw,3.1rem)] font-medium leading-[1.15] tracking-[-0.015em] text-[#1F1D1A] dark:text-[#EDE7DD]">
            {article.title}
          </h1>

          <p className="mt-5 font-serif italic text-[18px] sm:text-[20px] leading-[1.6] text-[#4B463F] dark:text-[#C7BEB2]">
            {article.summary}
          </p>
        </header>

        {article.coverImage && (
          <figure className="mb-12">
            <EditorialImage
              src={article.coverImage}
              alt={article.title}
              fallbackTitle={article.title}
              className="w-full aspect-[16/9] rounded-sm border border-[#E2DBD0] dark:border-[#342F2A]"
            />
            {article.coverCaption && (
              <figcaption className="mt-3 text-center font-serif italic text-[13px] text-[#6E675D] dark:text-[#9D9387]">
                {article.coverCaption}
              </figcaption>
            )}
          </figure>
        )}

        {/* Prose body with comfortable reading measure */}
        <div
          className="reading-prose max-w-[65ch] mx-auto text-[#2A2622] dark:text-[#E2DBD0] space-y-6"
          style={{
            fontSize: `${fontScale * 17}px`,
            lineHeight: 1.85,
          }}
        >
          {article.paragraphs.map((para, idx) => {
            const imageBlock = parseInlineImageBlock(para);
            const firstTextIdx = article.paragraphs.findIndex(
              (p) => !parseInlineImageBlock(p)
            );

            return (
              <React.Fragment key={idx}>
                {imageBlock ? (
                  <figure className="my-8">
                    <EditorialImage
                      src={imageBlock.src}
                      alt={imageBlock.alt || article.title}
                      fallbackTitle={imageBlock.alt || article.title}
                      className="w-full rounded-sm border border-[#E2DBD0] dark:border-[#342F2A]"
                      imgClassName="max-h-[540px] object-cover"
                    />
                    {imageBlock.alt && (
                      <figcaption className="mt-2.5 text-center font-serif italic text-[13px] text-[#6E675D] dark:text-[#9D9387]">
                        {imageBlock.alt}
                      </figcaption>
                    )}
                  </figure>
                ) : (
                  <p
                    className={
                      idx === firstTextIdx
                        ? 'first-letter:font-serif first-letter:text-[3.4em] first-letter:leading-[0.82] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-medium first-letter:text-[#5C4936] dark:first-letter:text-[#C9B296]'
                        : ''
                    }
                  >
                    {para}
                  </p>
                )}

                {article.pullQuote && idx === insertQuoteAfter && (
                  <blockquote className="my-10 py-7 border-y border-[#E2DBD0] dark:border-[#342F2A] text-center">
                    <p className="font-serif italic text-[22px] sm:text-[25px] leading-[1.5] text-[#1F1D1A] dark:text-[#EDE7DD]">
                      “{article.pullQuote}”
                    </p>
                  </blockquote>
                )}
              </React.Fragment>
            );
          })}

          {article.pullQuote && insertQuoteAfter === -1 && (
            <blockquote className="my-10 py-7 border-y border-[#E2DBD0] dark:border-[#342F2A] text-center">
              <p className="font-serif italic text-[22px] sm:text-[25px] leading-[1.5] text-[#1F1D1A] dark:text-[#EDE7DD]">
                “{article.pullQuote}”
              </p>
            </blockquote>
          )}
        </div>

        {/* Tags Footer */}
        {article.tags.length > 0 && (
          <div className="max-w-[65ch] mx-auto mt-14 pt-6 border-t border-[#E2DBD0] dark:border-[#342F2A] flex flex-wrap items-center gap-2 text-[13px] text-[#6E675D] dark:text-[#9D9387]">
            <span>Topik terkait:</span>
            {article.tags.map((tag, idx) => (
              <React.Fragment key={tag}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <button
                  type="button"
                  onClick={() => onSelectTag(tag)}
                  className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] underline underline-offset-4 decoration-[#E2DBD0] dark:decoration-[#4B443B] cursor-pointer"
                >
                  {tag}
                </button>
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Previous / Next Navigation */}
        <nav
          aria-label="Navigasi antar tulisan"
          className="max-w-[65ch] mx-auto mt-12 pt-8 border-t border-[#E2DBD0] dark:border-[#342F2A] grid grid-cols-1 sm:grid-cols-2 gap-8"
        >
          <div>
            {prevArticle && (
              <button
                type="button"
                onClick={() => onSelectArticle(prevArticle.id)}
                className="text-left group cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5 text-[12px] text-[#6E675D] dark:text-[#9D9387] mb-1.5">
                  <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Tulisan lebih baru</span>
                </span>
                <p className="font-serif text-[18px] leading-[1.35] text-[#1F1D1A] dark:text-[#EDE7DD] group-hover:text-[#5C4936] dark:group-hover:text-[#C9B296] transition-colors">
                  {prevArticle.title}
                </p>
              </button>
            )}
          </div>
          <div className="sm:text-right">
            {nextArticle && (
              <button
                type="button"
                onClick={() => onSelectArticle(nextArticle.id)}
                className="sm:text-right group cursor-pointer inline-block"
              >
                <span className="inline-flex items-center gap-1.5 text-[12px] text-[#6E675D] dark:text-[#9D9387] mb-1.5">
                  <span>Tulisan sebelumnya</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                </span>
                <p className="font-serif text-[18px] leading-[1.35] text-[#1F1D1A] dark:text-[#EDE7DD] group-hover:text-[#5C4936] dark:group-hover:text-[#C9B296] transition-colors">
                  {nextArticle.title}
                </p>
              </button>
            )}
          </div>
        </nav>
      </article>
    </div>
  );
};
