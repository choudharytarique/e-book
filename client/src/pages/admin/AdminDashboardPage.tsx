import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  BookPlus,
  Users,
  ShoppingBag,
  Ticket,
  Layers,
  Bell,
  Trash2,
  Star,
  TrendingUp,
  Download,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

type Tab = 'overview' | 'books' | 'categories' | 'coupons' | 'orders' | 'customers' | 'engagement';

export function AdminDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useStore();
  const [tab, setTab] = useState<Tab>('overview');

  const [stats, setStats] = useState<any>(null);
  const [books, setBooks] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);

  // Add Book Form State
  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('299');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [isFree, setIsFree] = useState(false);
  const [allowDownload, setAllowDownload] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [ebookFile, setEbookFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  // Category / Coupon / Notification Form State
  const [catName, setCatName] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponValue, setCouponValue] = useState('20');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');

  const loadAll = async () => {
    try {
      const [s, b, c, cp, o, cu, rv] = await Promise.all([
        api.adminGetStats(),
        api.adminGetBooks(),
        api.getCategories(),
        api.adminGetCoupons(),
        api.adminGetOrders(),
        api.adminGetCustomers(),
        api.adminGetReviews(),
      ]);
      setStats(s);
      setBooks(b.books || []);
      setCategories(c.categories || []);
      setCoupons(cp.coupons || []);
      setOrders(o.orders || []);
      setCustomers(cu.customers || []);
      setReviews(rv.reviews || []);
    } catch (err: any) {
      showToast(err.message || 'Failed to load admin data.', 'error');
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') loadAll();
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-md mx-auto space-y-4">
        <h2 className="font-display text-xl font-bold text-rose-300">Admin Access Required</h2>
        <p className="text-xs text-slate-400">You must be signed in with an administrator account.</p>
        <Link to="/" className="inline-block px-6 py-3 rounded-xl neon-btn text-xs font-semibold text-white">
          Return Home
        </Link>
      </div>
    );
  }

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', title);
    fd.append('authorName', authorName);
    if (categoryId) fd.append('categoryId', categoryId);
    fd.append('description', description);
    fd.append('price', price);
    fd.append('discountPercent', discountPercent);
    fd.append('isFree', String(isFree));
    fd.append('allowDownload', String(allowDownload));
    fd.append('isFeatured', String(isFeatured));
    fd.append('isTrending', String(isTrending));
    if (ebookFile) fd.append('ebook', ebookFile);
    if (coverFile) fd.append('cover', coverFile);

    try {
      await api.adminAddBook(fd);
      showToast('eBook published!', 'success');
      setTitle('');
      setAuthorName('');
      setDescription('');
      setEbookFile(null);
      setCoverFile(null);
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const toggleBookFlag = async (b: any, field: 'isFeatured' | 'isTrending' | 'allowDownload') => {
    const map: Record<string, boolean> = {
      isFeatured: !b.is_featured,
      isTrending: !b.is_trending,
      allowDownload: !b.allow_download,
    };
    await api.adminUpdateBook(b.id, { [field]: map[field] });
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient">BOOKORA Admin</h1>
          <p className="text-xs text-slate-400">Manage catalog, PDFs, pricing, orders, customers, and campaigns.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'books', label: 'eBooks & PDFs', icon: BookPlus },
          { id: 'categories', label: 'Categories', icon: Layers },
          { id: 'coupons', label: 'Coupons', icon: Ticket },
          { id: 'orders', label: 'Orders & Payments', icon: ShoppingBag },
          { id: 'customers', label: 'Customers', icon: Users },
          { id: 'engagement', label: 'Reviews & Alerts', icon: Bell },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as Tab)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0 ${
                tab === t.id ? 'neon-btn text-white' : 'glass-card text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Revenue" value={`₹${stats.stats.totalRevenue.toFixed(2)}`} accent="text-emerald-400" />
            <StatCard label="Total Orders" value={stats.stats.totalOrders} accent="text-cyan-300" />
            <StatCard label="Total Customers" value={stats.stats.totalCustomers} accent="text-purple-300" />
            <StatCard label="Total eBooks" value={stats.stats.totalBooks} accent="text-fuchsia-300" />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-card rounded-3xl p-5 space-y-3">
              <h3 className="font-display font-bold text-white">Recent Purchases</h3>
              {stats.recentOrders.map((o: any) => (
                <div key={o.id} className="flex justify-between items-center text-xs py-2 border-b border-white/10">
                  <div>
                    <p className="font-semibold text-white">{o.customer_name}</p>
                    <p className="text-slate-400 font-mono">{o.order_number}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-cyan-300">₹{Number(o.total_amount).toFixed(2)}</p>
                    <p className="uppercase text-[10px] text-slate-400">{o.status}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="glass-card rounded-3xl p-5 space-y-3">
              <h3 className="font-display font-bold text-white">Best-Selling eBooks</h3>
              {stats.bestSellers.map((b: any) => (
                <div key={b.id} className="flex justify-between items-center text-xs py-2 border-b border-white/10">
                  <div>
                    <p className="font-semibold text-white">{b.title}</p>
                    <p className="text-slate-400">{b.author_name}</p>
                  </div>
                  <span className="font-mono text-purple-300">{b.sales_count} sales</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BOOKS TAB */}
      {tab === 'books' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddBook} className="lg:col-span-5 glass-card rounded-3xl p-5 space-y-3">
            <h3 className="font-display font-bold text-white">Add New eBook</h3>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Book Title" className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white" />
            <input required value={authorName} onChange={(e) => setAuthorName(e.target.value)} placeholder="Author Name" className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white" />
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white">
              <option value="" className="bg-[#090612]">Select Category</option>
              {categories.map((c) => <option key={c.id} value={c.id} className="bg-[#090612]">{c.name}</option>)}
            </select>
            <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Book Description" className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white" />

            <div className="grid grid-cols-2 gap-3">
              <input type="number" disabled={isFree} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price (₹)" className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white disabled:opacity-40" />
              <input type="number" disabled={isFree} value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} placeholder="Discount %" className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white disabled:opacity-40" />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
              <label className="flex items-center gap-2"><input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} /> Free eBook</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={allowDownload} onChange={(e) => setAllowDownload(e.target.checked)} /> Allow Download</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} /> Featured</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={isTrending} onChange={(e) => setIsTrending(e.target.checked)} /> Trending</label>
            </div>

            <div className="space-y-2 text-xs">
              <label className="block text-slate-300">Upload eBook PDF:
                <input type="file" accept="application/pdf" onChange={(e) => setEbookFile(e.target.files?.[0] || null)} className="mt-1 block w-full text-slate-400" />
              </label>
              <label className="block text-slate-300">Upload Cover Image:
                <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} className="mt-1 block w-full text-slate-400" />
              </label>
            </div>

            <button type="submit" className="w-full py-3 rounded-xl neon-btn text-xs font-semibold text-white">Publish eBook</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {books.map((b) => (
              <div key={b.id} className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="font-display font-semibold text-sm text-white truncate">{b.title}</h4>
                  <p className="text-xs text-slate-400">{b.author_name} • {b.is_free ? 'FREE' : `₹${b.final_price}`}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => toggleBookFlag(b, 'isFeatured')} className={`p-2 rounded-lg text-xs ${b.is_featured ? 'bg-amber-500/20 text-amber-300' : 'bg-white/5 text-slate-400'}`} title="Toggle Featured">
                    <Star className="w-4 h-4" />
                  </button>
                  <button onClick={() => toggleBookFlag(b, 'isTrending')} className={`p-2 rounded-lg text-xs ${b.is_trending ? 'bg-cyan-500/20 text-cyan-300' : 'bg-white/5 text-slate-400'}`} title="Toggle Trending">
                    <TrendingUp className="w-4 h-4" />
                  </button>
                  <button onClick={() => toggleBookFlag(b, 'allowDownload')} className={`p-2 rounded-lg text-xs ${b.allow_download ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-slate-400'}`} title="Toggle PDF Download">
                    <Download className="w-4 h-4" />
                  </button>
                  <button onClick={async () => { await api.adminDeleteBook(b.id); loadAll(); }} className="p-2 rounded-lg bg-rose-500/15 text-rose-300">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {tab === 'categories' && (
        <div className="grid sm:grid-cols-2 gap-6">
          <form onSubmit={async (e) => { e.preventDefault(); await api.adminAddCategory({ name: catName }); setCatName(''); loadAll(); }} className="glass-card rounded-3xl p-5 space-y-3 h-fit">
            <h3 className="font-display font-bold text-white">Add Category</h3>
            <input required value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Category Name" className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white" />
            <button type="submit" className="px-5 py-2.5 rounded-xl neon-btn text-xs font-semibold text-white">Create</button>
          </form>
          <div className="space-y-2">
            {categories.map((c) => (
              <div key={c.id} className="glass-card rounded-2xl p-3.5 flex justify-between items-center text-xs">
                <span className="text-white font-semibold">{c.name}</span>
                <button onClick={async () => { await api.adminDeleteCategory(c.id); loadAll(); }} className="text-rose-400"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COUPONS TAB */}
      {tab === 'coupons' && (
        <div className="grid sm:grid-cols-2 gap-6">
          <form onSubmit={async (e) => { e.preventDefault(); await api.adminAddCoupon({ code: couponCode, discountType: 'percent', discountValue: Number(couponValue), minOrderAmount: 100 }); setCouponCode(''); loadAll(); }} className="glass-card rounded-3xl p-5 space-y-3 h-fit">
            <h3 className="font-display font-bold text-white">Create Coupon</h3>
            <input required value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="Code (e.g. NEON25)" className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white" />
            <input type="number" required value={couponValue} onChange={(e) => setCouponValue(e.target.value)} placeholder="Discount %" className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white" />
            <button type="submit" className="px-5 py-2.5 rounded-xl neon-btn text-xs font-semibold text-white">Save Coupon</button>
          </form>
          <div className="space-y-2">
            {coupons.map((cp) => (
              <div key={cp.id} className="glass-card rounded-2xl p-3.5 flex justify-between items-center text-xs">
                <div>
                  <span className="font-mono font-bold text-cyan-300">{cp.code}</span>
                  <span className="text-slate-400 ml-2">{cp.discount_value}{cp.discount_type === 'percent' ? '%' : '₹'} off</span>
                </div>
                <button onClick={async () => { await api.adminToggleCoupon(cp.id); loadAll(); }} className={`px-3 py-1 rounded-lg ${cp.is_active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-400'}`}>
                  {cp.is_active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="glass-card rounded-2xl p-4 flex flex-wrap justify-between items-center gap-3 text-xs">
              <div>
                <p className="font-mono font-bold text-white">{o.order_number}</p>
                <p className="text-slate-400">{o.customer_name} ({o.customer_email})</p>
                {o.razorpay_payment_id && <p className="text-cyan-300 font-mono">{o.razorpay_payment_id}</p>}
              </div>
              <div className="text-right">
                <p className="font-bold text-white text-sm">₹{Number(o.total_amount).toFixed(2)}</p>
                <span className="uppercase text-[10px] text-purple-300">{o.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CUSTOMERS TAB */}
      {tab === 'customers' && (
        <div className="space-y-3">
          {customers.map((c) => (
            <div key={c.id} className="glass-card rounded-2xl p-4 flex justify-between items-center text-xs">
              <div>
                <p className="font-semibold text-white">{c.full_name} <span className="text-cyan-300 uppercase">({c.role})</span></p>
                <p className="text-slate-400">{c.email} • {c.order_count} orders • ₹{Number(c.total_spent).toFixed(2)}</p>
              </div>
              {c.role !== 'admin' && (
                <button onClick={async () => { await api.adminToggleCustomer(c.id); loadAll(); }} className={`px-3 py-1.5 rounded-lg ${c.is_active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                  {c.is_active ? 'Active' : 'Suspended'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ENGAGEMENT TAB */}
      {tab === 'engagement' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <form onSubmit={async (e) => { e.preventDefault(); await api.adminBroadcastNotification({ title: notifTitle, message: notifMessage, type: 'promo' }); setNotifTitle(''); setNotifMessage(''); showToast('Notification broadcast sent!', 'success'); }} className="glass-card rounded-3xl p-5 space-y-3 h-fit">
            <h3 className="font-display font-bold text-white">Send Notification to All Users</h3>
            <input required value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} placeholder="Notification Title" className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white" />
            <textarea required rows={3} value={notifMessage} onChange={(e) => setNotifMessage(e.target.value)} placeholder="Announcement message..." className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white" />
            <button type="submit" className="px-5 py-2.5 rounded-xl neon-btn text-xs font-semibold text-white">Broadcast</button>
          </form>

          <div className="space-y-2">
            <h3 className="font-display font-bold text-white">Customer Reviews</h3>
            {reviews.map((r) => (
              <div key={r.id} className="glass-card rounded-2xl p-4 flex justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-white">{r.book_title} — {r.rating}/5</p>
                  <p className="text-slate-300 mt-1">{r.comment}</p>
                  <p className="text-slate-500 mt-1">By {r.reviewer_name}</p>
                </div>
                <button onClick={async () => { await api.adminDeleteReview(r.id); loadAll(); }} className="text-rose-400 shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string | number; accent: string }) {
  return (
    <div className="glass-card rounded-2xl p-5">
      <p className="text-xs text-slate-400">{label}</p>
      <p className={`font-display text-2xl font-bold mt-1 ${accent}`}>{value}</p>
    </div>
  );
}
