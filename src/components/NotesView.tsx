import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { NOTE_KINDS, Note, NoteKind } from '../types';

interface NotesViewProps {
  notes: Note[];
  onAddNote: (payload: {
    kind: NoteKind;
    content: string;
    source?: string;
    mood?: string;
  }) => void;
  onDeleteNote: (id: string) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  onAddNote,
  onDeleteNote,
}) => {
  const [selectedKind, setSelectedKind] = useState<NoteKind | 'Semua'>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [kind, setKind] = useState<NoteKind>('Pemikiran');
  const [content, setContent] = useState('');
  const [source, setSource] = useState('');
  const [mood, setMood] = useState('');
  const [formError, setFormError] = useState('');

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      if (selectedKind !== 'Semua' && note.kind !== selectedKind) return false;
      if (q) {
        const hay = `${note.content} ${note.source || ''} ${note.mood || ''} ${note.kind}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [notes, selectedKind, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setFormError('Tuliskan isi catatan terlebih dahulu.');
      return;
    }
    onAddNote({ kind, content, source, mood });
    setContent('');
    setSource('');
    setMood('');
    setFormError('');
    setComposerOpen(false);
  };

  return (
    <div className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-8 animate-page-settle">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-[#E2DBD0] dark:border-[#342F2A]">
        <div className="max-w-2xl">
          <h1 className="font-serif text-[clamp(2.2rem,4vw,3.1rem)] font-medium leading-[1.12] text-[#1F1D1A] dark:text-[#EDE7DD]">
            Catatan Pendek
          </h1>
          <p className="mt-3 text-[15px] leading-[1.75] text-[#4B463F] dark:text-[#C7BEB2]">
            Kumpulan potongan halaman jurnal—tempat menyimpan pemikiran spontan,
            kutipan yang menetap lama, dan refleksi sederhana sebelum sempat
            tumbuh menjadi esai panjang.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setComposerOpen((prev) => !prev)}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium rounded-md border border-[#1F1D1A] dark:border-[#EDE7DD] text-[#1F1D1A] dark:text-[#EDE7DD] hover:bg-[#1F1D1A] hover:text-[#FAF7F2] dark:hover:bg-[#EDE7DD] dark:hover:text-[#171513] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {composerOpen ? (
            <>
              <X className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Tutup</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Tambah Catatan</span>
            </>
          )}
        </button>
      </div>

      {/* Inline Note Composer */}
      {composerOpen && (
        <form
          onSubmit={handleSubmit}
          className="my-8 p-6 sm:p-8 bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] rounded-sm paper-grain space-y-5 animate-page-settle"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-[21px] text-[#1F1D1A] dark:text-[#EDE7DD]">
              Lembar Catatan Baru
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-md bg-[#E8E0D3] dark:bg-[#2A2520] text-[13px]">
              {NOTE_KINDS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setKind(item)}
                  className={`px-3 py-1 rounded transition-colors cursor-pointer ${
                    kind === item
                      ? 'bg-[#FAF7F2] dark:bg-[#171513] text-[#1F1D1A] dark:text-[#EDE7DD] font-medium'
                      : 'text-[#6E675D] dark:text-[#9D9387]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {formError && (
            <p className="text-[13px] text-[#8A3B2B] dark:text-[#E29A8B]">
              {formError}
            </p>
          )}

          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tuliskan satu pikiran jujur, kutipan favorit, atau pengamatan hari ini…"
            className="w-full px-4 py-3 font-serif italic text-[18px] leading-[1.65] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/80 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296] resize-y"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Sumber atau penulis (opsional)"
              className="px-3.5 py-2.5 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/80 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
            />
            <input
              type="text"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="Suasana singkat, mis. Hujan sore (opsional)"
              className="px-3.5 py-2.5 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/80 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="px-4 py-2 text-[14px] text-[#4B463F] dark:text-[#C7BEB2] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-[14px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] dark:bg-[#EDE7DD] dark:text-[#171513] cursor-pointer"
            >
              Simpan Catatan
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2DBD0] dark:border-[#342F2A]">
        <div className="flex flex-wrap items-center gap-5" role="tablist" aria-label="Jenis catatan">
          {(['Semua', ...NOTE_KINDS] as const).map((item) => {
            const active = selectedKind === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                data-active={active}
                onClick={() => setSelectedKind(item)}
                className={`editorial-link py-1 text-[14px] whitespace-nowrap cursor-pointer ${
                  active
                    ? 'font-medium text-[#1F1D1A] dark:text-[#EDE7DD]'
                    : 'text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-4 h-4 text-[#6E675D] dark:text-[#9D9387] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.6}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari catatan…"
            aria-label="Cari catatan"
            className="w-full pl-9 pr-3 py-2 text-[14px] rounded-md bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#6E675D]/80 dark:placeholder:text-[#9D9387]/80 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
          />
        </div>
      </div>

      {/* Journal Page Clippings */}
      {filteredNotes.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-serif italic text-[20px] text-[#1F1D1A] dark:text-[#EDE7DD]">
            Tidak ada catatan yang cocok dengan pencarian Anda.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className="flex flex-col justify-between bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] rounded-sm p-6 sm:p-7 paper-grain min-h-[230px]"
            >
              <div>
                <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E2DBD0]/80 dark:border-[#342F2A] text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                  <span className="tabular-nums">
                    No. {note.numberLabel} · {note.kind}
                  </span>
                  {note.isUserCreated && (
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      aria-label="Hapus catatan"
                      className="text-[#6E675D] hover:text-[#8A3B2B] dark:text-[#9D9387] dark:hover:text-[#E29A8B] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </button>
                  )}
                </div>

                <p className="font-serif italic text-[18px] leading-[1.68] text-[#1F1D1A] dark:text-[#EDE7DD]">
                  “{note.content}”
                </p>

                {note.source && (
                  <p className="mt-3 text-[13px] text-[#5C4936] dark:text-[#C9B296]">
                    — {note.source}
                  </p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-[#E2DBD0]/60 dark:border-[#342F2A]/80 flex items-center justify-between gap-3 text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                <span className="font-serif italic">{note.dateLabel}</span>
                {note.mood && <span>{note.mood}</span>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
