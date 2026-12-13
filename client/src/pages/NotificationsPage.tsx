import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { api } from '../services/api';
import { NotificationItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export function NotificationsPage() {
  const { user } = useAuth();
  const { refreshStore } = useStore();
  const [items, setItems] = useState<NotificationItem[]>([]);

  const load = () => {
    if (!user) return;
    api.getNotifications().then((res) => setItems(res.notifications || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, [user]);

  const markAll = async () => {
    await api.markAllNotificationsRead();
    load();
    refreshStore();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-white">Notifications</h1>
        {user && items.length > 0 && (
          <button onClick={markAll} className="text-xs text-cyan-300 flex items-center gap-1 hover:underline">
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {!user ? (
        <div className="glass-card rounded-3xl p-8 text-center text-slate-400">Sign in to view your notifications.</div>
      ) : items.length === 0 ? (
        <div className="glass-card rounded-3xl p-8 text-center text-slate-400">You're all caught up!</div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div key={n.id} className={`glass-card rounded-2xl p-4 flex gap-3 ${!n.is_read ? 'border-purple-400/40' : ''}`}>
              <Bell className="w-5 h-5 text-purple-300 shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex justify-between items-center gap-2">
                  <h3 className="font-display font-semibold text-sm text-white">{n.title}</h3>
                  <span className="text-[10px] uppercase font-mono text-cyan-300">{n.type}</span>
                </div>
                <p className="text-xs text-slate-300 mt-1">{n.message}</p>
                <p className="text-[10px] text-slate-500 mt-1.5">{new Date(n.created_at).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
