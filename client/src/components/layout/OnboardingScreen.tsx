import React, { useState } from 'react';
import { BookOpen, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';

const SLIDES = [
  {
    icon: Sparkles,
    title: 'Curated Digital Bookstore',
    subtitle: 'Explore futuristic tech, finance, design, and fiction eBooks crafted for rapid growth.',
    accent: 'from-purple-500 to-fuchsia-500',
  },
  {
    icon: ShieldCheck,
    title: 'Instant UPI & Card Checkout',
    subtitle: 'Powered by Razorpay with verified server-side security and instant library unlocking.',
    accent: 'from-cyan-400 to-blue-500',
  },
  {
    icon: BookOpen,
    title: 'Read Anywhere, Even on Mobile',
    subtitle: 'Track reading progress, save bookmarks, and enjoy an app-like experience on any screen.',
    accent: 'from-violet-500 to-cyan-400',
  },
];

export function OnboardingScreen({ onFinish }: { onFinish: () => void }) {
  const [step, setStep] = useState(0);
  const current = SLIDES[step];
  const Icon = current.icon;

  return (
    <div className="fixed inset-0 z-40 bg-[#040208] flex flex-col justify-between p-6 sm:p-10">
      <div className="flex justify-between items-center max-w-lg mx-auto w-full">
        <span className="font-display font-bold tracking-[0.2em] text-purple-300 text-sm">BOOKORA</span>
        <button onClick={onFinish} className="text-xs font-medium text-slate-400 hover:text-white">
          Skip
        </button>
      </div>

      <div className="max-w-md mx-auto w-full text-center my-auto">
        <div className={`w-28 h-28 mx-auto rounded-3xl bg-gradient-to-br ${current.accent} p-[2px] shadow-neon animate-float-3d`}>
          <div className="w-full h-full rounded-3xl bg-[#090612] flex items-center justify-center">
            <Icon className="w-12 h-12 text-white" />
          </div>
        </div>
        <h2 className="mt-8 font-display text-2xl sm:text-3xl font-bold text-white">{current.title}</h2>
        <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">{current.subtitle}</p>
      </div>

      <div className="max-w-md mx-auto w-full flex flex-col gap-5 pb-safe">
        <div className="flex justify-center gap-2">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`h-2 rounded-full transition-all ${i === step ? 'w-8 bg-purple-400' : 'w-2 bg-white/20'}`}
            />
          ))}
        </div>

        <button
          onClick={() => (step < SLIDES.length - 1 ? setStep(step + 1) : onFinish())}
          className="w-full py-3.5 rounded-2xl neon-btn font-display font-semibold text-white flex items-center justify-center gap-2"
        >
          <span>{step < SLIDES.length - 1 ? 'Continue' : 'Enter BOOKORA'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
