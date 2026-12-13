import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Book } from '../../types';
import { BookCoverArt } from './BookCoverArt';
import { useStore } from '../../context/StoreContext';

export function BookCard3D({ book }: { book: Book }) {
  const { wishlistIds, toggleWishlist, addToCart } = useStore();
  const isWishlisted = wishlistIds.includes(book.id);

  return (
    <div className="book-3d-wrapper glass-card rounded-2xl p-3.5 flex flex-col justify-between group hover:border-purple-400/40 transition-colors">
      <div>
        <div className="relative mb-3">
          <Link to={`/books/${book.slug}`} className="block book-3d-cover">
            <BookCoverArt book={book} />
          </Link>
          {book.is_free ? (
            <span className="absolute top-2.5 right-2.5 z-20 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/90 text-slate-950 shadow">
              FREE
            </span>
          ) : book.discount_percent > 0 ? (
            <span className="absolute top-2.5 right-2.5 z-20 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-fuchsia-500 to-cyan-400 text-slate-950 shadow">
              -{book.discount_percent}%
            </span>
          ) : null}

          <button
            type="button"
            onClick={() => toggleWishlist(book.id)}
            aria-label="Toggle wishlist"
            className="absolute bottom-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:scale-110 transition-transform"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-pink-500 text-pink-500' : 'text-slate-200'}`} />
          </button>
        </div>

        <Link to={`/books/${book.slug}`} className="block">
          <p className="text-[11px] font-medium text-cyan-300/90 truncate">{book.category_name || 'Digital Edition'}</p>
          <h3 className="font-display font-semibold text-sm sm:text-base text-white mt-0.5 line-clamp-1 group-hover:text-purple-300 transition-colors">
            {book.title}
          </h3>
          <p className="text-xs text-slate-400 truncate mt-0.5">{book.author_name}</p>
        </Link>
      </div>

      <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1 text-amber-400 text-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span className="font-semibold text-white">{book.avg_rating.toFixed(1)}</span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            {book.is_free ? (
              <span className="font-display font-bold text-emerald-400 text-sm">Free</span>
            ) : (
              <>
                <span className="font-display font-bold text-white text-sm">₹{book.final_price}</span>
                {book.discount_percent > 0 && (
                  <span className="text-[11px] text-slate-500 line-through">₹{book.price}</span>
                )}
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => addToCart(book.id)}
          className="px-3 py-2 rounded-xl neon-btn text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
}
