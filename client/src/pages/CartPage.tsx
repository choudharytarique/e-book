import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import { api } from '../services/api';
import { Book } from '../types';
import { BookCoverArt } from '../components/books/BookCoverArt';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function CartPage() {
  const { user } = useAuth();
  const { removeFromCart, showToast } = useStore();
  const navigate = useNavigate();

  const [items, setItems] = useState<Book[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [total, setTotal] = useState(0);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  const loadCart = async (coupon = '') => {
    if (!user) return;
    try {
      const res = await api.getCart(coupon);
      setItems(res.items || []);
      setSubtotal(res.subtotal || 0);
      setDiscountAmount(res.discountAmount || 0);
      setTotal(res.total || 0);
      setAppliedCoupon(res.appliedCoupon || null);
      if (res.couponError) showToast(res.couponError, 'error');
      else if (coupon && res.appliedCoupon) showToast(`Coupon ${res.appliedCoupon} applied!`, 'success');
    } catch {}
  };

  useEffect(() => {
    loadCart();
  }, [user]);

  if (!user) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-md mx-auto space-y-4">
        <ShoppingBag className="w-12 h-12 text-purple-300 mx-auto" />
        <h2 className="font-display text-xl font-bold text-white">Sign in to view your Cart</h2>
        <Link to="/auth" className="inline-block px-6 py-3 rounded-xl neon-btn text-sm font-semibold text-white">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center space-y-4">
          <p className="text-slate-400">Your cart is empty.</p>
          <Link to="/explore" className="inline-block px-6 py-3 rounded-xl neon-btn text-sm font-semibold text-white">
            Explore eBooks
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            {items.map((item) => (
              <div key={item.id} className="glass-card rounded-2xl p-4 flex items-center gap-4">
                <Link to={`/books/${item.slug}`} className="w-16 shrink-0">
                  <BookCoverArt book={item} />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/books/${item.slug}`} className="font-display font-semibold text-white truncate block">
                    {item.title}
                  </Link>
                  <p className="text-xs text-slate-400">{item.author_name}</p>
                  <p className="text-sm font-bold text-cyan-300 mt-1">
                    {item.is_free ? 'FREE' : `₹${item.final_price}`}
                  </p>
                </div>
                <button
                  onClick={async () => {
                    await removeFromCart(item.id);
                    loadCart(appliedCoupon || '');
                  }}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="glass-card rounded-3xl p-6 space-y-5">
              <h3 className="font-display text-lg font-bold text-white">Order Summary</h3>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon (e.g. BOOKORA20)"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => loadCart(couponInput)}
                  className="px-4 py-2.5 rounded-xl bg-purple-500/25 border border-purple-400/30 text-xs font-semibold text-purple-200"
                >
                  Apply
                </button>
              </div>

              <div className="space-y-2 text-sm border-t border-white/10 pt-4">
                <div className="flex justify-between text-slate-300">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({appliedCoupon})</span>
                    <span>-₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-display font-bold text-lg text-white pt-2 border-t border-white/10">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate(`/checkout${appliedCoupon ? `?coupon=${appliedCoupon}` : ''}`)}
                className="w-full py-3.5 rounded-2xl neon-btn font-display font-semibold text-sm text-white flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
