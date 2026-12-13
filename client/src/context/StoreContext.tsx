import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Book } from '../types';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  cartItems: Book[];
  cartTotal: number;
  wishlistIds: number[];
  unreadNotifs: number;
  toasts: Toast[];
  showToast: (message: string, type?: Toast['type']) => void;
  dismissToast: (id: string) => void;
  refreshStore: () => Promise<void>;
  addToCart: (bookId: number) => Promise<void>;
  removeFromCart: (bookId: number) => Promise<void>;
  toggleWishlist: (bookId: number) => Promise<void>;
  installPromptEvent: any;
  triggerPwaInstall: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<Book[]>([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [installPromptEvent, setInstallPromptEvent] = useState<any>(null);

  const showToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshStore = useCallback(async () => {
    if (!user) {
      setCartItems([]);
      setCartTotal(0);
      setWishlistIds([]);
      setUnreadNotifs(0);
      return;
    }
    try {
      const [cartRes, wishRes, notifRes] = await Promise.all([
        api.getCart(),
        api.getWishlist(),
        api.getNotifications(),
      ]);
      setCartItems(cartRes.items || []);
      setCartTotal(cartRes.total || 0);
      setWishlistIds((wishRes.items || []).map((b: Book) => b.id));
      setUnreadNotifs((notifRes.notifications || []).filter((n: any) => !n.is_read).length);
    } catch {}
  }, [user]);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const triggerPwaInstall = async () => {
    if (!installPromptEvent) {
      showToast('Use your browser menu ("Add to Home Screen") to install BOOKORA.', 'info');
      return;
    }
    installPromptEvent.prompt();
    await installPromptEvent.userChoice;
    setInstallPromptEvent(null);
  };

  const addToCart = async (bookId: number) => {
    if (!user) {
      showToast('Please sign in to add eBooks to your cart.', 'info');
      return;
    }
    const res = await api.addToCart(bookId);
    setCartItems(res.items || []);
    setCartTotal(res.total || 0);
    showToast('Added to cart!', 'success');
  };

  const removeFromCart = async (bookId: number) => {
    const res = await api.removeFromCart(bookId);
    setCartItems(res.items || []);
    setCartTotal(res.total || 0);
  };

  const toggleWishlist = async (bookId: number) => {
    if (!user) {
      showToast('Please sign in to save eBooks to your wishlist.', 'info');
      return;
    }
    const res = await api.toggleWishlist(bookId);
    setWishlistIds((prev) => (res.wishlisted ? [...prev, bookId] : prev.filter((id) => id !== bookId)));
    showToast(res.wishlisted ? 'Saved to Wishlist' : 'Removed from Wishlist', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        cartItems,
        cartTotal,
        wishlistIds,
        unreadNotifs,
        toasts,
        showToast,
        dismissToast,
        refreshStore,
        addToCart,
        removeFromCart,
        toggleWishlist,
        installPromptEvent,
        triggerPwaInstall,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
