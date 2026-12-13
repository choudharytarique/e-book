import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Sparkles, Flame, TrendingUp, Clock, Tag, Award, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { AuthorSummary, Book, Category } from '../types';
import { BookCard3D } from '../components/books/BookCard3D';
import { BookCoverArt } from '../components/books/BookCoverArt';

interface HomeData {
  featured: Book[];
  bestsellers: Book[];
  trending: Book[];
  recent: Book[];
  discounts: Book[];
  categories: Category[];
  authors: AuthorSummary[];
}

export function HomePage() {
  const [data, setData] = useState<HomeData | null>(null);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.getHome().then(setData).catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const heroBook = data?.featured?.[0];

  return (
    <div className="space-y-10">
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
        <Search className="w-5 h-5 text-purple-300 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search eBooks, authors, topics (e.g., AI, Finance, Design)..."
          className="w-full pl-12 pr-28 py-3.5 rounded-2xl glass-card text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-purple-400"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-xl neon-btn text-xs font-semibold text-white"
        >
          Search
        </button>
      </form>

      {/* Futuristic 3D Animated Hero Section */}
      <section className="relative glass-card rounded-3xl p-6 sm:p-10 overflow-hidden">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-purple-600/25 blur-[90px]" />
        <div className="absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-cyan-500/20 blur-[90px]" />

        <div className="relative z-10 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/15 border border-purple-400/30 text-xs font-medium text-purple-200">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              Next-Gen Digital Bookstore
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
              <span className="text-white">Discover Ideas.</span>
              <br />
              <span className="text-gradient">Read. Grow Faster.</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Instant access to curated eBooks across AI, wealth, software craft, and speculative fiction.
              Pay seamlessly via UPI or cards and read inside your personal neon library.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/explore"
                className="px-6 py-3.5 rounded-2xl neon-btn font-display font-semibold text-sm text-white inline-flex items-center gap-2"
              >
                Explore Store <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/search?priceType=free"
                className="px-6 py-3.5 rounded-2xl bg-white/5 border border-white/15 hover:border-cyan-400/40 font-display font-semibold text-sm text-cyan-200 transition-colors"
              >
                Free eBooks
              </Link>
            </div>
          </div>

          {/* Floating 3D Book Showcase */}
          <div className="md:col-span-5 flex justify-center">
            {heroBook ? (
              <Link to={`/books/${heroBook.slug}`} className="w-48 sm:w-56 animate-float-3d block">
                <BookCoverArt book={heroBook} className="aspect-[3/4] shadow-neon" />
              </Link>
            ) : (
              <div className="w-48 sm:w-56 aspect-[3/4] rounded-2xl bg-white/5 animate-pulse" />
            )}
          </div>
        </div>
      </section>

      {/* Category Shortcuts */}
      {data?.categories && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">Browse Categories</h2>
            <Link to="/categories" className="text-xs text-cyan-300 hover:underline">
              View All
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {data.categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/search?category=${cat.slug}`}
                className="shrink-0 glass-card px-4 py-3 rounded-2xl hover:border-purple-400/50 transition-all flex items-center gap-2.5"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: cat.accent_color || '#9D4EDD' }}
                />
                <span className="text-xs sm:text-sm font-medium text-white whitespace-nowrap">{cat.name}</span>
                <span className="text-[11px] text-slate-400">({cat.book_count || 0})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Promotional Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-purple-900/60 via-fuchsia-900/40 to-cyan-900/50 border border-purple-400/25 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-300">Limited Launch Offer</span>
          <h3 className="font-display text-lg sm:text-xl font-bold text-white mt-1">
            Use code <span className="text-cyan-300 font-mono">BOOKORA20</span> for 20% OFF
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">Valid on paid orders above ₹200. Instant UPI & Card checkout.</p>
        </div>
        <Link to="/explore" className="px-5 py-2.5 rounded-xl bg-white text-slate-950 font-semibold text-xs sm:text-sm shrink-0">
          Shop Now
        </Link>
      </section>

      {/* Featured eBooks */}
      <BookSection title="Featured eBooks" icon={Sparkles} books={data?.featured} link="/explore" />

      {/* Best Sellers */}
      <BookSection title="Best Sellers" icon={Flame} books={data?.bestsellers} link="/search?sort=popular" />

      {/* Trending Now */}
      <BookSection title="Trending Books" icon={TrendingUp} books={data?.trending} link="/search?sort=rating" />

      {/* Special Discounts */}
      {data?.discounts && data.discounts.length > 0 && (
        <BookSection title="Special Discounts" icon={Tag} books={data.discounts} link="/explore" />
      )}

      {/* Recently Added */}
      <BookSection title="Recently Added" icon={Clock} books={data?.recent} link="/search?sort=newest" />

      {/* Popular Authors */}
      {data?.authors && data.authors.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-cyan-300" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">Popular Authors</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.authors.map((a) => (
              <Link
                key={a.author_name}
                to={`/search?q=${encodeURIComponent(a.author_name)}`}
                className="glass-card rounded-2xl p-4 hover:border-purple-400/40 transition-colors flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center font-display font-bold text-lg text-white shrink-0">
                  {a.author_name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <h4 className="font-display font-semibold text-white truncate">{a.author_name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-1">{a.author_bio || 'Featured BOOKORA Author'}</p>
                  <p className="text-[11px] text-cyan-300 mt-1">{a.book_count} title(s)</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function BookSection({
  title,
  icon: Icon,
  books,
  link,
}: {
  title: string;
  icon: React.ElementType;
  books?: Book[];
  link: string;
}) {
  if (!books || !books.length) return null;
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5 text-purple-300" />
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">{title}</h2>
        </div>
        <Link to={link} className="text-xs text-cyan-300 hover:underline">
          See All
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {books.map((book) => (
          <BookCard3D key={book.id} book={book} />
        ))}
      </div>
    </section>
  );
}
