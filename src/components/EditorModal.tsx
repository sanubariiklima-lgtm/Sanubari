import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Article, CATEGORIES, Category, WritingDraft } from '../types';

interface EditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (draft: WritingDraft, editingId?: string) => void;
  editingArticle?: Article | null;
}

const EMPTY_DRAFT: WritingDraft = {
  title: '',
  category: 'Refleksi',
  summary: '',
  body: '',
  pullQuote: '',
  tags: '',
};

export const EditorModal: React.FC<EditorModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingArticle,
}) => {
  const [draft, setDraft] = useState<WritingDraft>(EMPTY_DRAFT);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingArticle) {
      setDraft({
        title: editingArticle.title,
        category: editingArticle.category,
        summary: editingArticle.summary,
        body: editingArticle.paragraphs.join('\n\n'),
        pullQuote: editingArticle.pullQuote || '',
        tags: editingArticle.tags.join(', '),
      });
    } else {
      setDraft(EMPTY_DRAFT);
    }
    setError('');
  }, [isOpen, editingArticle]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const wordCount = draft.body.trim()
    ? draft.body.trim().split(/\s+/).filter(Boolean).length
    : 0;
  const estMinutes = Math.max(1, Math.round(wordCount / 180));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) {
      setError('Mohon tuliskan judul terlebih dahulu.');
      return;
    }
    if (!draft.body.trim()) {
      setError('Isi tulisan belum boleh kosong.');
      return;
    }
    const finalSummary =
      draft.summary.trim() ||
      draft.body.trim().split(/\n+/)[0].slice(0, 155) +
        (draft.body.trim().length > 155 ? '…' : '');
    onSave({ ...draft, summary: finalSummary }, editingArticle?.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1D1A]/50 dark:bg-black/70 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={editingArticle ? 'Sunting tulisan' : 'Tulis gagasan baru'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-[#FAF7F2] dark:bg-[#1C1916] border border-[#E2DBD0] dark:border-[#342F2A] rounded-lg overflow-hidden animate-page-settle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 sm:px-8 py-4 border-b border-[#E2DBD0] dark:border-[#342F2A]">
          <div>
            <h2 className="font-serif text-[22px] text-[#1F1D1A] dark:text-[#EDE7DD]">
              {editingArticle ? 'Sunting Tulisan' : 'Lembar Tulis Baru'}
            </h2>
            <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] tabular-nums mt-0.5">
              {wordCount} kata · sekitar {estMinutes} menit baca · tersimpan di peramban ini
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup lembar tulis"
            className="inline-flex items-center justify-center w-9 h-9 text-[#4B463F] dark:text-[#C7BEB2] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer rounded-md"
          >
            <X className="w-5 h-5" strokeWidth={1.6} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 sm:px-8 py-6 space-y-5">
          {error && (
            <div className="px-4 py-2.5 text-[13px] rounded-md bg-[#EFEAE0] dark:bg-[#2A241E] border border-[#C8BAA5] dark:border-[#52463A] text-[#5C4936] dark:text-[#E5D2BA]">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="editor-title"
              className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
            >
              Judul tulisan
            </label>
            <input
              id="editor-title"
              type="text"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Misalnya: Catatan Kecil Tentang Kesabaran"
              className="w-full font-serif text-[22px] sm:text-[26px] bg-transparent border-b border-[#E2DBD0] dark:border-[#342F2A] pb-2 text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/70 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="editor-category"
                className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
              >
                Kategori
              </label>
              <select
                id="editor-category"
                value={draft.category}
                onChange={(e) =>
                  setDraft({ ...draft, category: e.target.value as Category })
                }
                className="w-full px-3 py-2.5 text-[14px] rounded-md bg-[#F3EEE6] dark:bg-[#24201C] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="editor-tags"
                className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
              >
                Tag (pisahkan dengan koma)
              </label>
              <input
                id="editor-tags"
                type="text"
                value={draft.tags}
                onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
                placeholder="Kesadaran, Jurnal, Membaca"
                className="w-full px-3 py-2.5 text-[14px] rounded-md bg-[#F3EEE6] dark:bg-[#24201C] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/70 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="editor-summary"
              className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
            >
              Ringkasan singkat (opsional)
            </label>
            <input
              id="editor-summary"
              type="text"
              value={draft.summary}
              onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
              placeholder="Satu kalimat pengantar yang menggambarkan inti tulisan."
              className="w-full px-3 py-2.5 text-[14px] rounded-md bg-[#F3EEE6] dark:bg-[#24201C] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/70 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
            />
          </div>

          <div>
            <label
              htmlFor="editor-body"
              className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
            >
              Isi tulisan (pisahkan paragraf dengan satu baris kosong)
            </label>
            <textarea
              id="editor-body"
              rows={9}
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              placeholder="Mulai menuliskan gagasan Anda dengan tenang…"
              className="w-full px-4 py-3 text-[15px] leading-[1.8] rounded-md bg-[#F3EEE6] dark:bg-[#24201C] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/70 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296] resize-y"
            />
          </div>

          <div>
            <label
              htmlFor="editor-quote"
              className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
            >
              Kutipan sorotan (opsional)
            </label>
            <input
              id="editor-quote"
              type="text"
              value={draft.pullQuote}
              onChange={(e) => setDraft({ ...draft, pullQuote: e.target.value })}
              placeholder="Satu kalimat pilihan yang ingin ditonjolkan saat dibaca."
              className="w-full px-3 py-2.5 text-[14px] font-serif italic rounded-md bg-[#F3EEE6] dark:bg-[#24201C] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/70 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2DBD0] dark:border-[#342F2A]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[14px] text-[#4B463F] dark:text-[#C7BEB2] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-[14px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] hover:bg-[#3A352F] dark:bg-[#EDE7DD] dark:text-[#171513] dark:hover:bg-[#DDD4C7] transition-colors cursor-pointer"
            >
              {editingArticle ? 'Simpan Perubahan' : 'Terbitkan ke Jurnal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
