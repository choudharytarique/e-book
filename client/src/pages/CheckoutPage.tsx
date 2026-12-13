import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, CreditCard, Smartphone, Building2, Lock } from 'lucide-react';
import { api } from '../services/api';
import { Book } from '../types';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const coupon = searchParams.get('coupon') || '';
  const { user } = useAuth();
  const { showToast, refreshStore } = useStore();
  const navigate = useNavigate();

  const [items, setItems] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    api.getCart(coupon).then((res) => {
      setItems(res.items || []);
      setTotal(res.total || 0);
    });
  }, [user, coupon]);

  const handlePayNow = async () => {
    setProcessing(true);
    try {
      const checkout = await api.createCheckout(coupon);

      if (checkout.mode === 'free') {
        await refreshStore();
        navigate(`/payment-result?status=success&order=${checkout.orderNumber}`);
        return;
      }

      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout SDK failed to load. Check your internet connection.');
      }

      const options = {
        key: checkout.keyId,
        amount: checkout.amount,
        currency: checkout.currency,
        name: 'BOOKORA',
        description: `Digital eBook Order (${checkout.orderNumber})`,
        order_id: checkout.razorpayOrderId,
        prefill: checkout.prefill,
        theme: { color: '#9D4EDD' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verify = await api.verifyPayment(response);
            await refreshStore();
            navigate(`/payment-result?status=success&order=${verify.orderNumber}&payment=${verify.paymentId || ''}`);
          } catch (err: any) {
            navigate(`/payment-result?status=failure&reason=${encodeURIComponent(err.message || 'Verification failed')}`);
          }
        },
        modal: {
          ondismiss: async () => {
            await api.reportPaymentFailure({
              razorpay_order_id: checkout.razorpayOrderId,
              reason: 'Checkout closed by user',
            });
            setProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (resp: any) => {
        const reason = resp?.error?.description || 'Payment failed';
        await api.reportPaymentFailure({
          razorpay_order_id: checkout.razorpayOrderId,
          reason,
        });
        navigate(`/payment-result?status=failure&reason=${encodeURIComponent(reason)}`);
      });
      rzp.open();
    } catch (err: any) {
      showToast(err.message || 'Checkout initialization failed.', 'error');
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Secure Checkout</h1>

      <div className="glass-card rounded-3xl p-6 space-y-5">
        <div className="space-y-2">
          <h2 className="font-display font-semibold text-white">Items ({items.length})</h2>
          {items.map((b) => (
            <div key={b.id} className="flex justify-between text-sm text-slate-300">
              <span className="truncate pr-4">{b.title}</span>
              <span className="font-semibold text-white">{b.is_free ? 'FREE' : `₹${b.final_price}`}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 pt-4 flex justify-between items-center">
          <span className="font-display text-lg font-bold text-white">Payable Amount</span>
          <span className="font-display text-2xl font-bold text-cyan-300">₹{total.toFixed(2)}</span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-[11px] text-slate-300">
          <div className="rounded-xl bg-white/5 p-2.5 flex flex-col items-center gap-1">
            <Smartphone className="w-4 h-4 text-purple-300" />
            <span>UPI / GPay / PhonePe</span>
          </div>
          <div className="rounded-xl bg-white/5 p-2.5 flex flex-col items-center gap-1">
            <CreditCard className="w-4 h-4 text-cyan-300" />
            <span>Debit / Credit Cards</span>
          </div>
          <div className="rounded-xl bg-white/5 p-2.5 flex flex-col items-center gap-1">
            <Building2 className="w-4 h-4 text-emerald-300" />
            <span>Net Banking</span>
          </div>
        </div>

        <button
          onClick={handlePayNow}
          disabled={processing || items.length === 0}
          className="w-full py-4 rounded-2xl neon-btn font-display font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Lock className="w-4 h-4" />
          <span>{processing ? 'Processing...' : total === 0 ? 'Claim Free eBooks' : `Pay ₹${total.toFixed(2)} with Razorpay`}</span>
        </button>

        <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Server-verified Razorpay HMAC-SHA256 checkout. Card details are never stored.
        </p>
      </div>
    </div>
  );
}
