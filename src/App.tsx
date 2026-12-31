/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useMemo, useState } from 'react';
import { AboutView } from './components/AboutView';
import { AdminView } from './components/AdminView';
import { ArticleReader } from './components/ArticleReader';
import { ContactView } from './components/ContactView';
import { EditorModal } from './components/EditorModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { NotesView } from './components/NotesView';
import { WritingView } from './components/WritingView';
import { useJournalStore } from './hooks/useJournalStore';
import { Article, Category, PageRoute, WritingDraft } from './types';

export default function App() {
  const store = useJournalStore();

  const [currentRoute, setCurrentRoute] = useState<PageRoute>('home');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);

  // Writing archive filters
  const [selectedCategory, setSelectedCategory] = useState<Category | 'Semua'>('Semua');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'terbaru' | 'populer'>('terbaru');

  // Editor modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);

  const unreadMessageCount = useMemo(
    () => store.messages.filter((m) => !m.read).length,
    [store.messages]
  );

  const navigate = useCallback(
    (
      route: PageRoute,
      options?: {
        category?: Category | 'Semua';
        tag?: string | null;
        savedOnly?: boolean;
      }
    ) => {
      setActiveArticleId(null);
      setCurrentRoute(route);
      if (route === 'writing') {
        if (options?.category !== undefined) setSelectedCategory(options.category);
        if (options?.tag !== undefined) setSelectedTag(options.tag);
        if (options?.savedOnly !== undefined) {
          setSavedOnly(options.savedOnly);
        } else {
          setSavedOnly(false);
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const openArticle = useCallback(
    (id: string) => {
      store.recordView(id);
      setActiveArticleId(id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [store]
  );

  const openNewEditor = useCallback(() => {
    setEditingArticle(null);
    setEditorOpen(true);
  }, []);

  const openEditEditor = useCallback((article: Article) => {
    setEditingArticle(article);
    setEditorOpen(true);
  }, []);

  const handleSaveArticle = useCallback(
    (draft: WritingDraft, editingId?: string) => {
      const saved = store.saveArticle(draft, editingId);
      if (currentRoute !== 'admin') {
        setCurrentRoute('writing');
        setActiveArticleId(saved.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [store, currentRoute]
  );

  const resetWritingFilters = useCallback(() => {
    setSelectedCategory('Semua');
    setSelectedTag(null);
    setSearchQuery('');
    setSavedOnly(false);
    setSortBy('terbaru');
  }, []);

  const activeArticle = activeArticleId
    ? store.articles.find((a) => a.id === activeArticleId) || null
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] dark:bg-[#171513] text-[#1F1D1A] dark:text-[#EDE7DD] transition-colors">
      <Header
        siteName={store.settings.siteName}
        currentRoute={currentRoute}
        onNavigate={navigate}
        theme={store.theme}
        onToggleTheme={store.toggleTheme}
        bookmarkCount={store.bookmarks.length}
        unreadMessageCount={unreadMessageCount}
        onOpenEditor={openNewEditor}
      />

      <main className="flex-1">
        {activeArticle ? (
          <ArticleReader
            article={activeArticle}
            allArticles={store.articles}
            views={store.getArticleViews(activeArticle)}
            isBookmarked={store.bookmarks.includes(activeArticle.id)}
            fontScale={store.fontScale}
            onAdjustFontScale={store.adjustFontScale}
            onToggleBookmark={store.toggleBookmark}
            onBack={() => {
              setActiveArticleId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectArticle={openArticle}
            onSelectCategory={(cat) => navigate('writing', { category: cat, tag: null })}
            onSelectTag={(tag) => navigate('writing', { category: 'Semua', tag })}
            onEditArticle={openEditEditor}
            onDeleteArticle={store.deleteArticle}
          />
        ) : currentRoute === 'home' ? (
          <HomeView
            settings={store.settings}
            articles={store.articles}
            popularArticles={store.popularArticles}
            notes={store.notes}
            bookmarks={store.bookmarks}
            getArticleViews={store.getArticleViews}
            onToggleBookmark={store.toggleBookmark}
            onSelectArticle={openArticle}
            onNavigate={navigate}
          />
        ) : currentRoute === 'writing' ? (
          <WritingView
            articles={store.articles}
            bookmarks={store.bookmarks}
            getArticleViews={store.getArticleViews}
            selectedCategory={selectedCategory}
            selectedTag={selectedTag}
            searchQuery={searchQuery}
            savedOnly={savedOnly}
            sortBy={sortBy}
            onChangeCategory={setSelectedCategory}
            onChangeTag={setSelectedTag}
            onChangeSearch={setSearchQuery}
            onToggleSavedOnly={() => setSavedOnly((prev) => !prev)}
            onChangeSort={setSortBy}
            onToggleBookmark={store.toggleBookmark}
            onSelectArticle={openArticle}
            onEditArticle={openEditEditor}
            onDeleteArticle={store.deleteArticle}
            onOpenEditor={openNewEditor}
            onResetFilters={resetWritingFilters}
          />
        ) : currentRoute === 'notes' ? (
          <NotesView
            notes={store.notes}
            onAddNote={store.addNote}
            onDeleteNote={store.deleteNote}
          />
        ) : currentRoute === 'about' ? (
          <AboutView
            settings={store.settings}
            readingBooks={store.readingBooks}
            onNavigate={navigate}
            articleCount={store.articles.length}
            noteCount={store.notes.length}
          />
        ) : currentRoute === 'contact' ? (
          <ContactView
            settings={store.settings}
            messages={store.messages}
            onSendMessage={store.addMessage}
          />
        ) : (
          <AdminView
            settings={store.settings}
            articles={store.articles}
            notes={store.notes}
            mediaItems={store.mediaItems}
            readingBooks={store.readingBooks}
            messages={store.messages}
            theme={store.theme}
            getArticleViews={store.getArticleViews}
            onUpdateSettings={store.updateSettings}
            onToggleTheme={store.toggleTheme}
            onOpenNewArticle={openNewEditor}
            onEditArticle={openEditEditor}
            onDeleteArticle={store.deleteArticle}
            onToggleArticleFeatured={store.toggleArticleFeatured}
            onSetLeadArticle={store.setLeadArticle}
            onViewArticle={openArticle}
            onAddNote={store.addNote}
            onUpdateNote={store.updateNote}
            onDeleteNote={store.deleteNote}
            onAddMediaItem={store.addMediaItem}
            onUpdateMediaItem={store.updateMediaItem}
            onDeleteMediaItem={store.deleteMediaItem}
            onAddBook={store.addReadingBook}
            onUpdateBook={store.updateReadingBook}
            onDeleteBook={store.deleteReadingBook}
            onToggleMessageRead={store.toggleMessageRead}
            onDeleteMessage={store.deleteMessage}
            onBuildBackup={store.buildBackup}
            onImportBackup={store.importBackup}
            onResetAllData={store.resetAllData}
            onBackToSite={() => navigate('home')}
          />
        )}
      </main>

      <Footer
        settings={store.settings}
        onNavigate={navigate}
        theme={store.theme}
        onToggleTheme={store.toggleTheme}
        bookmarkCount={store.bookmarks.length}
      />

      <EditorModal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleSaveArticle}
        editingArticle={editingArticle}
        mediaItems={store.mediaItems}
        onAddMediaItem={store.addMediaItem}
      />
    </div>
  );
}
