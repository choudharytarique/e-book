import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Book } from '../types';
import { BookCard3D } from '../components/books/BookCard3D';

export function ExplorePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [sort, setSort] = useState('popular');
  const [priceType, setPriceType] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getBooks({ sort, priceType, page, limit: 12 })
      .then((res) => {
        setBooks(res.books || []);
        setTotalPages(res.totalPages || 1);
      })
      .finally(() => setLoading(false));
  }, [sort, priceType, page]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Explore All eBooks</h1>
          <p className="text-xs sm:text-sm text-slate-400">Discover free and premium digital editions.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={priceType}
            onChange={(e) => { setPriceType(e.target.value); setPage(1); }}
            className="px-3 py-2 rounded-xl glass-card text-xs text-white focus:outline-none"
          >
            <option value="" className="bg-[#090612]">All Prices</option>
            <option value="free" className="bg-[#090612]">Free Only</option>
            <option value="paid" className="bg-[#090612]">Paid Only</option>
          </select>

          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            className="px-3 py-2 rounded-xl glass-card text-xs text-white focus:outline-none"
          >
            <option value="popular" className="bg-[#090612]">Most Popular</option>
            <option value="rating" className="bg-[#090612]">Highest Rated</option>
            <option value="newest" className="bg-[#090612]">Newest First</option>
            <option value="price_asc" className="bg-[#090612]">Price: Low to High</option>
            <option value="price_desc" className="bg-[#090612]">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-72 rounded-2xl glass-card animate-pulse" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center text-slate-400">No eBooks found matching your filter.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {books.map((b) => (
            <BookCard3D key={b.id} book={b} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 rounded-xl glass-card text-xs disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-xs text-slate-300">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 rounded-xl glass-card text-xs disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
