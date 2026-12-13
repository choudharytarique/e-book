import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="glass-card rounded-3xl p-8 space-y-4">
        <span className="text-xs font-mono uppercase tracking-[0.25em] text-cyan-300">About BOOKORA</span>
        <h1 className="font-display text-3xl font-bold text-gradient">Discover. Read. Grow.</h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          BOOKORA is a next-generation digital bookstore built for curious minds across phones, tablets, and desktops.
          We pair curated knowledge with an app-first reading experience, instant UPI/card checkout, and secure cloud library access.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 space-y-2">
          <Sparkles className="w-6 h-6 text-purple-300" />
          <h3 className="font-display font-semibold text-white">Curated Quality</h3>
          <p className="text-xs text-slate-400">Handpicked technology, finance, design, and fiction titles.</p>
        </div>
        <div className="glass-card rounded-2xl p-5 space-y-2">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          <h3 className="font-display font-semibold text-white">Verified Payments</h3>
          <p className="text-xs text-slate-400">Server-verified Razorpay checkout with zero stored card data.</p>
        </div>
        <div className="glass-card rounded-2xl p-5 space-y-2">
          <Smartphone className="w-6 h-6 text-cyan-300" />
          <h3 className="font-display font-semibold text-white">Installable App</h3>
          <p className="text-xs text-slate-400">Built as a fast PWA ready for Android, iOS, and desktop.</p>
        </div>
      </div>

      <div className="text-center">
        <Link to="/explore" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl neon-btn text-sm font-semibold text-white">
          <BookOpen className="w-4 h-4" /> Explore the Store
        </Link>
      </div>
    </div>
  );
}
