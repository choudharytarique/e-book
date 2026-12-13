import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, BookMarked, RefreshCw } from 'lucide-react';

export function PaymentResultPage() {
  const [params] = useSearchParams();
  const isSuccess = params.get('status') === 'success';
  const orderNumber = params.get('order');
  const paymentId = params.get('payment');
  const reason = params.get('reason');

  return (
    <div className="max-w-md mx-auto py-10">
      <div className="glass-card rounded-3xl p-8 text-center space-y-5 shadow-neon">
        {isSuccess ? (
          <>
            <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center animate-bounce">
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white">Payment Verified!</h1>
            <p className="text-sm text-slate-300">
              Your eBooks have been unlocked and added to your personal digital library.
            </p>
            {orderNumber && (
              <div className="rounded-xl bg-white/5 p-3 text-xs font-mono text-cyan-300">
                Order: {orderNumber}
                {paymentId && <div className="text-slate-400 mt-1">Payment: {paymentId}</div>}
              </div>
            )}
            <Link
              to="/library"
              className="w-full py-3.5 rounded-2xl neon-btn font-display font-semibold text-sm text-white inline-flex items-center justify-center gap-2"
            >
              <BookMarked className="w-4 h-4" />
              Open My Library
            </Link>
          </>
        ) : (
          <>
            <div className="w-20 h-20 mx-auto rounded-full bg-rose-500/20 border border-rose-400/40 flex items-center justify-center">
              <XCircle className="w-10 h-10 text-rose-400" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white">Payment Not Completed</h1>
            <p className="text-sm text-slate-300">{reason || 'Your payment could not be verified. No books were unlocked.'}</p>
            <Link
              to="/cart"
              className="w-full py-3.5 rounded-2xl neon-btn font-display font-semibold text-sm text-white inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Return to Cart & Retry
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
