import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload, X } from 'lucide-react';
import { COVER_IMAGE_PRESETS } from '../data/seed';
import { Article, CATEGORIES, Category, MediaItem, WritingDraft } from '../types';
import { compressImageFile, isValidImageUrl } from '../utils/image';
import { EditorialImage } from './EditorialImage';

interface EditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (draft: WritingDraft, editingId?: string) => void;
  editingArticle?: Article | null;
  mediaItems: MediaItem[];
  onAddMediaItem: (payload: {
    name: string;
    src: string;
    caption?: string;
    isUrl?: boolean;
    approxBytes?: number;
  }) => { ok: boolean; item?: MediaItem; error?: string };
}

const EMPTY_DRAFT: WritingDraft = {
  title: '',
  category: 'Refleksi',
  summary: '',
  body: '',
  pullQuote: '',
  tags: '',
  coverImage: '',
  coverCaption: '',
  featured: false,
  isLead: false,
};

export const EditorModal: React.FC<EditorModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingArticle,
  mediaItems,
  onAddMediaItem,
}) => {
  const [draft, setDraft] = useState<WritingDraft>(EMPTY_DRAFT);
  const [error, setError] = useState<string>('');
  const [coverUrlInput, setCoverUrlInput] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [libraryPickerOpen, setLibraryPickerOpen] = useState<'cover' | 'inline' | null>(null);
  const [inlineUrlInput, setInlineUrlInput] = useState('');
  const [inlineCaptionInput, setInlineCaptionInput] = useState('');
  const [uploadingInline, setUploadingInline] = useState(false);

  const coverFileRef = useRef<HTMLInputElement | null>(null);
  const inlineFileRef = useRef<HTMLInputElement | null>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement | null>(null);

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
        coverImage: editingArticle.coverImage || '',
        coverCaption: editingArticle.coverCaption || '',
        featured: Boolean(editingArticle.featured),
        isLead: Boolean(editingArticle.isLead),
      });
    } else {
      setDraft(EMPTY_DRAFT);
    }
    setError('');
    setCoverUrlInput('');
    setInlineUrlInput('');
    setInlineCaptionInput('');
    setLibraryPickerOpen(null);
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

  const insertImageBlockIntoBody = (src: string, caption: string) => {
    const cleanCaption = caption.trim();
    const block = `![${cleanCaption}](${src})`;
    const el = bodyTextareaRef.current;

    if (el) {
      const start = el.selectionStart ?? draft.body.length;
      const end = el.selectionEnd ?? draft.body.length;
      const before = draft.body.slice(0, start);
      const after = draft.body.slice(end);
      const leadSep = before.length > 0 && !before.endsWith('\n\n') ? '\n\n' : '';
      const trailSep = after.length > 0 && !after.startsWith('\n\n') ? '\n\n' : '';
      setDraft((prev) => ({
        ...prev,
        body: `${before}${leadSep}${block}${trailSep}${after}`,
      }));
    } else {
      setDraft((prev) => ({
        ...prev,
        body: prev.body.trim() ? `${prev.body.trim()}\n\n${block}` : block,
      }));
    }

    setInlineUrlInput('');
    setInlineCaptionInput('');
    setLibraryPickerOpen(null);
  };

  const handleUploadCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setError('');
    try {
      const { dataUrl, approxBytes } = await compressImageFile(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      const saved = onAddMediaItem({
        name: cleanName,
        src: dataUrl,
        approxBytes,
      });
      if (!saved.ok) {
        // Still allow using directly in this draft if desired, or show warning
        setError(saved.error || 'Gambar terlalu besar untuk disimpan di pustaka media.');
      }
      setDraft((prev) => ({
        ...prev,
        coverImage: dataUrl,
        coverCaption: prev.coverCaption || '',
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat gambar.');
    } finally {
      setUploadingCover(false);
      if (coverFileRef.current) coverFileRef.current.value = '';
    }
  };

  const handleUploadInlineFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingInline(true);
    setError('');
    try {
      const { dataUrl, approxBytes } = await compressImageFile(file, 1100, 0.78);
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      onAddMediaItem({
        name: cleanName,
        src: dataUrl,
        caption: inlineCaptionInput.trim() || undefined,
        approxBytes,
      });
      insertImageBlockIntoBody(dataUrl, inlineCaptionInput.trim() || cleanName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat gambar.');
    } finally {
      setUploadingInline(false);
      if (inlineFileRef.current) inlineFileRef.current.value = '';
    }
  };

  const handleApplyCoverUrl = () => {
    const trimmed = coverUrlInput.trim();
    if (!trimmed) return;
    if (!isValidImageUrl(trimmed)) {
      setError('Masukkan tautan gambar yang valid (diawali https:// atau http://).');
      return;
    }
    setError('');
    setDraft((prev) => ({ ...prev, coverImage: trimmed }));
    setCoverUrlInput('');
  };

  const handleApplyInlineUrl = () => {
    const trimmed = inlineUrlInput.trim();
    if (!trimmed) return;
    if (!isValidImageUrl(trimmed)) {
      setError('Masukkan tautan gambar yang valid (diawali https:// atau http://).');
      return;
    }
    setError('');
    insertImageBlockIntoBody(trimmed, inlineCaptionInput);
  };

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
      draft.body
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .find((p) => p && !p.startsWith('!['))
        ?.slice(0, 155) ||
      draft.title.trim();
    onSave({ ...draft, summary: finalSummary }, editingArticle?.id);
    onClose();
  };

  const allSelectableImages = [
    ...mediaItems.map((m) => ({
      id: m.id,
      label: m.name,
      src: m.src,
      caption: m.caption,
      isCustom: true,
    })),
    ...COVER_IMAGE_PRESETS.filter((p) => p.value).map((p, idx) => ({
      id: `preset-${idx}`,
      label: p.label,
      src: p.value,
      caption: undefined,
      isCustom: false,
    })),
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1D1A]/50 dark:bg-black/70 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={editingArticle ? 'Sunting artikel' : 'Tulis gagasan baru'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-[#FAF7F2] dark:bg-[#1C1916] border border-[#E2DBD0] dark:border-[#342F2A] rounded-lg overflow-hidden animate-page-settle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 sm:px-8 py-4 border-b border-[#E2DBD0] dark:border-[#342F2A]">
          <div>
            <h2 className="font-serif text-[22px] text-[#1F1D1A] dark:text-[#EDE7DD]">
              {editingArticle ? 'Sunting Artikel' : 'Lembar Tulis Baru'}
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

          {/* Body with inline image insertion */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="editor-body"
                className="text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387]"
              >
                Isi tulisan (pisahkan paragraf dengan satu baris kosong)
              </label>
              <button
                type="button"
                onClick={() =>
                  setLibraryPickerOpen((prev) => (prev === 'inline' ? null : 'inline'))
                }
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#5C4936] dark:text-[#C9B296] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>Sisipkan gambar ke isi tulisan</span>
              </button>
            </div>

            {libraryPickerOpen === 'inline' && (
              <div className="mb-3 p-4 rounded-md bg-[#F3EEE6] dark:bg-[#24201C] border border-[#E2DBD0] dark:border-[#342F2A] space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
                    Sisipkan foto di posisi kursor
                  </p>
                  <button
                    type="button"
                    onClick={() => setLibraryPickerOpen(null)}
                    className="text-[12px] text-[#6E675D] dark:text-[#9D9387] cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>

                <input
                  type="text"
                  value={inlineCaptionInput}
                  onChange={(e) => setInlineCaptionInput(e.target.value)}
                  placeholder="Keterangan foto (opsional)"
                  className="w-full px-3 py-2 text-[13px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-sm bg-[#1F1D1A] text-[#FAF7F2] dark:bg-[#EDE7DD] dark:text-[#171513] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>{uploadingInline ? 'Memuat…' : 'Unggah dari perangkat'}</span>
                    <input
                      ref={inlineFileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleUploadInlineFile}
                      className="hidden"
                    />
                  </label>

                  <div className="flex flex-1 min-w-[200px] items-center gap-2">
                    <input
                      type="url"
                      value={inlineUrlInput}
                      onChange={(e) => setInlineUrlInput(e.target.value)}
                      placeholder="atau tempel URL gambar https://…"
                      className="flex-1 px-3 py-1.5 text-[12px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyInlineUrl}
                      className="px-3 py-1.5 text-[12px] rounded-sm border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] cursor-pointer"
                    >
                      Sisipkan
                    </button>
                  </div>
                </div>

                {allSelectableImages.length > 0 && (
                  <div className="pt-2 border-t border-[#E2DBD0]/80 dark:border-[#342F2A]">
                    <p className="text-[11px] text-[#6E675D] dark:text-[#9D9387] mb-2">
                      Atau pilih dari Pustaka Media &amp; Koleksi:
                    </p>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {allSelectableImages.map((img) => (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() =>
                            insertImageBlockIntoBody(
                              img.src,
                              inlineCaptionInput.trim() || img.caption || img.label
                            )
                          }
                          title={`Sisipkan: ${img.label}`}
                          className="aspect-square rounded-sm overflow-hidden border border-[#E2DBD0] dark:border-[#342F2A] hover:border-[#5C4936] dark:hover:border-[#C9B296] cursor-pointer"
                        >
                          <img
                            src={img.src}
                            alt={img.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <textarea
              ref={bodyTextareaRef}
              id="editor-body"
              rows={8}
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

          {/* Cover Image Picker & Preview */}
          <div className="pt-4 border-t border-[#E2DBD0] dark:border-[#342F2A] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
                Gambar Sampul Artikel
              </p>
              {draft.coverImage && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, coverImage: '', coverCaption: '' }))
                  }
                  className="inline-flex items-center gap-1 text-[12px] text-[#8A3B2B] dark:text-[#E29A8B] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Hapus sampul</span>
                </button>
              )}
            </div>

            {draft.coverImage && (
              <EditorialImage
                src={draft.coverImage}
                alt={draft.coverCaption || draft.title || 'Pratinjau sampul'}
                fallbackTitle="Pratinjau sampul"
                className="w-full max-w-md aspect-[16/9] rounded-sm border border-[#E2DBD0] dark:border-[#342F2A]"
              />
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium rounded-sm bg-[#1F1D1A] text-[#FAF7F2] dark:bg-[#EDE7DD] dark:text-[#171513] cursor-pointer">
                <Upload className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>{uploadingCover ? 'Memuat gambar…' : 'Unggah gambar sendiri'}</span>
                <input
                  ref={coverFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadCoverFile}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={() =>
                  setLibraryPickerOpen((prev) => (prev === 'cover' ? null : 'cover'))
                }
                className="px-3.5 py-2 text-[13px] rounded-sm border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] hover:border-[#5C4936] dark:hover:border-[#C9B296] cursor-pointer"
              >
                Pilih dari Pustaka Media ({mediaItems.length})
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="url"
                value={coverUrlInput}
                onChange={(e) => setCoverUrlInput(e.target.value)}
                placeholder="Atau tempel tautan gambar (https://…)"
                className="flex-1 px-3 py-2 text-[13px] rounded-sm bg-[#F3EEE6] dark:bg-[#24201C] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
              />
              <button
                type="button"
                onClick={handleApplyCoverUrl}
                className="px-3.5 py-2 text-[13px] rounded-sm border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] hover:border-[#5C4936] dark:hover:border-[#C9B296] cursor-pointer"
              >
                Gunakan URL
              </button>
            </div>

            {libraryPickerOpen === 'cover' && (
              <div className="p-4 rounded-md bg-[#F3EEE6] dark:bg-[#24201C] border border-[#E2DBD0] dark:border-[#342F2A] space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                    Klik gambar untuk dijadikan sampul artikel:
                  </p>
                  <button
                    type="button"
                    onClick={() => setLibraryPickerOpen(null)}
                    className="text-[12px] text-[#6E675D] dark:text-[#9D9387] cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {allSelectableImages.map((img) => {
                    const selected = draft.coverImage === img.src;
                    return (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => {
                          setDraft((prev) => ({
                            ...prev,
                            coverImage: img.src,
                            coverCaption: prev.coverCaption || img.caption || '',
                          }));
                          setLibraryPickerOpen(null);
                        }}
                        className={`text-left group cursor-pointer ${
                          selected ? 'ring-2 ring-[#5C4936] dark:ring-[#C9B296] rounded-sm' : ''
                        }`}
                      >
                        <div className="aspect-[4/3] rounded-sm overflow-hidden border border-[#E2DBD0] dark:border-[#342F2A]">
                          <img
                            src={img.src}
                            alt={img.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="mt-1 text-[11px] text-[#4B463F] dark:text-[#C7BEB2] truncate">
                          {img.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="editor-cover-caption"
                className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
              >
                Keterangan foto sampul (opsional)
              </label>
              <input
                id="editor-cover-caption"
                type="text"
                value={draft.coverCaption}
                onChange={(e) =>
                  setDraft({ ...draft, coverCaption: e.target.value })
                }
                placeholder="Keterangan singkat di bawah gambar"
                className="w-full px-3 py-2 text-[14px] rounded-md bg-[#F3EEE6] dark:bg-[#24201C] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/70 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 text-[13px] text-[#4B463F] dark:text-[#C7BEB2] pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.featured || draft.isLead}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      featured: e.target.checked,
                      isLead: e.target.checked ? draft.isLead : false,
                    })
                  }
                  className="accent-[#5C4936] dark:accent-[#C9B296] w-4 h-4 rounded"
                />
                <span>Tampilkan di Tulisan Pilihan</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.isLead}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      isLead: e.target.checked,
                      featured: e.target.checked ? true : draft.featured,
                    })
                  }
                  className="accent-[#5C4936] dark:accent-[#C9B296] w-4 h-4 rounded"
                />
                <span>Jadikan Sorotan Utama Beranda</span>
              </label>
            </div>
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
