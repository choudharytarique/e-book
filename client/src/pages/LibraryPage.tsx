import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Download, Folder, Lock } from 'lucide-react';
import { api } from '../services/api';
import { LibraryBook } from '../types';
import { BookCoverArt } from '../components/books/BookCoverArt';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function LibraryPage() {
  const { user } = useAuth();
  const { showToast } = useStore();
  const [books, setBooks] = useState<LibraryBook[]>([]);
  const [shelves, setShelves] = useState<string[]>(['All Books']);
  const [activeShelf, setActiveShelf] = useState('All Books');

  const load = () => {
    if (!user) return;
    api.getLibrary(activeShelf).then((res) => {
      setBooks(res.books || []);
      setShelves(res.shelves || ['All Books']);
    });
  };

  useEffect(() => {
    load();
  }, [user, activeShelf]);

  const handleMoveShelf = async (bookId: number) => {
    const shelfName = window.prompt('Enter shelf name (e.g., Favorites, Tech, Reading Now):');
    if (!shelfName) return;
    await api.updateShelf(bookId, shelfName);
    showToast(`Moved to "${shelfName}"`, 'success');
    load();
  };

  if (!user) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-md mx-auto space-y-4">
        <Lock className="w-10 h-10 text-purple-300 mx-auto" />
        <h2 className="font-display text-xl font-bold text-white">Sign in to access My Library</h2>
        <Link to="/auth" className="inline-block px-6 py-3 rounded-xl neon-btn text-sm font-semibold text-white">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">My Library</h1>
          <p className="text-xs sm:text-sm text-slate-400">Your unlocked eBooks, reading progress, and shelves.</p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {shelves.map((shelf) => (
            <button
              key={shelf}
              onClick={() => setActiveShelf(shelf)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium shrink-0 ${
                activeShelf === shelf
                  ? 'bg-purple-500/30 border border-purple-400/50 text-white'
                  : 'glass-card text-slate-300'
              }`}
            >
              {shelf}
            </button>
          ))}
        </div>
      </div>

      {books.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center space-y-4">
          <p className="text-slate-400">No eBooks in your library yet.</p>
          <Link to="/explore" className="inline-block px-6 py-3 rounded-xl neon-btn text-sm font-semibold text-white">
            Discover eBooks
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {books.map((b) => (
            <div key={b.id} className="glass-card rounded-2xl p-4 flex gap-4">
              <div className="w-24 shrink-0">
                <BookCoverArt book={b} />
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono text-cyan-300">{b.shelf_name}</span>
                  <h3 className="font-display font-bold text-white truncate">{b.title}</h3>
                  <p className="text-xs text-slate-400 truncate">{b.author_name}</p>

                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                      <span>Page {b.last_page}</span>
                      <span>{b.progress_percent}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-cyan-400"
                        style={{ width: `${b.progress_percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-3">
                  <Link
                    to={`/read/${b.id}`}
                    className="flex-1 py-2 px-3 rounded-xl neon-btn text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    {b.last_page > 1 ? 'Continue' : 'Read'}
                  </Link>
                  {b.allow_download && (
                    <a
                      href={api.getDownloadUrl(b.id)}
                      className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:text-cyan-300"
                      title="Download PDF"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    onClick={() => handleMoveShelf(b.id)}
                    className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:text-purple-300"
                    title="Organize Shelf"
                  >
                    <Folder className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
