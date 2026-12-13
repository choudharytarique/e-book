import React, { useState } from 'react';
import { HelpCircle, Send } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const FAQS = [
  { q: 'How do I read my purchased eBooks?', a: 'Open My Library from the bottom bar or header and tap "Read" to launch the built-in BOOKORA reader.' },
  { q: 'Which payment methods are supported?', a: 'Razorpay supports UPI (GPay, PhonePe, Paytm), Debit/Credit Cards, and Net Banking.' },
  { q: 'Can I download my eBooks as PDFs?', a: 'Yes, whenever offline download is enabled by the administrator for that title, a Download button appears in My Library.' },
];

export function SupportPage() {
  const { user } = useAuth();
  const { showToast } = useStore();
  const [name, setName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.submitSupport({ name, email, subject, message });
      showToast(res.message, 'success');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <HelpCircle className="w-7 h-7 text-cyan-300" />
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Help & Support</h1>
          <p className="text-xs text-slate-400">Quick answers and direct support ticket submission.</p>
        </div>
      </div>

      <div className="space-y-3">
        {FAQS.map((f) => (
          <div key={f.q} className="glass-card rounded-2xl p-4">
            <h3 className="font-display font-semibold text-sm text-white">{f.q}</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-white">Contact Support</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your Email"
            className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
          />
        </div>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject (e.g., Order #BKR-...)"
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
        />
        <textarea
          rows={4}
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe how we can help..."
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
        />
        <button
          type="submit"
          disabled={busy}
          className="px-6 py-3 rounded-xl neon-btn text-sm font-semibold text-white inline-flex items-center gap-2"
        >
          <Send className="w-4 h-4" /> Submit Ticket
        </button>
      </form>
    </div>
  );
}
