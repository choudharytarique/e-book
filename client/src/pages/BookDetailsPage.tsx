import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookOpen, Heart, ShoppingCart, Star, Eye, ShieldCheck, CheckCircle2, X } from 'lucide-react';
import { api } from '../services/api';
import { Book, Review } from '../types';
import { BookCoverArt } from '../components/books/BookCoverArt';
import { BookCard3D } from '../components/books/BookCard3D';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function BookDetailsPage() {
  const { idOrSlug } = useParams();
  const [book, setBook] = useState<Book | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Book[]>([]);
  const [isOwned, setIsOwned] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
  const { wishlistIds, toggleWishlist, addToCart, showToast } = useStore();
  const navigate = useNavigate();

  const load = () => {
    if (!idOrSlug) return;
    setLoading(true);
    api
      .getBookDetails(idOrSlug)
      .then((res) => {
        setBook(res.book);
        setReviews(res.reviews || []);
        setRelated(res.related || []);
        setIsOwned(Boolean(res.isOwned));
      })
      .catch(() => setBook(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [idOrSlug]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;
    try {
      await api.submitReview(book.id, { rating, comment });
      setComment('');
      showToast('Review published!', 'success');
      load();
    } catch (err: any) {
      showToast(err.message || 'Could not submit review.', 'error');
    }
  };

  if (loading) return <div className="h-96 rounded-3xl glass-card animate-pulse" />;
  if (!book) return <div className="glass-card rounded-3xl p-10 text-center">eBook not found.</div>;

  const isWishlisted = wishlistIds.includes(book.id);

  return (
    <div className="space-y-10">
      <div className="glass-card rounded-3xl p-6 sm:p-8 grid md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4 max-w-[260px] mx-auto w-full">
          <div className="animate-float-3d">
            <BookCoverArt book={book} />
          </div>
        </div>

        <div className="md:col-span-8 space-y-5">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-300">
              {book.category_name || 'Digital Edition'} • {book.format} • {book.page_count} Pages
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-white mt-2">{book.title}</h1>
            <p className="text-sm text-purple-300 mt-1">By {book.author_name}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-amber-400">
              <Star className="w-4 h-4 fill-amber-400" />
              <span className="font-bold text-white text-sm">{book.avg_rating.toFixed(1)}</span>
              <span className="text-slate-400">({book.review_count} reviews)</span>
            </div>
            <span className="text-slate-400">•</span>
            <span className="text-slate-300">{book.language}</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-300">Published {book.published_year}</span>
          </div>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{book.description}</p>

          {book.author_bio && (
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <p className="text-xs font-semibold text-purple-200">About the Author</p>
              <p className="text-xs text-slate-400 mt-1">{book.author_bio}</p>
            </div>
          )}

          {/* Price & Primary Actions */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <div>
              {book.is_free ? (
                <span className="font-display text-3xl font-bold text-emerald-400">FREE</span>
              ) : (
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold text-white">₹{book.final_price}</span>
                  {book.discount_percent > 0 && (
                    <span className="text-sm text-slate-500 line-through">₹{book.price}</span>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 flex-1">
              {isOwned ? (
                <Link
                  to={`/read/${book.id}`}
                  className="px-6 py-3.5 rounded-2xl neon-btn font-display font-semibold text-sm text-white inline-flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Read in My Library
                </Link>
              ) : (
                <>
                  <button
                    onClick={async () => {
                      await addToCart(book.id);
                      if (user) navigate('/cart');
                    }}
                    className="px-6 py-3.5 rounded-2xl neon-btn font-display font-semibold text-sm text-white inline-flex items-center gap-2"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {book.is_free ? 'Get Free eBook' : 'Buy Now'}
                  </button>
                  <button
                    onClick={() => addToCart(book.id)}
                    className="px-5 py-3.5 rounded-2xl bg-white/5 border border-white/15 hover:border-purple-400/50 text-sm font-medium text-white"
                  >
                    Add to Cart
                  </button>
                </>
              )}

              <button
                onClick={() => setShowPreview(true)}
                className="px-4 py-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-200 text-sm font-medium inline-flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4" />
                Free Preview
              </button>

              <button
                onClick={() => toggleWishlist(book.id)}
                className="p-3.5 rounded-2xl bg-white/5 border border-white/15 text-white"
                aria-label="Toggle wishlist"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-pink-500 text-pink-500' : ''}`} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Instant digital unlock • UPI, Cards & Netbanking via Razorpay</span>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Reader Reviews</h2>
          {reviews.length === 0 ? (
            <div className="glass-card rounded-2xl p-6 text-sm text-slate-400">No reviews yet. Be the first to review!</div>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="glass-card rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-white">{r.reviewer_name}</span>
                  <div className="flex items-center gap-1 text-amber-400 text-xs">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{r.rating}/5</span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-300">{r.comment}</p>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-5">
          <form onSubmit={handleReviewSubmit} className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="font-display font-semibold text-white">Write a Review</h3>
            {!user ? (
              <p className="text-xs text-slate-400">
                Please <Link to="/auth" className="text-purple-300 underline">sign in</Link> to leave a review.
              </p>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRating(n)}>
                      <Star className={`w-6 h-6 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`} />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts on this eBook..."
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm text-white focus:outline-none focus:border-purple-400"
                />
                <button type="submit" className="w-full py-2.5 rounded-xl neon-btn text-xs font-semibold text-white">
                  Submit Review
                </button>
              </>
            )}
          </form>
        </div>
      </section>

      {/* Related eBooks */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Recommended for You</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((b) => (
              <BookCard3D key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}

      {/* Free Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl w-full max-w-3xl h-[85vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-300" />
                <span className="font-display font-semibold text-sm text-white">
                  Free Preview — {book.title}
                </span>
              </div>
              <button onClick={() => setShowPreview(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <iframe
              src={api.getPreviewUrl(book.id)}
              title="Free Preview"
              className="flex-1 w-full bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
