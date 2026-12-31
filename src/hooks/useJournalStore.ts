import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ABOUT_READINGS,
  DEFAULT_SITE_SETTINGS,
  INITIAL_ARTICLES,
  INITIAL_NOTES,
} from '../data/seed';
import {
  Article,
  ContactMessage,
  MediaItem,
  Note,
  NoteKind,
  ReadingBook,
  SiteSettings,
  WritingDraft,
} from '../types';

const STORAGE_KEYS = {
  theme: 'ruang-kata-theme',
  bookmarks: 'ruang-kata-bookmarks',
  articles: 'ruang-kata-articles-v2',
  userArticles: 'ruang-kata-user-articles', // legacy migration
  deletedSeedIds: 'ruang-kata-deleted-articles', // legacy migration
  notes: 'ruang-kata-notes-v2',
  userNotes: 'ruang-kata-user-notes', // legacy migration
  deletedNoteIds: 'ruang-kata-deleted-notes', // legacy migration
  readings: 'ruang-kata-readings',
  media: 'sanubari-reka-media',
  settings: 'ruang-kata-settings-v3',
  views: 'ruang-kata-views',
  fontScale: 'ruang-kata-font-scale',
  messages: 'ruang-kata-messages',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function formatIndonesianDate(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64);
}

function estimateReadingTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 180));
  return `${minutes} menit baca`;
}

function loadInitialArticles(): Article[] {
  const v2 = safeRead<Article[] | null>(STORAGE_KEYS.articles, null);
  if (v2 && Array.isArray(v2)) return v2;

  const legacyUser = safeRead<Article[]>(STORAGE_KEYS.userArticles, []);
  const legacyDeleted = safeRead<string[]>(STORAGE_KEYS.deletedSeedIds, []);
  return [...legacyUser, ...INITIAL_ARTICLES].filter(
    (a) => !legacyDeleted.includes(a.id)
  );
}

function loadInitialNotes(): Note[] {
  const v2 = safeRead<Note[] | null>(STORAGE_KEYS.notes, null);
  if (v2 && Array.isArray(v2)) return v2;

  const legacyUser = safeRead<Note[]>(STORAGE_KEYS.userNotes, []);
  const legacyDeleted = safeRead<string[]>(STORAGE_KEYS.deletedNoteIds, []);
  return [...legacyUser, ...INITIAL_NOTES].filter(
    (n) => !legacyDeleted.includes(n.id)
  );
}

export interface BackupPayload {
  exportedAt: string;
  version: number;
  settings: SiteSettings;
  articles: Article[];
  notes: Note[];
  mediaItems?: MediaItem[];
  readings: ReadingBook[];
  bookmarks: string[];
  messages: ContactMessage[];
}

export function useJournalStore() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [settings, setSettings] = useState<SiteSettings>(() => {
    const saved = safeRead<Partial<SiteSettings>>(STORAGE_KEYS.settings, {});
    return { ...DEFAULT_SITE_SETTINGS, ...saved };
  });

  const [allArticles, setAllArticles] = useState<Article[]>(loadInitialArticles);
  const [allNotes, setAllNotes] = useState<Note[]>(loadInitialNotes);
  const [readingBooks, setReadingBooks] = useState<ReadingBook[]>(() =>
    safeRead<ReadingBook[]>(STORAGE_KEYS.readings, ABOUT_READINGS)
  );

  const [mediaItems, setMediaItems] = useState<MediaItem[]>(() =>
    safeRead<MediaItem[]>(STORAGE_KEYS.media, [])
  );

  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    safeRead<string[]>(STORAGE_KEYS.bookmarks, [])
  );

  const [viewCounts, setViewCounts] = useState<Record<string, number>>(() =>
    safeRead<Record<string, number>>(STORAGE_KEYS.views, {})
  );

  const [fontScale, setFontScale] = useState<number>(() => {
    const val = safeRead<number>(STORAGE_KEYS.fontScale, 1);
    return Math.min(1.25, Math.max(0.9, val));
  });

  const [messages, setMessages] = useState<ContactMessage[]>(() =>
    safeRead<ContactMessage[]>(STORAGE_KEYS.messages, [])
  );

  // Sync theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Sync document title with live site settings
  useEffect(() => {
    document.title = `${settings.siteName} — ${settings.tagline}`;
  }, [settings.siteName, settings.tagline]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.articles, allArticles);
  }, [allArticles]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.notes, allNotes);
  }, [allNotes]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.readings, readingBooks);
  }, [readingBooks]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.media, mediaItems);
  }, [mediaItems]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.bookmarks, bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.views, viewCounts);
  }, [viewCounts]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.fontScale, fontScale);
  }, [fontScale]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.messages, messages);
  }, [messages]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const updateSettings = useCallback((patch: Partial<SiteSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  }, []);

  const recordView = useCallback((id: string) => {
    setViewCounts((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) + 1,
    }));
  }, []);

  const articles = useMemo(() => {
    return [...allArticles].sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
  }, [allArticles]);

  const getArticleViews = useCallback(
    (article: Article) => article.baseViews + (viewCounts[article.id] ?? 0),
    [viewCounts]
  );

  const popularArticles = useMemo(() => {
    return [...articles]
      .sort((a, b) => getArticleViews(b) - getArticleViews(a))
      .slice(0, 4);
  }, [articles, getArticleViews]);

  const notes = useMemo(() => {
    return [...allNotes].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [allNotes]);

  const saveArticle = useCallback(
    (draft: WritingDraft, editingId?: string): Article => {
      const now = new Date();
      const isoDate = now.toISOString().slice(0, 10);
      const paragraphs = draft.body
        .split(/\n{2,}|\r\n\r\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      const tags = draft.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const trimmedCover = draft.coverImage.trim() || undefined;
      const trimmedCaption = draft.coverCaption.trim() || undefined;

      if (editingId) {
        let updatedResult: Article | null = null;
        setAllArticles((prev) =>
          prev.map((item) => {
            if (item.id === editingId) {
              const updated: Article = {
                ...item,
                title: draft.title.trim(),
                slug: slugify(draft.title) || item.slug,
                category: draft.category,
                summary: draft.summary.trim(),
                paragraphs: paragraphs.length ? paragraphs : [draft.body.trim()],
                pullQuote: draft.pullQuote.trim() || undefined,
                tags,
                coverImage: trimmedCover,
                coverCaption: trimmedCaption,
                featured: draft.featured || draft.isLead,
                isLead: draft.isLead,
                readingTime: estimateReadingTime(draft.body),
              };
              updatedResult = updated;
              return updated;
            }
            if (draft.isLead && item.isLead) {
              return { ...item, isLead: false };
            }
            return item;
          })
        );
        if (updatedResult) return updatedResult;
      }

      const newArticle: Article = {
        id: `art-${Date.now()}`,
        slug: slugify(draft.title) || `tulisan-${Date.now()}`,
        title: draft.title.trim(),
        category: draft.category,
        publishedAt: isoDate,
        dateLabel: formatIndonesianDate(now),
        readingTime: estimateReadingTime(draft.body),
        summary: draft.summary.trim(),
        paragraphs: paragraphs.length ? paragraphs : [draft.body.trim()],
        pullQuote: draft.pullQuote.trim() || undefined,
        tags,
        coverImage: trimmedCover,
        coverCaption: trimmedCaption,
        featured: draft.featured || draft.isLead,
        isLead: draft.isLead,
        baseViews: 1,
        isUserCreated: true,
      };

      setAllArticles((prev) => [
        newArticle,
        ...prev.map((item) =>
          draft.isLead && item.isLead ? { ...item, isLead: false } : item
        ),
      ]);
      return newArticle;
    },
    []
  );

  const toggleArticleFeatured = useCallback((id: string) => {
    setAllArticles((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              featured: !item.featured,
              isLead: !item.featured ? item.isLead : false,
            }
          : item
      )
    );
  }, []);

  const setLeadArticle = useCallback((id: string) => {
    setAllArticles((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, isLead: true, featured: true }
          : { ...item, isLead: false }
      )
    );
  }, []);

  const deleteArticle = useCallback((id: string) => {
    setAllArticles((prev) => prev.filter((a) => a.id !== id));
    setBookmarks((prev) => prev.filter((item) => item !== id));
  }, []);

  const addNote = useCallback(
    (payload: { kind: NoteKind; content: string; source?: string; mood?: string }) => {
      const now = new Date();
      const nextNum = String(allNotes.length + 1).padStart(2, '0');
      const note: Note = {
        id: `note-${Date.now()}`,
        numberLabel: nextNum,
        kind: payload.kind,
        content: payload.content.trim(),
        source: payload.source?.trim() || undefined,
        mood: payload.mood?.trim() || undefined,
        dateLabel: formatIndonesianDate(now),
        createdAt: now.toISOString(),
        isUserCreated: true,
      };
      setAllNotes((prev) => [note, ...prev]);
      return note;
    },
    [allNotes.length]
  );

  const updateNote = useCallback(
    (
      id: string,
      payload: { kind: NoteKind; content: string; source?: string; mood?: string }
    ) => {
      setAllNotes((prev) =>
        prev.map((note) =>
          note.id === id
            ? {
                ...note,
                kind: payload.kind,
                content: payload.content.trim(),
                source: payload.source?.trim() || undefined,
                mood: payload.mood?.trim() || undefined,
              }
            : note
        )
      );
    },
    []
  );

  const deleteNote = useCallback((id: string) => {
    setAllNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const addReadingBook = useCallback(
    (payload: { title: string; author: string; note: string }) => {
      const book: ReadingBook = {
        id: `book-${Date.now()}`,
        title: payload.title.trim(),
        author: payload.author.trim(),
        note: payload.note.trim(),
      };
      setReadingBooks((prev) => [book, ...prev]);
    },
    []
  );

  const updateReadingBook = useCallback(
    (id: string, payload: { title: string; author: string; note: string }) => {
      setReadingBooks((prev) =>
        prev.map((book) =>
          book.id === id
            ? {
                ...book,
                title: payload.title.trim(),
                author: payload.author.trim(),
                note: payload.note.trim(),
              }
            : book
        )
      );
    },
    []
  );

  const deleteReadingBook = useCallback((id: string) => {
    setReadingBooks((prev) => prev.filter((book) => book.id !== id));
  }, []);

  const addMediaItem = useCallback(
    (payload: {
      name: string;
      src: string;
      caption?: string;
      isUrl?: boolean;
      approxBytes?: number;
    }): { ok: boolean; item?: MediaItem; error?: string } => {
      const now = new Date();
      const item: MediaItem = {
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: payload.name.trim() || 'Gambar pribadi',
        src: payload.src.trim(),
        caption: payload.caption?.trim() || undefined,
        addedAt: formatIndonesianDate(now),
        isUrl: payload.isUrl,
        approxBytes: payload.approxBytes,
      };
      const next = [item, ...mediaItems];
      const saved = safeWrite(STORAGE_KEYS.media, next);
      if (!saved) {
        return {
          ok: false,
          error:
            'Ruang penyimpanan peramban penuh. Hapus beberapa gambar lama atau gunakan tautan URL gambar.',
        };
      }
      setMediaItems(next);
      return { ok: true, item };
    },
    [mediaItems]
  );

  const updateMediaItem = useCallback(
    (id: string, patch: { name?: string; caption?: string }) => {
      setMediaItems((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                name: patch.name !== undefined ? patch.name.trim() || m.name : m.name,
                caption:
                  patch.caption !== undefined
                    ? patch.caption.trim() || undefined
                    : m.caption,
              }
            : m
        )
      );
    },
    []
  );

  const deleteMediaItem = useCallback((id: string) => {
    setMediaItems((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const addMessage = useCallback(
    (payload: { name: string; email: string; subject: string; message: string }) => {
      const now = new Date();
      const newMessage: ContactMessage = {
        id: `msg-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim(),
        subject: payload.subject.trim() || `Sapaan dari ${settings.siteName}`,
        message: payload.message.trim(),
        sentAt: formatIndonesianDate(now),
        read: false,
      };
      setMessages((prev) => [newMessage, ...prev]);
      return newMessage;
    },
    [settings.siteName]
  );

  const toggleMessageRead = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, read: !m.read } : m))
    );
  }, []);

  const deleteMessage = useCallback((id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const adjustFontScale = useCallback((delta: number) => {
    setFontScale((prev) => {
      const next = Math.round((prev + delta) * 100) / 100;
      return Math.min(1.25, Math.max(0.9, next));
    });
  }, []);

  const buildBackup = useCallback((): BackupPayload => {
    return {
      exportedAt: new Date().toISOString(),
      version: 2,
      settings,
      articles: allArticles,
      notes: allNotes,
      mediaItems,
      readings: readingBooks,
      bookmarks,
      messages,
    };
  }, [settings, allArticles, allNotes, mediaItems, readingBooks, bookmarks, messages]);

  const importBackup = useCallback((rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<BackupPayload>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Format berkas tidak valid.' };
      }
      if (parsed.settings && typeof parsed.settings === 'object') {
        setSettings({ ...DEFAULT_SITE_SETTINGS, ...parsed.settings });
      }
      if (Array.isArray(parsed.articles)) {
        setAllArticles(parsed.articles);
      }
      if (Array.isArray(parsed.notes)) {
        setAllNotes(parsed.notes);
      }
      if (Array.isArray(parsed.mediaItems)) {
        setMediaItems(parsed.mediaItems);
      }
      if (Array.isArray(parsed.readings)) {
        setReadingBooks(parsed.readings);
      }
      if (Array.isArray(parsed.bookmarks)) {
        setBookmarks(parsed.bookmarks);
      }
      if (Array.isArray(parsed.messages)) {
        setMessages(parsed.messages);
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Berkas JSON tidak dapat dibaca.' };
    }
  }, []);

  const resetAllData = useCallback(() => {
    setSettings(DEFAULT_SITE_SETTINGS);
    setAllArticles(INITIAL_ARTICLES);
    setAllNotes(INITIAL_NOTES);
    setMediaItems([]);
    setReadingBooks(ABOUT_READINGS);
    setBookmarks([]);
    setViewCounts({});
    setMessages([]);
    setFontScale(1);
  }, []);

  return {
    theme,
    toggleTheme,
    settings,
    updateSettings,
    articles,
    popularArticles,
    getArticleViews,
    notes,
    mediaItems,
    addMediaItem,
    updateMediaItem,
    deleteMediaItem,
    readingBooks,
    addReadingBook,
    updateReadingBook,
    deleteReadingBook,
    bookmarks,
    toggleBookmark,
    recordView,
    saveArticle,
    toggleArticleFeatured,
    setLeadArticle,
    deleteArticle,
    addNote,
    updateNote,
    deleteNote,
    fontScale,
    adjustFontScale,
    messages,
    addMessage,
    toggleMessageRead,
    deleteMessage,
    buildBackup,
    importBackup,
    resetAllData,
  };
}
