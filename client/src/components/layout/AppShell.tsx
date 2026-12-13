import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Compass,
  BookMarked,
  Heart,
  User,
  ShoppingCart,
  Bell,
  Search,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { cartItems, unreadNotifs } = useStore();
  const location = useLocation();

  // Hide chrome inside distraction-free eBook reader
  const isReader = location.pathname.startsWith('/read/');
  if (isReader) return <>{children}</>;

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/library', label: 'My Library', icon: BookMarked },
    { to: '/wishlist', label: 'Wishlist', icon: Heart },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#040208] text-slate-100 flex flex-col">
      {/* Ambient Neon Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-32 w-96 h-96 rounded-full bg-purple-700/15 blur-[130px]" />
        <div className="absolute top-1/3 -right-32 w-80 h-80 rounded-full bg-cyan-500/10 blur-[130px]" />
      </div>

      {/* Top Navigation Header (Desktop + Mobile Compact Bar) */}
      <header className="sticky top-0 z-30 glass-nav border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/icons/bookora-logo.svg" alt="BOOKORA" className="w-8 h-8 rounded-lg" />
            <div>
              <span className="font-display font-bold text-lg tracking-wider text-gradient block leading-none">
                BOOKORA
              </span>
              <span className="text-[9px] uppercase tracking-[0.22em] text-cyan-300/80 hidden sm:block">
                Discover. Read. Grow.
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-purple-500/20 text-purple-200 border border-purple-400/30'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/categories"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-purple-500/20 text-purple-200 border border-purple-400/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              Categories
            </NavLink>
            {user?.role === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 transition-colors ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                      : 'text-cyan-300 hover:bg-cyan-500/10'
                  }`
                }
              >
                <Shield className="w-4 h-4" />
                Admin
              </NavLink>
            )}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2">
            <Link
              to="/search"
              aria-label="Search"
              className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 hover:border-purple-400/40"
            >
              <Search className="w-4 h-4" />
            </Link>
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 hover:border-purple-400/40"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifs > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-fuchsia-500 text-[10px] font-bold flex items-center justify-center text-white">
                  {unreadNotifs}
                </span>
              )}
            </Link>
            <Link
              to="/cart"
              aria-label="Cart"
              className="relative w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 hover:border-purple-400/40"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-400 text-[10px] font-bold flex items-center justify-center text-slate-950">
                  {cartItems.length}
                </span>
              )}
            </Link>
            {!user && (
              <Link
                to="/auth"
                className="hidden sm:inline-flex px-4 py-2 rounded-xl neon-btn text-xs font-semibold text-white"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-10">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 glass-nav border-t pb-safe">
        <div className="grid grid-cols-5 h-16 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                    isActive ? 'text-purple-300' : 'text-slate-400'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`p-1.5 rounded-xl transition-all ${
                        isActive ? 'bg-purple-500/25 shadow-neon' : ''
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span>{item.label === 'My Library' ? 'Library' : item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
