import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Eye,
  Image as ImageIcon,
  Mail,
  MailOpen,
  PenLine,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { COVER_IMAGE_PRESETS } from '../data/seed';
import { BackupPayload } from '../hooks/useJournalStore';
import {
  AdminTab,
  Article,
  CATEGORIES,
  Category,
  ContactMessage,
  MediaItem,
  NOTE_KINDS,
  Note,
  NoteKind,
  ReadingBook,
  SiteSettings,
} from '../types';
import { compressImageFile, formatByteSize, isValidImageUrl } from '../utils/image';
import { EditorialImage } from './EditorialImage';

interface AdminViewProps {
  settings: SiteSettings;
  articles: Article[];
  notes: Note[];
  mediaItems: MediaItem[];
  readingBooks: ReadingBook[];
  messages: ContactMessage[];
  theme: 'light' | 'dark';
  getArticleViews: (article: Article) => number;
  onUpdateSettings: (patch: Partial<SiteSettings>) => void;
  onToggleTheme: () => void;
  onOpenNewArticle: () => void;
  onEditArticle: (article: Article) => void;
  onDeleteArticle: (id: string) => void;
  onToggleArticleFeatured: (id: string) => void;
  onSetLeadArticle: (id: string) => void;
  onViewArticle: (id: string) => void;
  onAddNote: (payload: {
    kind: NoteKind;
    content: string;
    source?: string;
    mood?: string;
  }) => void;
  onUpdateNote: (
    id: string,
    payload: { kind: NoteKind; content: string; source?: string; mood?: string }
  ) => void;
  onDeleteNote: (id: string) => void;
  onAddMediaItem: (payload: {
    name: string;
    src: string;
    caption?: string;
    isUrl?: boolean;
    approxBytes?: number;
  }) => { ok: boolean; item?: MediaItem; error?: string };
  onUpdateMediaItem: (id: string, patch: { name?: string; caption?: string }) => void;
  onDeleteMediaItem: (id: string) => void;
  onAddBook: (payload: { title: string; author: string; note: string }) => void;
  onUpdateBook: (
    id: string,
    payload: { title: string; author: string; note: string }
  ) => void;
  onDeleteBook: (id: string) => void;
  onToggleMessageRead: (id: string) => void;
  onDeleteMessage: (id: string) => void;
  onBuildBackup: () => BackupPayload;
  onImportBackup: (rawJson: string) => { ok: boolean; error?: string };
  onResetAllData: () => void;
  onBackToSite: () => void;
}

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'overview', label: 'Ringkasan' },
  { id: 'articles', label: 'Artikel' },
  { id: 'media', label: 'Media' },
  { id: 'notes', label: 'Catatan' },
  { id: 'readings', label: 'Rak Bacaan' },
  { id: 'messages', label: 'Pesan' },
  { id: 'settings', label: 'Setelan' },
];

export const AdminView: React.FC<AdminViewProps> = ({
  settings,
  articles,
  notes,
  mediaItems,
  readingBooks,
  messages,
  theme,
  getArticleViews,
  onUpdateSettings,
  onToggleTheme,
  onOpenNewArticle,
  onEditArticle,
  onDeleteArticle,
  onToggleArticleFeatured,
  onSetLeadArticle,
  onViewArticle,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onAddMediaItem,
  onUpdateMediaItem,
  onDeleteMediaItem,
  onAddBook,
  onUpdateBook,
  onDeleteBook,
  onToggleMessageRead,
  onDeleteMessage,
  onBuildBackup,
  onImportBackup,
  onResetAllData,
  onBackToSite,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [feedback, setFeedback] = useState<string>('');
  const [isErrorFeedback, setIsErrorFeedback] = useState(false);

  // Inline delete confirmation states
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Article filters
  const [articleSearch, setArticleSearch] = useState('');
  const [articleCategory, setArticleCategory] = useState<Category | 'Semua'>('Semua');

  // Media tab state
  const [mediaUploading, setMediaUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [mediaNameInput, setMediaNameInput] = useState('');
  const [mediaCaptionInput, setMediaCaptionInput] = useState('');
  const [editingMediaId, setEditingMediaId] = useState<string | null>(null);
  const [editingMediaName, setEditingMediaName] = useState('');
  const [editingMediaCaption, setEditingMediaCaption] = useState('');
  const mediaFileInputRef = useRef<HTMLInputElement | null>(null);

  // Settings image upload refs
  const heroUploadRef = useRef<HTMLInputElement | null>(null);
  const aboutUploadRef = useRef<HTMLInputElement | null>(null);

  // Notes editor
  const [noteFormOpen, setNoteFormOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<{
    kind: NoteKind;
    content: string;
    source: string;
    mood: string;
  }>({ kind: 'Pemikiran', content: '', source: '', mood: '' });
  const [noteSearch, setNoteSearch] = useState('');

  // Reading shelf editor
  const [bookFormOpen, setBookFormOpen] = useState(false);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [bookDraft, setBookDraft] = useState({ title: '', author: '', note: '' });

  // Settings local draft
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showNotice = (text: string, isError = false) => {
    setFeedback(text);
    setIsErrorFeedback(isError);
    window.setTimeout(() => {
      setFeedback((prev) => (prev === text ? '' : prev));
    }, 4000);
  };

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.read).length,
    [messages]
  );

  const featuredCount = useMemo(
    () => articles.filter((a) => a.featured).length,
    [articles]
  );

  const totalMediaBytes = useMemo(
    () => mediaItems.reduce((sum, item) => sum + (item.approxBytes || 0), 0),
    [mediaItems]
  );

  const filteredArticles = useMemo(() => {
    const q = articleSearch.trim().toLowerCase();
    return articles.filter((a) => {
      if (articleCategory !== 'Semua' && a.category !== articleCategory) {
        return false;
      }
      if (q) {
        const hay = `${a.title} ${a.summary} ${a.category} ${a.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, articleSearch, articleCategory]);

  const filteredNotes = useMemo(() => {
    const q = noteSearch.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((n) =>
      `${n.content} ${n.kind} ${n.source || ''} ${n.mood || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [notes, noteSearch]);

  const handleOpenTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setConfirmDeleteId(null);
    setConfirmReset(false);
    setEditingMediaId(null);
    if (tab === 'settings') {
      setSettingsDraft(settings);
    }
  };

  const processUploadedFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setMediaUploading(true);
    let successCount = 0;
    let lastError = '';

    for (const file of Array.from(fileList)) {
      try {
        const { dataUrl, approxBytes } = await compressImageFile(file);
        const cleanName = file.name.replace(/\.[^.]+$/, '');
        const res = onAddMediaItem({
          name: cleanName,
          src: dataUrl,
          approxBytes,
        });
        if (res.ok) {
          successCount += 1;
        } else {
          lastError = res.error || 'Gagal menyimpan gambar.';
        }
      } catch (err) {
        lastError = err instanceof Error ? err.message : 'Gagal memuat gambar.';
      }
    }

    setMediaUploading(false);
    if (mediaFileInputRef.current) mediaFileInputRef.current.value = '';

    if (successCount > 0) {
      showNotice(
        `${successCount} gambar berhasil ditambahkan ke Pustaka Media.`
      );
    } else if (lastError) {
      showNotice(lastError, true);
    }
  };

  const handleAddMediaUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const url = mediaUrlInput.trim();
    if (!url) return;
    if (!isValidImageUrl(url)) {
      showNotice('Masukkan tautan gambar yang valid (diawali https:// atau http://).', true);
      return;
    }
    const res = onAddMediaItem({
      name: mediaNameInput.trim() || 'Gambar dari tautan',
      src: url,
      caption: mediaCaptionInput.trim() || undefined,
      isUrl: true,
    });
    if (res.ok) {
      setMediaUrlInput('');
      setMediaNameInput('');
      setMediaCaptionInput('');
      showNotice('Tautan gambar berhasil ditambahkan ke Pustaka Media.');
    } else {
      showNotice(res.error || 'Gagal menyimpan tautan gambar.', true);
    }
  };

  const handleUploadSiteImage = async (
    target: 'hero' | 'about',
    file: File | undefined
  ) => {
    if (!file) return;
    try {
      const { dataUrl, approxBytes } = await compressImageFile(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      onAddMediaItem({
        name: cleanName,
        src: dataUrl,
        approxBytes,
      });
      if (target === 'hero') {
        setSettingsDraft((prev) => ({
          ...prev,
          heroImage: dataUrl,
          heroImageAlt: prev.heroImageAlt || cleanName,
        }));
        onUpdateSettings({ heroImage: dataUrl });
        showNotice('Foto utama Beranda berhasil diperbarui.');
      } else {
        setSettingsDraft((prev) => ({ ...prev, aboutImage: dataUrl }));
        onUpdateSettings({ aboutImage: dataUrl });
        showNotice('Foto halaman Tentang berhasil diperbarui.');
      }
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Gagal memuat gambar.', true);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = settingsDraft.siteName.trim() || 'Sanubari Reka';
    onUpdateSettings({
      ...settingsDraft,
      siteName: cleanedName,
      homeLatestCount: Math.min(20, Math.max(1, Number(settingsDraft.homeLatestCount) || 5)),
    });
    showNotice('Setelan website berhasil disimpan dan langsung diterapkan.');
  };

  const handleStartNewNote = () => {
    setEditingNoteId(null);
    setNoteDraft({ kind: 'Pemikiran', content: '', source: '', mood: '' });
    setNoteFormOpen(true);
  };

  const handleStartEditNote = (note: Note) => {
    setEditingNoteId(note.id);
    setNoteDraft({
      kind: note.kind,
      content: note.content,
      source: note.source || '',
      mood: note.mood || '',
    });
    setNoteFormOpen(true);
  };

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteDraft.content.trim()) return;
    if (editingNoteId) {
      onUpdateNote(editingNoteId, noteDraft);
      showNotice('Catatan berhasil diperbarui.');
    } else {
      onAddNote(noteDraft);
      showNotice('Catatan baru berhasil ditambahkan.');
    }
    setNoteFormOpen(false);
    setEditingNoteId(null);
    setNoteDraft({ kind: 'Pemikiran', content: '', source: '', mood: '' });
  };

  const handleStartNewBook = () => {
    setEditingBookId(null);
    setBookDraft({ title: '', author: '', note: '' });
    setBookFormOpen(true);
  };

  const handleStartEditBook = (book: ReadingBook) => {
    setEditingBookId(book.id);
    setBookDraft({ title: book.title, author: book.author, note: book.note });
    setBookFormOpen(true);
  };

  const handleSubmitBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookDraft.title.trim()) return;
    if (editingBookId) {
      onUpdateBook(editingBookId, bookDraft);
      showNotice('Buku di rak bacaan berhasil diperbarui.');
    } else {
      onAddBook(bookDraft);
      showNotice('Buku baru berhasil ditambahkan ke rak bacaan.');
    }
    setBookFormOpen(false);
    setEditingBookId(null);
    setBookDraft({ title: '', author: '', note: '' });
  };

  const handleExportBackup = () => {
    const data = onBuildBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cadangan-${settings.siteName.toLowerCase().replace(/\s+/g, '-')}-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Berkas cadangan JSON berhasil diunduh.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportBackup(String(reader.result || ''));
      if (result.ok) {
        showNotice('Data cadangan berhasil dipulihkan.');
      } else {
        showNotice(result.error || 'Gagal memulihkan berkas cadangan.', true);
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-12 animate-page-settle">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-[#E2DBD0] dark:border-[#342F2A]">
        <div>
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-[13px] text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] mb-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Kembali ke situs</span>
          </button>
          <h1 className="font-serif text-[clamp(2rem,4vw,2.9rem)] font-medium leading-[1.12] text-[#1F1D1A] dark:text-[#EDE7DD]">
            Ruang Administrator
          </h1>
          <p className="mt-2 text-[15px] text-[#4B463F] dark:text-[#C7BEB2] max-w-2xl">
            Kelola seluruh artikel, media gambar pribadi, catatan pendek, rak
            bacaan, pesan masuk, dan identitas {settings.siteName} dari satu meja
            yang tenang.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewArticle}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] hover:bg-[#3A352F] dark:bg-[#EDE7DD] dark:text-[#171513] dark:hover:bg-[#DDD4C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={1.7} />
          <span>Tambah Artikel</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`mt-6 px-4 py-3 rounded-sm border flex items-center gap-2.5 text-[14px] animate-page-settle ${
            isErrorFeedback
              ? 'bg-[#F6EAE7] dark:bg-[#2B1F1C] border-[#D3A79E] dark:border-[#633D35] text-[#7A3426] dark:text-[#E8B2A6]'
              : 'bg-[#F3EEE6] dark:bg-[#1F1C19] border-[#C8BAA5] dark:border-[#4D4236] text-[#1F1D1A] dark:text-[#EDE7DD]'
          }`}
        >
          <Check
            className="w-4 h-4 shrink-0"
            strokeWidth={1.8}
          />
          <span>{feedback}</span>
        </div>
      )}

      {/* Horizontal Editorial Tabs */}
      <nav
        aria-label="Menu administrator"
        className="mt-6 flex items-center gap-6 overflow-x-auto border-b border-[#E2DBD0] dark:border-[#342F2A]"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          const suffix =
            tab.id === 'messages' && unreadCount > 0
              ? ` (${unreadCount})`
              : tab.id === 'articles'
              ? ` (${articles.length})`
              : tab.id === 'media' && mediaItems.length > 0
              ? ` (${mediaItems.length})`
              : '';
          return (
            <button
              key={tab.id}
              type="button"
              data-active={active}
              onClick={() => handleOpenTab(tab.id)}
              className={`editorial-link py-3.5 text-[14px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'font-medium text-[#1F1D1A] dark:text-[#EDE7DD]'
                  : 'text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD]'
              }`}
            >
              {tab.label}
              <span className="tabular-nums">{suffix}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB: RINGKASAN */}
      {activeTab === 'overview' && (
        <div className="pt-10 space-y-12 animate-page-settle">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 pb-10 border-b border-[#E2DBD0] dark:border-[#342F2A]">
            <div>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                Total Artikel
              </p>
              <p className="font-serif text-[34px] text-[#1F1D1A] dark:text-[#EDE7DD] tabular-nums mt-1">
                {articles.length}
              </p>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] mt-1 tabular-nums">
                {featuredCount} tulisan pilihan
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                Pustaka Media
              </p>
              <p className="font-serif text-[34px] text-[#1F1D1A] dark:text-[#EDE7DD] tabular-nums mt-1">
                {mediaItems.length}
              </p>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] mt-1 tabular-nums">
                {totalMediaBytes > 0 ? formatByteSize(totalMediaBytes) : 'Siap unggah'}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                Catatan Pendek
              </p>
              <p className="font-serif text-[34px] text-[#1F1D1A] dark:text-[#EDE7DD] tabular-nums mt-1">
                {notes.length}
              </p>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] mt-1">
                Potongan jurnal
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                Pesan Masuk
              </p>
              <p className="font-serif text-[34px] text-[#1F1D1A] dark:text-[#EDE7DD] tabular-nums mt-1">
                {messages.length}
              </p>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] mt-1 tabular-nums">
                {unreadCount} belum dibaca
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7">
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-serif text-[22px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                  Artikel Terkini
                </h2>
                <button
                  type="button"
                  onClick={() => handleOpenTab('articles')}
                  className="editorial-link text-[13px] text-[#5C4936] dark:text-[#C9B296] cursor-pointer"
                >
                  Kelola semua
                </button>
              </div>
              <div className="divide-y divide-[#E2DBD0] dark:divide-[#342F2A] border-y border-[#E2DBD0] dark:border-[#342F2A]">
                {articles.slice(0, 5).map((article) => (
                  <div
                    key={article.id}
                    className="py-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-serif text-[17px] text-[#1F1D1A] dark:text-[#EDE7DD] truncate">
                        {article.title}
                      </p>
                      <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] mt-0.5 tabular-nums">
                        {article.category} · {article.dateLabel} ·{' '}
                        {getArticleViews(article)} dibaca
                        {article.isLead ? ' · Sorotan Utama' : article.featured ? ' · Pilihan' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditArticle(article)}
                      className="text-[13px] text-[#5C4936] dark:text-[#C9B296] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] shrink-0 cursor-pointer"
                    >
                      Sunting
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <h2 className="font-serif text-[22px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                Aksi Cepat
              </h2>
              <div className="divide-y divide-[#E2DBD0] dark:divide-[#342F2A] border-y border-[#E2DBD0] dark:border-[#342F2A]">
                <button
                  type="button"
                  onClick={onOpenNewArticle}
                  className="w-full py-3.5 flex items-center justify-between text-[14px] text-[#1F1D1A] dark:text-[#EDE7DD] hover:text-[#5C4936] dark:hover:text-[#C9B296] cursor-pointer"
                >
                  <span>Tulis artikel baru</span>
                  <PenLine className="w-4 h-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenTab('media')}
                  className="w-full py-3.5 flex items-center justify-between text-[14px] text-[#1F1D1A] dark:text-[#EDE7DD] hover:text-[#5C4936] dark:hover:text-[#C9B296] cursor-pointer"
                >
                  <span>Unggah &amp; kelola media gambar</span>
                  <ImageIcon className="w-4 h-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleOpenTab('notes');
                    handleStartNewNote();
                  }}
                  className="w-full py-3.5 flex items-center justify-between text-[14px] text-[#1F1D1A] dark:text-[#EDE7DD] hover:text-[#5C4936] dark:hover:text-[#C9B296] cursor-pointer"
                >
                  <span>Tambah catatan pendek</span>
                  <Plus className="w-4 h-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenTab('settings')}
                  className="w-full py-3.5 flex items-center justify-between text-[14px] text-[#1F1D1A] dark:text-[#EDE7DD] hover:text-[#5C4936] dark:hover:text-[#C9B296] cursor-pointer"
                >
                  <span>Ubah nama situs, foto utama &amp; setelan</span>
                  <span className="text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                    Buka
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="w-full py-3.5 flex items-center justify-between text-[14px] text-[#1F1D1A] dark:text-[#EDE7DD] hover:text-[#5C4936] dark:hover:text-[#C9B296] cursor-pointer"
                >
                  <span>Unduh cadangan data (.json)</span>
                  <Download className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>
              <p className="text-[12px] leading-[1.7] text-[#6E675D] dark:text-[#9D9387]">
                Foto yang diunggah dikompres otomatis agar ringan disimpan di
                peramban. Gunakan tab Media untuk menambah koleksi pribadi atau
                menempelkan tautan URL gambar.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB: ARTIKEL */}
      {activeTab === 'articles' && (
        <div className="pt-8 space-y-6 animate-page-settle">
          <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#6E675D] dark:text-[#9D9387] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.6}
              />
              <input
                type="search"
                value={articleSearch}
                onChange={(e) => setArticleSearch(e.target.value)}
                placeholder="Cari judul atau kategori artikel…"
                className="w-full pl-10 pr-4 py-2 text-[14px] rounded-md bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[13px]">
              {(['Semua', ...CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setArticleCategory(cat)}
                  className={`cursor-pointer transition-colors ${
                    articleCategory === cat
                      ? 'font-medium text-[#1F1D1A] dark:text-[#EDE7DD] underline underline-offset-4'
                      : 'text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="py-16 text-center border-y border-[#E2DBD0] dark:border-[#342F2A]">
              <p className="font-serif italic text-[19px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                Tidak ada artikel yang cocok.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E2DBD0] dark:divide-[#342F2A] border-y border-[#E2DBD0] dark:border-[#342F2A]">
              {filteredArticles.map((article) => {
                const confirming = confirmDeleteId === article.id;
                return (
                  <div
                    key={article.id}
                    className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onEditArticle(article)}
                        title="Sunting & ganti gambar sampul"
                        className="w-20 h-14 rounded-sm overflow-hidden shrink-0 border border-[#E2DBD0] dark:border-[#342F2A] cursor-pointer"
                      >
                        <EditorialImage
                          src={article.coverImage}
                          alt={article.title}
                          className="w-full h-full"
                        />
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                          <span>{article.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{article.dateLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {getArticleViews(article)} dibaca
                          </span>
                          {article.isLead && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#5C4936] dark:text-[#C9B296]">
                                Sorotan Utama
                              </span>
                            </>
                          )}
                          {!article.isLead && article.featured && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#5C4936] dark:text-[#C9B296]">
                                Tulisan Pilihan
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="mt-1 font-serif text-[20px] text-[#1F1D1A] dark:text-[#EDE7DD] leading-[1.3]">
                          {article.title}
                        </h3>
                        <p className="mt-1 text-[13px] text-[#4B463F] dark:text-[#C7BEB2] line-clamp-1 max-w-[65ch]">
                          {article.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[13px] shrink-0">
                      <button
                        type="button"
                        onClick={() => onViewArticle(article.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
                        title="Lihat artikel"
                      >
                        <Eye className="w-3.5 h-3.5" strokeWidth={1.6} />
                        <span>Lihat</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onToggleArticleFeatured(article.id);
                          showNotice(
                            article.featured
                              ? 'Artikel dilepas dari Tulisan Pilihan.'
                              : 'Artikel ditambahkan ke Tulisan Pilihan.'
                          );
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-1 cursor-pointer ${
                          article.featured
                            ? 'text-[#5C4936] dark:text-[#C9B296] font-medium'
                            : 'text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD]'
                        }`}
                      >
                        <Star
                          className="w-3.5 h-3.5"
                          strokeWidth={1.6}
                          fill={article.featured ? 'currentColor' : 'none'}
                        />
                        <span>Pilihan</span>
                      </button>

                      {!article.isLead && (
                        <button
                          type="button"
                          onClick={() => {
                            onSetLeadArticle(article.id);
                            showNotice('Artikel ditetapkan sebagai Sorotan Utama Beranda.');
                          }}
                          className="px-2 py-1 text-[#6E675D] dark:text-[#9D9387] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
                        >
                          Utama
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onEditArticle(article)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] hover:border-[#5C4936] dark:hover:border-[#C9B296] cursor-pointer"
                      >
                        <PenLine className="w-3.5 h-3.5" strokeWidth={1.6} />
                        <span>Sunting</span>
                      </button>

                      {confirming ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteArticle(article.id);
                              setConfirmDeleteId(null);
                              showNotice('Artikel berhasil dihapus.');
                            }}
                            className="px-2.5 py-1 rounded bg-[#7A3426] text-[#FAF7F2] text-[12px] cursor-pointer"
                          >
                            Ya, Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[12px] text-[#6E675D] dark:text-[#9D9387] cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(article.id)}
                          aria-label="Hapus artikel"
                          className="inline-flex items-center gap-1 px-2 py-1 text-[#6E675D] dark:text-[#9D9387] hover:text-[#8A3B2B] dark:hover:text-[#E29A8B] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: MEDIA */}
      {activeTab === 'media' && (
        <div className="pt-8 space-y-10 animate-page-settle">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Drag-and-drop Upload Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                void processUploadedFiles(e.dataTransfer.files);
              }}
              className={`lg:col-span-7 p-8 rounded-sm border border-dashed text-center flex flex-col items-center justify-center transition-colors ${
                isDragging
                  ? 'border-[#5C4936] bg-[#EFEAE0] dark:border-[#C9B296] dark:bg-[#2A241E]'
                  : 'border-[#C8BAA5] dark:border-[#4A4239] bg-[#F3EEE6]/70 dark:bg-[#1F1C19]'
              }`}
            >
              <Upload
                className="w-7 h-7 text-[#5C4936] dark:text-[#C9B296] mb-3"
                strokeWidth={1.4}
              />
              <h2 className="font-serif text-[21px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                Unggah gambar dari perangkat Anda
              </h2>
              <p className="mt-1.5 text-[13px] text-[#6E675D] dark:text-[#9D9387] max-w-md">
                Seret dan lepaskan beberapa foto sekaligus ke sini, atau pilih
                langsung dari galeri perangkat. Gambar akan dikompres ringan
                secara otomatis.
              </p>
              <label className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] dark:bg-[#EDE7DD] dark:text-[#171513] cursor-pointer">
                <Upload className="w-4 h-4" strokeWidth={1.7} />
                <span>{mediaUploading ? 'Memproses gambar…' : 'Pilih Berkas Gambar'}</span>
                <input
                  ref={mediaFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => void processUploadedFiles(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>

            {/* Add Image via URL */}
            <form
              onSubmit={handleAddMediaUrl}
              className="lg:col-span-5 p-6 bg-[#F3EEE6]/70 dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] rounded-sm space-y-4"
            >
              <h2 className="font-serif text-[20px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                Tambah dari Tautan URL
              </h2>
              <div>
                <label
                  htmlFor="media-url"
                  className="block text-[12px] text-[#6E675D] dark:text-[#9D9387] mb-1"
                >
                  Alamat URL gambar
                </label>
                <input
                  id="media-url"
                  type="url"
                  required
                  value={mediaUrlInput}
                  onChange={(e) => setMediaUrlInput(e.target.value)}
                  placeholder="https://contoh.id/foto.jpg"
                  className="w-full px-3 py-2 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />
              </div>
              <div>
                <label
                  htmlFor="media-name"
                  className="block text-[12px] text-[#6E675D] dark:text-[#9D9387] mb-1"
                >
                  Nama gambar
                </label>
                <input
                  id="media-name"
                  type="text"
                  value={mediaNameInput}
                  onChange={(e) => setMediaNameInput(e.target.value)}
                  placeholder="Misalnya: Senja di stasiun"
                  className="w-full px-3 py-2 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />
              </div>
              <div>
                <label
                  htmlFor="media-caption"
                  className="block text-[12px] text-[#6E675D] dark:text-[#9D9387] mb-1"
                >
                  Keterangan bawaan (opsional)
                </label>
                <input
                  id="media-caption"
                  type="text"
                  value={mediaCaptionInput}
                  onChange={(e) => setMediaCaptionInput(e.target.value)}
                  placeholder="Keterangan singkat saat disisipkan ke tulisan"
                  className="w-full px-3 py-2 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />
              </div>
              <button
                type="submit"
                className="w-full px-4 py-2 text-[13px] font-medium rounded-md border border-[#1F1D1A] dark:border-[#EDE7DD] text-[#1F1D1A] dark:text-[#EDE7DD] hover:bg-[#1F1D1A] hover:text-[#FAF7F2] dark:hover:bg-[#EDE7DD] dark:hover:text-[#171513] transition-colors cursor-pointer"
              >
                Simpan Tautan Gambar
              </button>
            </form>
          </div>

          {/* Media Library Grid */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-[22px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                Koleksi Media Pribadi
              </h2>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] tabular-nums">
                {mediaItems.length} gambar
                {totalMediaBytes > 0 ? ` · ${formatByteSize(totalMediaBytes)} tersimpan lokal` : ''}
              </p>
            </div>

            {mediaItems.length === 0 ? (
              <div className="py-16 text-center border-y border-[#E2DBD0] dark:border-[#342F2A]">
                <p className="font-serif italic text-[19px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                  Belum ada gambar pribadi di Pustaka Media.
                </p>
                <p className="mt-2 text-[13px] text-[#6E675D] dark:text-[#9D9387]">
                  Unggah foto atau tambahkan tautan di atas agar bisa langsung
                  digunakan sebagai sampul artikel, isi tulisan, foto Beranda,
                  maupun foto Tentang.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {mediaItems.map((item) => {
                  const isEditing = editingMediaId === item.id;
                  const confirming = confirmDeleteId === item.id;
                  const isHero = settings.heroImage === item.src;
                  const isAbout = settings.aboutImage === item.src;

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col bg-[#F3EEE6]/70 dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] rounded-sm overflow-hidden"
                    >
                      <EditorialImage
                        src={item.src}
                        alt={item.caption || item.name}
                        fallbackTitle={item.name}
                        className="w-full aspect-[4/3] border-b border-[#E2DBD0] dark:border-[#342F2A]"
                      />

                      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                        {isEditing ? (
                          <div className="space-y-2.5">
                            <input
                              type="text"
                              value={editingMediaName}
                              onChange={(e) => setEditingMediaName(e.target.value)}
                              placeholder="Nama gambar"
                              className="w-full px-2.5 py-1.5 text-[13px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                            />
                            <input
                              type="text"
                              value={editingMediaCaption}
                              onChange={(e) => setEditingMediaCaption(e.target.value)}
                              placeholder="Keterangan (opsional)"
                              className="w-full px-2.5 py-1.5 text-[13px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingMediaId(null)}
                                className="text-[12px] text-[#6E675D] dark:text-[#9D9387] cursor-pointer"
                              >
                                Batal
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateMediaItem(item.id, {
                                    name: editingMediaName,
                                    caption: editingMediaCaption,
                                  });
                                  setEditingMediaId(null);
                                  showNotice('Detail gambar berhasil diperbarui.');
                                }}
                                className="px-3 py-1 text-[12px] rounded-sm bg-[#1F1D1A] text-[#FAF7F2] dark:bg-[#EDE7DD] dark:text-[#171513] cursor-pointer"
                              >
                                Simpan
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <p className="font-serif text-[17px] text-[#1F1D1A] dark:text-[#EDE7DD] truncate">
                              {item.name}
                            </p>
                            {item.caption && (
                              <p className="text-[12px] italic text-[#4B463F] dark:text-[#C7BEB2] mt-0.5 line-clamp-2">
                                {item.caption}
                              </p>
                            )}
                            <p className="mt-1 text-[11px] text-[#6E675D] dark:text-[#9D9387] tabular-nums">
                              {item.addedAt}
                              {item.approxBytes ? ` · ${formatByteSize(item.approxBytes)}` : ' · Tautan URL'}
                              {isHero ? ' · Foto Beranda' : ''}
                              {isAbout ? ' · Foto Tentang' : ''}
                            </p>
                          </div>
                        )}

                        <div className="pt-3 border-t border-[#E2DBD0]/80 dark:border-[#342F2A] flex flex-wrap items-center justify-between gap-2 text-[12px]">
                          <div className="flex flex-wrap items-center gap-3 text-[#5C4936] dark:text-[#C9B296]">
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateSettings({
                                  heroImage: item.src,
                                  heroImageAlt: item.caption || item.name,
                                });
                                setSettingsDraft((prev) => ({
                                  ...prev,
                                  heroImage: item.src,
                                  heroImageAlt: item.caption || item.name,
                                }));
                                showNotice('Gambar ditetapkan sebagai Foto Utama Beranda.');
                              }}
                              className="hover:underline underline-offset-4 cursor-pointer"
                            >
                              Ke Beranda
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateSettings({
                                  aboutImage: item.src,
                                  aboutImageCaption: item.caption || settings.aboutImageCaption,
                                });
                                setSettingsDraft((prev) => ({
                                  ...prev,
                                  aboutImage: item.src,
                                  aboutImageCaption: item.caption || prev.aboutImageCaption,
                                }));
                                showNotice('Gambar ditetapkan sebagai Foto Halaman Tentang.');
                              }}
                              className="hover:underline underline-offset-4 cursor-pointer"
                            >
                              Ke Tentang
                            </button>
                          </div>

                          <div className="flex items-center gap-2.5 text-[#6E675D] dark:text-[#9D9387]">
                            {!isEditing && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMediaId(item.id);
                                  setEditingMediaName(item.name);
                                  setEditingMediaCaption(item.caption || '');
                                }}
                                className="hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
                              >
                                Ubah
                              </button>
                            )}
                            {confirming ? (
                              <span className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteMediaItem(item.id);
                                    setConfirmDeleteId(null);
                                    showNotice('Gambar dihapus dari Pustaka Media.');
                                  }}
                                  className="px-2 py-0.5 rounded bg-[#7A3426] text-[#FAF7F2] text-[11px] cursor-pointer"
                                >
                                  Hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="cursor-pointer"
                                >
                                  Batal
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="hover:text-[#8A3B2B] dark:hover:text-[#E29A8B] cursor-pointer"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: CATATAN */}
      {activeTab === 'notes' && (
        <div className="pt-8 space-y-6 animate-page-settle">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#6E675D] dark:text-[#9D9387] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.6}
              />
              <input
                type="search"
                value={noteSearch}
                onChange={(e) => setNoteSearch(e.target.value)}
                placeholder="Cari catatan pendek…"
                className="w-full pl-10 pr-4 py-2 text-[14px] rounded-md bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
              />
            </div>

            <button
              type="button"
              onClick={handleStartNewNote}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-md border border-[#1F1D1A] dark:border-[#EDE7DD] text-[#1F1D1A] dark:text-[#EDE7DD] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Tambah Catatan</span>
            </button>
          </div>

          {noteFormOpen && (
            <form
              onSubmit={handleSubmitNote}
              className="p-6 bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] rounded-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-[20px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                  {editingNoteId ? 'Sunting Catatan' : 'Catatan Baru'}
                </h2>
                <div className="flex items-center gap-1 p-1 rounded-md bg-[#E8E0D3] dark:bg-[#2A2520] text-[13px]">
                  {NOTE_KINDS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setNoteDraft({ ...noteDraft, kind: item })}
                      className={`px-3 py-1 rounded cursor-pointer ${
                        noteDraft.kind === item
                          ? 'bg-[#FAF7F2] dark:bg-[#171513] text-[#1F1D1A] dark:text-[#EDE7DD] font-medium'
                          : 'text-[#6E675D] dark:text-[#9D9387]'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                value={noteDraft.content}
                onChange={(e) =>
                  setNoteDraft({ ...noteDraft, content: e.target.value })
                }
                placeholder="Isi pemikiran, kutipan, atau refleksi singkat…"
                className="w-full px-3.5 py-2.5 font-serif italic text-[17px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={noteDraft.source}
                  onChange={(e) =>
                    setNoteDraft({ ...noteDraft, source: e.target.value })
                  }
                  placeholder="Sumber (opsional)"
                  className="px-3.5 py-2 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />
                <input
                  type="text"
                  value={noteDraft.mood}
                  onChange={(e) =>
                    setNoteDraft({ ...noteDraft, mood: e.target.value })
                  }
                  placeholder="Suasana (opsional)"
                  className="px-3.5 py-2 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setNoteFormOpen(false);
                    setEditingNoteId(null);
                  }}
                  className="px-3 py-1.5 text-[13px] text-[#6E675D] dark:text-[#9D9387] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-[13px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] dark:bg-[#EDE7DD] dark:text-[#171513] cursor-pointer"
                >
                  {editingNoteId ? 'Simpan Perubahan' : 'Simpan Catatan'}
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-[#E2DBD0] dark:divide-[#342F2A] border-y border-[#E2DBD0] dark:border-[#342F2A]">
            {filteredNotes.map((note) => {
              const confirming = confirmDeleteId === note.id;
              return (
                <div
                  key={note.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] tabular-nums">
                      No. {note.numberLabel} · {note.kind} · {note.dateLabel}
                      {note.mood ? ` · ${note.mood}` : ''}
                    </p>
                    <p className="mt-1.5 font-serif italic text-[17px] leading-[1.6] text-[#1F1D1A] dark:text-[#EDE7DD] max-w-[65ch]">
                      “{note.content}”
                    </p>
                    {note.source && (
                      <p className="mt-1 text-[12px] text-[#5C4936] dark:text-[#C9B296]">
                        — {note.source}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-[13px] shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartEditNote(note)}
                      className="px-2.5 py-1 rounded border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] cursor-pointer"
                    >
                      Sunting
                    </button>
                    {confirming ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteNote(note.id);
                            setConfirmDeleteId(null);
                            showNotice('Catatan berhasil dihapus.');
                          }}
                          className="px-2.5 py-1 rounded bg-[#7A3426] text-[#FAF7F2] text-[12px] cursor-pointer"
                        >
                          Ya, Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[12px] text-[#6E675D] dark:text-[#9D9387] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(note.id)}
                        className="text-[#6E675D] dark:text-[#9D9387] hover:text-[#8A3B2B] dark:hover:text-[#E29A8B] cursor-pointer"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: RAK BACAAN */}
      {activeTab === 'readings' && (
        <div className="pt-8 space-y-6 animate-page-settle">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-[14px] text-[#4B463F] dark:text-[#C7BEB2]">
              Daftar buku ini tampil di halaman <span className="font-medium">Tentang</span>.
            </p>
            <button
              type="button"
              onClick={handleStartNewBook}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-md border border-[#1F1D1A] dark:border-[#EDE7DD] text-[#1F1D1A] dark:text-[#EDE7DD] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Tambah Buku</span>
            </button>
          </div>

          {bookFormOpen && (
            <form
              onSubmit={handleSubmitBook}
              className="p-6 bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] rounded-sm space-y-4"
            >
              <h2 className="font-serif text-[20px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                {editingBookId ? 'Sunting Buku' : 'Buku Baru'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={bookDraft.title}
                  onChange={(e) =>
                    setBookDraft({ ...bookDraft, title: e.target.value })
                  }
                  placeholder="Judul buku"
                  className="px-3.5 py-2 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />
                <input
                  type="text"
                  value={bookDraft.author}
                  onChange={(e) =>
                    setBookDraft({ ...bookDraft, author: e.target.value })
                  }
                  placeholder="Penulis"
                  className="px-3.5 py-2 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />
              </div>
              <input
                type="text"
                value={bookDraft.note}
                onChange={(e) =>
                  setBookDraft({ ...bookDraft, note: e.target.value })
                }
                placeholder="Catatan singkat mengapa buku ini berkesan"
                className="w-full px-3.5 py-2 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
              />
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setBookFormOpen(false);
                    setEditingBookId(null);
                  }}
                  className="px-3 py-1.5 text-[13px] text-[#6E675D] dark:text-[#9D9387] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-[13px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] dark:bg-[#EDE7DD] dark:text-[#171513] cursor-pointer"
                >
                  {editingBookId ? 'Simpan Perubahan' : 'Tambahkan Buku'}
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-[#E2DBD0] dark:divide-[#342F2A] border-y border-[#E2DBD0] dark:border-[#342F2A]">
            {readingBooks.map((book) => {
              const confirming = confirmDeleteId === book.id;
              return (
                <div
                  key={book.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-serif italic text-[20px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                      {book.title}
                    </h3>
                    <p className="text-[13px] text-[#5C4936] dark:text-[#C9B296]">
                      {book.author || 'Anonim'}
                    </p>
                    {book.note && (
                      <p className="mt-1 text-[13px] text-[#4B463F] dark:text-[#C7BEB2]">
                        {book.note}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-[13px] shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartEditBook(book)}
                      className="px-2.5 py-1 rounded border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] cursor-pointer"
                    >
                      Sunting
                    </button>
                    {confirming ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteBook(book.id);
                            setConfirmDeleteId(null);
                            showNotice('Buku dihapus dari rak bacaan.');
                          }}
                          className="px-2.5 py-1 rounded bg-[#7A3426] text-[#FAF7F2] text-[12px] cursor-pointer"
                        >
                          Ya, Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[12px] text-[#6E675D] dark:text-[#9D9387] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(book.id)}
                        className="text-[#6E675D] dark:text-[#9D9387] hover:text-[#8A3B2B] dark:hover:text-[#E29A8B] cursor-pointer"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: PESAN */}
      {activeTab === 'messages' && (
        <div className="pt-8 space-y-6 animate-page-settle">
          {messages.length === 0 ? (
            <div className="py-16 text-center border-y border-[#E2DBD0] dark:border-[#342F2A]">
              <p className="font-serif italic text-[20px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                Belum ada pesan masuk.
              </p>
              <p className="mt-2 text-[14px] text-[#6E675D] dark:text-[#9D9387]">
                Pesan yang dikirim melalui halaman Kontak akan muncul di sini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E2DBD0] dark:divide-[#342F2A] border-y border-[#E2DBD0] dark:border-[#342F2A]">
              {messages.map((msg) => {
                const confirming = confirmDeleteId === msg.id;
                return (
                  <div key={msg.id} className="py-6 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-[13px]">
                        <span
                          className={`font-serif text-[19px] ${
                            msg.read
                              ? 'text-[#4B463F] dark:text-[#C7BEB2]'
                              : 'font-medium text-[#1F1D1A] dark:text-[#EDE7DD]'
                          }`}
                        >
                          {msg.subject}
                        </span>
                        {!msg.read && (
                          <span className="text-[12px] text-[#5C4936] dark:text-[#C9B296]">
                            · Baru
                          </span>
                        )}
                      </div>
                      <span className="font-serif italic text-[13px] text-[#6E675D] dark:text-[#9D9387]">
                        {msg.sentAt}
                      </span>
                    </div>

                    <p className="text-[14px] leading-[1.75] text-[#4B463F] dark:text-[#C7BEB2] max-w-[68ch]">
                      {msg.message}
                    </p>

                    <div className="pt-1 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                      <span>
                        Dari {msg.name} · {msg.email}
                      </span>
                      <div className="flex items-center gap-4 text-[13px]">
                        <button
                          type="button"
                          onClick={() => onToggleMessageRead(msg.id)}
                          className="inline-flex items-center gap-1.5 hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
                        >
                          {msg.read ? (
                            <>
                              <Mail className="w-3.5 h-3.5" strokeWidth={1.6} />
                              <span>Tandai belum dibaca</span>
                            </>
                          ) : (
                            <>
                              <MailOpen className="w-3.5 h-3.5" strokeWidth={1.6} />
                              <span>Tandai sudah dibaca</span>
                            </>
                          )}
                        </button>
                        {confirming ? (
                          <span className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteMessage(msg.id);
                                setConfirmDeleteId(null);
                                showNotice('Pesan berhasil dihapus.');
                              }}
                              className="px-2 py-0.5 rounded bg-[#7A3426] text-[#FAF7F2] text-[12px] cursor-pointer"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[12px] cursor-pointer"
                            >
                              Batal
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(msg.id)}
                            className="hover:text-[#8A3B2B] dark:hover:text-[#E29A8B] cursor-pointer"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: SETELAN */}
      {activeTab === 'settings' && (
        <div className="pt-8 space-y-12 animate-page-settle max-w-3xl">
          <form onSubmit={handleSaveSettings} className="space-y-8">
            <section className="space-y-5 pb-8 border-b border-[#E2DBD0] dark:border-[#342F2A]">
              <h2 className="font-serif text-[22px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                Identitas Website
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="set-siteName"
                    className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                  >
                    Nama website
                  </label>
                  <input
                    id="set-siteName"
                    type="text"
                    value={settingsDraft.siteName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, siteName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-[14px] rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="set-ownerName"
                    className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                  >
                    Nama penulis / pengelola
                  </label>
                  <input
                    id="set-ownerName"
                    type="text"
                    value={settingsDraft.ownerName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, ownerName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-[14px] rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="set-tagline"
                  className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                >
                  Tagline
                </label>
                <input
                  id="set-tagline"
                  type="text"
                  value={settingsDraft.tagline}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 font-serif italic text-[16px] rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-eyebrow"
                  className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                >
                  Label pembuka di atas judul Beranda
                </label>
                <input
                  id="set-eyebrow"
                  type="text"
                  value={settingsDraft.heroEyebrow}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, heroEyebrow: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-[14px] rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-heroIntro"
                  className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                >
                  Deskripsi pembuka Beranda
                </label>
                <textarea
                  id="set-heroIntro"
                  rows={4}
                  value={settingsDraft.heroIntro}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, heroIntro: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-[14px] leading-[1.7] rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
                />
              </div>
            </section>

            {/* Pengaturan Media Gambar Situs */}
            <section className="space-y-6 pb-8 border-b border-[#E2DBD0] dark:border-[#342F2A]">
              <div>
                <h2 className="font-serif text-[22px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                  Media Gambar Website
                </h2>
                <p className="mt-1 text-[13px] text-[#6E675D] dark:text-[#9D9387]">
                  Atur foto utama di halaman Beranda dan halaman Tentang dengan
                  gambar pribadi Anda, tautan URL, atau koleksi yang tersimpan.
                </p>
              </div>

              {/* Hero Image Control */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start p-5 bg-[#F3EEE6]/70 dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] rounded-sm">
                <div className="sm:col-span-4">
                  <EditorialImage
                    src={settingsDraft.heroImage}
                    alt={settingsDraft.heroImageAlt}
                    fallbackTitle="Foto Beranda"
                    className="w-full aspect-[4/3] rounded-sm border border-[#E2DBD0] dark:border-[#342F2A]"
                  />
                </div>
                <div className="sm:col-span-8 space-y-3">
                  <p className="text-[14px] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
                    Foto Utama Beranda
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-sm bg-[#1F1D1A] text-[#FAF7F2] dark:bg-[#EDE7DD] dark:text-[#171513] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" strokeWidth={1.7} />
                      <span>Unggah foto</span>
                      <input
                        ref={heroUploadRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          void handleUploadSiteImage('hero', e.target.files?.[0]);
                          if (heroUploadRef.current) heroUploadRef.current.value = '';
                        }}
                        className="hidden"
                      />
                    </label>
                    <select
                      aria-label="Pilih foto Beranda dari koleksi"
                      value={settingsDraft.heroImage}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, heroImage: e.target.value })
                      }
                      className="px-3 py-1.5 text-[12px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] max-w-[220px]"
                    >
                      {mediaItems.map((m) => (
                        <option key={m.id} value={m.src}>
                          Media: {m.name}
                        </option>
                      ))}
                      {COVER_IMAGE_PRESETS.filter((p) => p.value).map((p) => (
                        <option key={p.label} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={settingsDraft.heroImageAlt}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        heroImageAlt: e.target.value,
                      })
                    }
                    placeholder="Deskripsi singkat foto Beranda"
                    className="w-full px-3 py-2 text-[13px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                  />
                </div>
              </div>

              {/* About Image Control */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start p-5 bg-[#F3EEE6]/70 dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] rounded-sm">
                <div className="sm:col-span-4">
                  <EditorialImage
                    src={settingsDraft.aboutImage}
                    alt={settingsDraft.aboutImageCaption}
                    fallbackTitle="Foto Tentang"
                    className="w-full aspect-[3/4] rounded-sm border border-[#E2DBD0] dark:border-[#342F2A]"
                  />
                </div>
                <div className="sm:col-span-8 space-y-3">
                  <p className="text-[14px] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
                    Foto Halaman Tentang
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-sm bg-[#1F1D1A] text-[#FAF7F2] dark:bg-[#EDE7DD] dark:text-[#171513] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" strokeWidth={1.7} />
                      <span>Unggah foto</span>
                      <input
                        ref={aboutUploadRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          void handleUploadSiteImage('about', e.target.files?.[0]);
                          if (aboutUploadRef.current) aboutUploadRef.current.value = '';
                        }}
                        className="hidden"
                      />
                    </label>
                    <select
                      aria-label="Pilih foto Tentang dari koleksi"
                      value={settingsDraft.aboutImage}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, aboutImage: e.target.value })
                      }
                      className="px-3 py-1.5 text-[12px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] max-w-[220px]"
                    >
                      {mediaItems.map((m) => (
                        <option key={m.id} value={m.src}>
                          Media: {m.name}
                        </option>
                      ))}
                      {COVER_IMAGE_PRESETS.filter((p) => p.value).map((p) => (
                        <option key={p.label} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={settingsDraft.aboutImageCaption}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        aboutImageCaption: e.target.value,
                      })
                    }
                    placeholder="Keterangan di bawah foto halaman Tentang"
                    className="w-full px-3 py-2 text-[13px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                  />
                </div>
              </div>
            </section>

            <section className="space-y-5 pb-8 border-b border-[#E2DBD0] dark:border-[#342F2A]">
              <h2 className="font-serif text-[22px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                Halaman Tentang, Kontak &amp; Footer
              </h2>

              <div>
                <label
                  htmlFor="set-aboutHeadline"
                  className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                >
                  Judul halaman Tentang
                </label>
                <input
                  id="set-aboutHeadline"
                  type="text"
                  value={settingsDraft.aboutHeadline}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      aboutHeadline: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-[14px] rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-aboutBody"
                  className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                >
                  Isi pengenalan halaman Tentang (pisahkan paragraf dengan baris kosong)
                </label>
                <textarea
                  id="set-aboutBody"
                  rows={6}
                  value={settingsDraft.aboutBody}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, aboutBody: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-[14px] leading-[1.7] rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="set-contactEmail"
                    className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                  >
                    Surel kontak publik
                  </label>
                  <input
                    id="set-contactEmail"
                    type="email"
                    value={settingsDraft.contactEmail}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        contactEmail: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 text-[14px] rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="set-replyNote"
                    className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                  >
                    Catatan waktu membalas
                  </label>
                  <input
                    id="set-replyNote"
                    type="text"
                    value={settingsDraft.contactReplyNote}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        contactReplyNote: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 text-[14px] rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="set-footerDesc"
                  className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                >
                  Deskripsi singkat di Footer
                </label>
                <input
                  id="set-footerDesc"
                  type="text"
                  value={settingsDraft.footerDescription}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      footerDescription: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-[14px] rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-footerClosing"
                  className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                >
                  Kalimat penutup Footer
                </label>
                <input
                  id="set-footerClosing"
                  type="text"
                  value={settingsDraft.footerClosing}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      footerClosing: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 font-serif italic text-[15px] rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                />
              </div>
            </section>

            <section className="space-y-4 pb-8 border-b border-[#E2DBD0] dark:border-[#342F2A]">
              <h2 className="font-serif text-[22px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                Tampilan Beranda &amp; Tema
              </h2>

              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <label
                    htmlFor="set-homeLatestCount"
                    className="block text-[12px] font-medium text-[#6E675D] dark:text-[#9D9387] mb-1.5"
                  >
                    Jumlah tulisan terbaru di Beranda
                  </label>
                  <input
                    id="set-homeLatestCount"
                    type="number"
                    min={1}
                    max={20}
                    value={settingsDraft.homeLatestCount}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        homeLatestCount: Number(e.target.value) || 5,
                      })
                    }
                    className="w-28 px-3 py-2 text-[14px] tabular-nums rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD]"
                  />
                </div>

                <div className="pt-5">
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="px-4 py-2 text-[13px] rounded-sm border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] hover:border-[#5C4936] dark:hover:border-[#C9B296] cursor-pointer"
                  >
                    Tema saat ini: {theme === 'light' ? 'Terang' : 'Gelap'} (Ganti)
                  </button>
                </div>
              </div>

              <div className="pt-2 space-y-2.5 text-[14px] text-[#4B463F] dark:text-[#C7BEB2]">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.showPopularSection}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        showPopularSection: e.target.checked,
                      })
                    }
                    className="accent-[#5C4936] dark:accent-[#C9B296] w-4 h-4 rounded"
                  />
                  <span>Tampilkan daftar Tulisan Populer di Beranda</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.showNotesPreview}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        showNotesPreview: e.target.checked,
                      })
                    }
                    className="accent-[#5C4936] dark:accent-[#C9B296] w-4 h-4 rounded"
                  />
                  <span>Tampilkan Potongan Catatan di Beranda</span>
                </label>
              </div>
            </section>

            <div>
              <button
                type="submit"
                className="px-6 py-2.5 text-[14px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] hover:bg-[#3A352F] dark:bg-[#EDE7DD] dark:text-[#171513] dark:hover:bg-[#DDD4C7] transition-colors cursor-pointer"
              >
                Simpan Setelan Website
              </button>
            </div>
          </form>

          {/* Cadangan & Pemulihan */}
          <section className="pt-8 border-t border-[#E2DBD0] dark:border-[#342F2A] space-y-5">
            <h2 className="font-serif text-[22px] text-[#1F1D1A] dark:text-[#EDE7DD]">
              Cadangan &amp; Pemulihan Data
            </h2>
            <p className="text-[14px] leading-[1.7] text-[#4B463F] dark:text-[#C7BEB2]">
              Unduh seluruh isi jurnal beserta media gambar pribadi sebagai
              berkas JSON untuk disimpan dengan aman, pulihkan dari cadangan
              lama, atau kembalikan ke isi bawaan awal.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-2 px-4 py-2 text-[13px] rounded-md border border-[#1F1D1A] dark:border-[#EDE7DD] text-[#1F1D1A] dark:text-[#EDE7DD] cursor-pointer"
              >
                <Download className="w-4 h-4" strokeWidth={1.6} />
                <span>Unduh Cadangan JSON</span>
              </button>

              <label className="inline-flex items-center gap-2 px-4 py-2 text-[13px] rounded-md border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] hover:border-[#5C4936] dark:hover:border-[#C9B296] cursor-pointer">
                <Upload className="w-4 h-4" strokeWidth={1.6} />
                <span>Impor Cadangan JSON</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>

              {confirmReset ? (
                <span className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAllData();
                      setConfirmReset(false);
                      showNotice('Seluruh data telah dikembalikan ke bawaan awal.');
                    }}
                    className="px-3.5 py-2 text-[13px] rounded-md bg-[#7A3426] text-[#FAF7F2] cursor-pointer"
                  >
                    Ya, Kembalikan Awal
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-[13px] text-[#6E675D] dark:text-[#9D9387] cursor-pointer"
                  >
                    Batal
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-[13px] text-[#8A3B2B] dark:text-[#E29A8B] hover:underline underline-offset-4 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={1.6} />
                  <span>Pulihkan Bawaan</span>
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
