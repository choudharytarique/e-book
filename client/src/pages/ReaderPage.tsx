import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark as BookmarkIcon, Trash2, ChevronLeft, ChevronRight, Palette } from 'lucide-react';
import { api, getToken } from '../services/api';
import { Bookmark, LibraryBook } from '../types';
import { useStore } from '../context/StoreContext';

export function ReaderPage() {
  const { bookId } = useParams();
  const id = Number(bookId);
  const navigate = useNavigate();
  const { showToast } = useStore();

  const [book, setBook] = useState<LibraryBook | null>(null);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [theme, setTheme] = useState<'midnight' | 'dark' | 'sepia'>('midnight');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl = '';
    async function init() {
      try {
        const [libRes, bmRes] = await Promise.all([api.getLibrary(), api.getBookmarks(id)]);
        const found = (libRes.books || []).find((b: LibraryBook) => b.id === id);
        if (!found) {
          setError('You do not own this eBook.');
          return;
        }
        setBook(found);
        setPage(found.last_page || 1);
        setBookmarks(bmRes.bookmarks || []);

        const token = getToken();
        const resp = await fetch(api.getStreamUrl(id), {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          credentials: 'include',
        });
        if (!resp.ok) throw new Error('Unable to stream protected eBook.');
        const blob = await resp.blob();
        objectUrl = URL.createObjectURL(blob);
        setPdfBlobUrl(objectUrl);
      } catch (err: any) {
        setError(err.message || 'Failed to open reader.');
      }
    }
    init();
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  const updatePage = async (nextPage: number) => {
    if (!book) return;
    const clamped = Math.max(1, Math.min(book.page_count || 500, nextPage));
    setPage(clamped);
    await api.saveProgress(book.id, clamped, book.page_count || 100).catch(() => {});
  };

  const handleAddBookmark = async () => {
    const note = window.prompt(`Bookmark note for Page ${page}:`, `Page ${page}`);
    if (note === null) return;
    const bm = await api.addBookmark(id, page, note);
    setBookmarks((prev) => [...prev, bm]);
    showToast(`Bookmarked page ${page}`, 'success');
  };

  const handleDeleteBookmark = async (bmId: number) => {
    await api.deleteBookmark(id, bmId);
    setBookmarks((prev) => prev.filter((b) => b.id !== bmId));
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[#040208] flex items-center justify-center p-6">
        <div className="glass-card rounded-3xl p-8 text-center max-w-md space-y-4">
          <p className="text-rose-300">{error}</p>
          <button onClick={() => navigate('/library')} className="px-6 py-3 rounded-xl neon-btn text-sm text-white">
            Back to My Library
          </button>
        </div>
      </div>
    );
  }

  const bgClass =
    theme === 'sepia' ? 'bg-[#f4ecd8] text-slate-900' : theme === 'dark' ? 'bg-black text-white' : 'bg-[#090612] text-white';

  return (
    <div className={`min-h-screen flex flex-col ${bgClass}`}>
      {/* Reader Top Toolbar */}
      <header className="h-14 px-4 glass-nav border-b flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={() => navigate('/library')} className="p-2 rounded-xl bg-white/10 text-white">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display font-semibold text-sm text-white truncate">{book?.title || 'Loading...'}</h1>
            <p className="text-[11px] text-slate-400">Page {page} of {book?.page_count || '—'}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTheme((t) => (t === 'midnight' ? 'dark' : t === 'dark' ? 'sepia' : 'midnight'))}
            className="p-2 rounded-xl bg-white/10 text-white"
            title="Switch Reader Theme"
          >
            <Palette className="w-4 h-4" />
          </button>
          <button
            onClick={handleAddBookmark}
            className="px-3 py-1.5 rounded-xl bg-purple-500/30 border border-purple-400/40 text-xs text-white flex items-center gap-1"
          >
            <BookmarkIcon className="w-3.5 h-3.5" /> Save
          </button>
          <button
            onClick={() => setShowBookmarks((s) => !s)}
            className="px-3 py-1.5 rounded-xl bg-white/10 text-xs text-white"
          >
            Bookmarks ({bookmarks.length})
          </button>
        </div>
      </header>

      {/* Main Reader Area */}
      <div className="flex-1 flex relative overflow-hidden">
        {pdfBlobUrl ? (
          <iframe
            key={page}
            src={`${pdfBlobUrl}#page=${page}`}
            title={book?.title || 'eBook Reader'}
            className="w-full h-[calc(100vh-7rem)] border-0"
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
            Decrypting & streaming your protected eBook...
          </div>
        )}

        {showBookmarks && (
          <aside className="w-72 glass-nav border-l p-4 space-y-3 overflow-y-auto absolute right-0 inset-y-0 z-20">
            <h3 className="font-display font-semibold text-sm text-white">Saved Bookmarks</h3>
            {bookmarks.length === 0 ? (
              <p className="text-xs text-slate-400">No bookmarks yet.</p>
            ) : (
              bookmarks.map((bm) => (
                <div key={bm.id} className="rounded-xl bg-white/5 p-3 flex items-center justify-between gap-2">
                  <button onClick={() => updatePage(bm.page_number)} className="text-left flex-1">
                    <p className="text-xs font-semibold text-cyan-300">Page {bm.page_number}</p>
                    <p className="text-xs text-slate-300 truncate">{bm.note}</p>
                  </button>
                  <button onClick={() => handleDeleteBookmark(bm.id)} className="text-slate-400 hover:text-rose-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </aside>
        )}
      </div>

      {/* Bottom Page Progress Controls */}
      <footer className="h-14 px-4 glass-nav border-t flex items-center justify-between gap-4">
        <button
          onClick={() => updatePage(page - 1)}
          disabled={page <= 1}
          className="px-3 py-1.5 rounded-xl bg-white/10 text-xs text-white flex items-center gap-1 disabled:opacity-40"
        >
          <ChevronLeft className="w-4 h-4" /> Prev
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span>Go to page:</span>
          <input
            type="number"
            min={1}
            max={book?.page_count || 500}
            value={page}
            onChange={(e) => updatePage(Number(e.target.value))}
            className="w-16 px-2 py-1 rounded-lg bg-white/10 text-center text-white"
          />
        </div>

        <button
          onClick={() => updatePage(page + 1)}
          className="px-3 py-1.5 rounded-xl bg-white/10 text-xs text-white flex items-center gap-1"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
}
