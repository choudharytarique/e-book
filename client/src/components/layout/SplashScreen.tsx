import React from 'react';
import { BookOpen } from 'lucide-react';

export function SplashScreen() {
  return (
    <div className="fixed inset-0 z-50 bg-[#040208] flex flex-col items-center justify-center overflow-hidden">
      <div className="absolute w-72 h-72 rounded-full bg-purple-600/25 blur-[100px] animate-pulse-glow" />
      <div className="relative flex flex-col items-center">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-600 via-fuchsia-600 to-cyan-500 p-[2px] shadow-neon animate-float-3d">
          <div className="w-full h-full rounded-3xl bg-[#090612] flex items-center justify-center">
            <BookOpen className="w-11 h-11 text-purple-300" />
          </div>
        </div>
        <h1 className="mt-6 font-display text-4xl font-bold tracking-[0.22em] text-gradient">BOOKORA</h1>
        <p className="mt-2 text-xs uppercase tracking-[0.35em] text-cyan-300/80">Discover. Read. Grow.</p>
        <div className="mt-8 w-36 h-1 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full w-2/3 bg-gradient-to-r from-purple-500 to-cyan-400 animate-pulse rounded-full" />
        </div>
      </div>
    </div>
  );
}
