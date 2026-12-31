import { useCallback, useEffect, useMemo, useState } from 'react';
import { INITIAL_ARTICLES, INITIAL_NOTES } from '../data/seed';
import {
  Article,
  ContactMessage,
  Note,
  NoteKind,
  WritingDraft,
} from '../types';

const STORAGE_KEYS = {
  theme: 'ruang-kata-theme',
  bookmarks: 'ruang-kata-bookmarks',
  userArticles: 'ruang-kata-user-articles',
  deletedSeedIds: 'ruang-kata-deleted-articles',
  userNotes: 'ruang-kata-user-notes',
  deletedNoteIds: 'ruang-kata-deleted-notes',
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

function safeWrite<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors gracefully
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

export function useJournalStore() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    safeRead<string[]>(STORAGE_KEYS.bookmarks, [])
  );

  const [userArticles, setUserArticles] = useState<Article[]>(() =>
    safeRead<Article[]>(STORAGE_KEYS.userArticles, [])
  );

  const [deletedArticleIds, setDeletedArticleIds] = useState<string[]>(() =>
    safeRead<string[]>(STORAGE_KEYS.deletedSeedIds, [])
  );

  const [userNotes, setUserNotes] = useState<Note[]>(() =>
    safeRead<Note[]>(STORAGE_KEYS.userNotes, [])
  );

  const [deletedNoteIds, setDeletedNoteIds] = useState<string[]>(() =>
    safeRead<string[]>(STORAGE_KEYS.deletedNoteIds, [])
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

  useEffect(() => {
    safeWrite(STORAGE_KEYS.bookmarks, bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.userArticles, userArticles);
  }, [userArticles]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.deletedSeedIds, deletedArticleIds);
  }, [deletedArticleIds]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.userNotes, userNotes);
  }, [userNotes]);

  useEffect(() => {
    safeWrite(STORAGE_KEYS.deletedNoteIds, deletedNoteIds);
  }, [deletedNoteIds]);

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
    const merged = [...userArticles, ...INITIAL_ARTICLES].filter(
      (a) => !deletedArticleIds.includes(a.id)
    );
    return merged.sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
  }, [userArticles, deletedArticleIds]);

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
    const combined = [...userNotes, ...INITIAL_NOTES].filter(
      (n) => !deletedNoteIds.includes(n.id)
    );
    return combined.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [userNotes, deletedNoteIds]);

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

      if (editingId) {
        const existingUser = userArticles.find((a) => a.id === editingId);
        if (existingUser) {
          const updated: Article = {
            ...existingUser,
            title: draft.title.trim(),
            slug: slugify(draft.title) || existingUser.slug,
            category: draft.category,
            summary: draft.summary.trim(),
            paragraphs: paragraphs.length ? paragraphs : [draft.body.trim()],
            pullQuote: draft.pullQuote.trim() || undefined,
            tags,
            readingTime: estimateReadingTime(draft.body),
          };
          setUserArticles((prev) =>
            prev.map((item) => (item.id === editingId ? updated : item))
          );
          return updated;
        }
      }

      const newArticle: Article = {
        id: `user-${Date.now()}`,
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
        baseViews: 1,
        isUserCreated: true,
      };

      setUserArticles((prev) => [newArticle, ...prev]);
      return newArticle;
    },
    [userArticles]
  );

  const deleteArticle = useCallback((id: string) => {
    setUserArticles((prev) => prev.filter((a) => a.id !== id));
    setDeletedArticleIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setBookmarks((prev) => prev.filter((item) => item !== id));
  }, []);

  const addNote = useCallback(
    (payload: { kind: NoteKind; content: string; source?: string; mood?: string }) => {
      const now = new Date();
      const nextNum = String(notes.length + 1).padStart(2, '0');
      const note: Note = {
        id: `note-user-${Date.now()}`,
        numberLabel: nextNum,
        kind: payload.kind,
        content: payload.content.trim(),
        source: payload.source?.trim() || undefined,
        mood: payload.mood?.trim() || undefined,
        dateLabel: formatIndonesianDate(now),
        createdAt: now.toISOString(),
        isUserCreated: true,
      };
      setUserNotes((prev) => [note, ...prev]);
      return note;
    },
    [notes.length]
  );

  const deleteNote = useCallback((id: string) => {
    setUserNotes((prev) => prev.filter((n) => n.id !== id));
    setDeletedNoteIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const addMessage = useCallback(
    (payload: { name: string; email: string; subject: string; message: string }) => {
      const now = new Date();
      const newMessage: ContactMessage = {
        id: `msg-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim(),
        subject: payload.subject.trim() || 'Sapaan dari Ruang Kata',
        message: payload.message.trim(),
        sentAt: formatIndonesianDate(now),
      };
      setMessages((prev) => [newMessage, ...prev]);
      return newMessage;
    },
    []
  );

  const adjustFontScale = useCallback((delta: number) => {
    setFontScale((prev) => {
      const next = Math.round((prev + delta) * 100) / 100;
      return Math.min(1.25, Math.max(0.9, next));
    });
  }, []);

  return {
    theme,
    toggleTheme,
    articles,
    popularArticles,
    getArticleViews,
    notes,
    bookmarks,
    toggleBookmark,
    recordView,
    saveArticle,
    deleteArticle,
    addNote,
    deleteNote,
    fontScale,
    adjustFontScale,
    messages,
    addMessage,
  };
}
