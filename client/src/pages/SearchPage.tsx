import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../services/api';
import { Book, Category } from '../types';
import { BookCard3D } from '../components/books/BookCard3D';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [priceType, setPriceType] = useState(searchParams.get('priceType') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');
  const [categories, setCategories] = useState<Category[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCategories().then((r) => setCategories(r.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .getBooks({ q, category, priceType, maxPrice, sort, limit: 24 })
      .then((res) => setBooks(res.books || []))
      .finally(() => setLoading(false));
  }, [q, category, priceType, maxPrice, sort]);

  const applyParams = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (q) next.q = q;
    if (category) next.category = category;
    if (priceType) next.priceType = priceType;
    if (maxPrice) next.maxPrice = maxPrice;
    if (sort) next.sort = sort;
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Search & Filter</h1>

      <form onSubmit={applyParams} className="glass-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Title, author, or keyword..."
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-purple-400"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
          >
            <option value="" className="bg-[#090612]">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug} className="bg-[#090612]">{c.name}</option>
            ))}
          </select>

          <select
            value={priceType}
            onChange={(e) => setPriceType(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
          >
            <option value="" className="bg-[#090612]">Free & Paid</option>
            <option value="free" className="bg-[#090612]">Free Only</option>
            <option value="paid" className="bg-[#090612]">Paid Only</option>
          </select>

          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max Price (₹)"
            className="px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
          >
            <option value="popular" className="bg-[#090612]">Popularity</option>
            <option value="rating" className="bg-[#090612]">Top Rated</option>
            <option value="newest" className="bg-[#090612]">Newest</option>
            <option value="price_asc" className="bg-[#090612]">Price: Low-High</option>
            <option value="price_desc" className="bg-[#090612]">Price: High-Low</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-300" />
            {books.length} result(s)
          </span>
          <button
            type="button"
            onClick={() => { setQ(''); setCategory(''); setPriceType(''); setMaxPrice(''); setSort('popular'); }}
            className="text-purple-300 hover:underline"
          >
            Reset Filters
          </button>
        </div>
      </form>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-72 rounded-2xl glass-card animate-pulse" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center text-slate-400">No matching eBooks found.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {books.map((b) => (
            <BookCard3D key={b.id} book={b} />
          ))}
        </div>
      )}
    </div>
  );
}
