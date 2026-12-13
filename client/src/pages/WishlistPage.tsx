import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { api } from '../services/api';
import { Book } from '../types';
import { BookCard3D } from '../components/books/BookCard3D';
import { useAuth } from '../context/AuthContext';

export function WishlistPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Book[]>([]);

  useEffect(() => {
    if (!user) return;
    api.getWishlist().then((res) => setItems(res.items || [])).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-md mx-auto space-y-4">
        <Heart className="w-10 h-10 text-pink-400 mx-auto" />
        <h2 className="font-display text-xl font-bold text-white">Sign in to view your Wishlist</h2>
        <Link to="/auth" className="inline-block px-6 py-3 rounded-xl neon-btn text-sm font-semibold text-white">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">My Wishlist</h1>
      {items.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center space-y-4">
          <p className="text-slate-400">Your wishlist is empty.</p>
          <Link to="/explore" className="inline-block px-6 py-3 rounded-xl neon-btn text-sm font-semibold text-white">
            Browse eBooks
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((b) => (
            <BookCard3D key={b.id} book={b} />
          ))}
        </div>
      )}
    </div>
  );
}
