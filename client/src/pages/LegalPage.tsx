import React from 'react';

export function LegalPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Privacy Policy & Terms</h1>

      <section className="glass-card rounded-3xl p-6 space-y-3">
        <h2 className="font-display text-lg font-bold text-purple-300">Privacy Policy</h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          BOOKORA collects only the account details required to deliver your digital library (name, email, optional phone number,
          and reading progress). Passwords are salted and hashed with scrypt. Payment processing is handled securely by Razorpay;
          BOOKORA never stores debit/credit card numbers or CVV codes.
        </p>
      </section>

      <section className="glass-card rounded-3xl p-6 space-y-3">
        <h2 className="font-display text-lg font-bold text-cyan-300">Terms of Service</h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Purchased eBooks are licensed for personal, non-commercial reading inside your BOOKORA account. Unauthorized redistribution,
          public hosting, or resale of paid PDF files is prohibited. Digital purchases are unlocked immediately upon payment verification.
        </p>
      </section>
    </div>
  );
}
