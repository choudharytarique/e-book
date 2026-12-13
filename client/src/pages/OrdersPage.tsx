import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Receipt } from 'lucide-react';
import { api } from '../services/api';
import { Order } from '../types';
import { useAuth } from '../context/AuthContext';

export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user) return;
    api.getMyOrders().then((res) => setOrders(res.orders || [])).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-md mx-auto">
        <Link to="/auth" className="px-6 py-3 rounded-xl neon-btn text-sm font-semibold text-white">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Order History</h1>
      {orders.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center text-slate-400">No orders placed yet.</div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-cyan-300" />
                  <span className="font-mono text-sm font-semibold text-white">{o.order_number}</span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                    o.status === 'paid'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : o.status === 'failed'
                      ? 'bg-rose-500/20 text-rose-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {o.status}
                </span>
              </div>

              <div className="space-y-1.5">
                {o.items?.map((item) => (
                  <div key={item.book_id} className="flex justify-between text-xs sm:text-sm text-slate-300">
                    <Link to={`/books/${item.slug}`} className="hover:text-purple-300">
                      {item.title}
                    </Link>
                    <span>₹{Number(item.price_paid).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-white/10 flex flex-wrap justify-between items-center text-xs text-slate-400">
                <span>
                  {new Date(o.created_at).toLocaleString()}
                  {o.razorpay_payment_id && ` • Payment ID: ${o.razorpay_payment_id}`}
                </span>
                <span className="font-display font-bold text-base text-white">Total: ₹{Number(o.total_amount).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
