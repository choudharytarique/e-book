import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut, Receipt, HelpCircle, Info, Shield, Download, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { api } from '../services/api';

export function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const { showToast, triggerPwaInstall } = useStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  if (!user) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center max-w-md mx-auto space-y-4">
        <User className="w-12 h-12 text-purple-300 mx-auto" />
        <h2 className="font-display text-xl font-bold text-white">Welcome to BOOKORA</h2>
        <p className="text-xs text-slate-400">Sign in to manage your profile, orders, and digital library.</p>
        <Link to="/auth" className="inline-block px-6 py-3 rounded-xl neon-btn text-sm font-semibold text-white">
          Sign In / Register
        </Link>
        <div className="pt-4 border-t border-white/10 flex justify-center gap-4 text-xs text-slate-400">
          <Link to="/about" className="hover:text-white">About</Link>
          <Link to="/support" className="hover:text-white">Help</Link>
          <Link to="/legal" className="hover:text-white">Privacy & Terms</Link>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.updateProfile({ fullName, phone, bio });
      setUser(res.user);
      showToast('Profile updated!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="glass-card rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center font-display text-2xl font-bold text-white">
            {user.full_name.charAt(0)}
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-white">{user.full_name}</h1>
            <p className="text-xs text-slate-400">{user.email} • <span className="uppercase text-cyan-300">{user.role}</span></p>
          </div>
        </div>
        <button
          onClick={triggerPwaInstall}
          className="px-4 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-xs font-semibold text-cyan-200 flex items-center gap-1.5"
        >
          <Download className="w-4 h-4" /> Install App
        </button>
      </div>

      {/* Quick Navigation Links */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Link to="/orders" className="glass-card rounded-2xl p-4 flex items-center gap-3 hover:border-purple-400/40">
          <Receipt className="w-5 h-5 text-purple-300" />
          <span className="text-sm font-medium text-white">Order History</span>
        </Link>
        <Link to="/support" className="glass-card rounded-2xl p-4 flex items-center gap-3 hover:border-purple-400/40">
          <HelpCircle className="w-5 h-5 text-cyan-300" />
          <span className="text-sm font-medium text-white">Help & Support</span>
        </Link>
        <Link to="/about" className="glass-card rounded-2xl p-4 flex items-center gap-3 hover:border-purple-400/40">
          <Info className="w-5 h-5 text-fuchsia-300" />
          <span className="text-sm font-medium text-white">About BOOKORA</span>
        </Link>
        <Link to="/legal" className="glass-card rounded-2xl p-4 flex items-center gap-3 hover:border-purple-400/40">
          <FileText className="w-5 h-5 text-emerald-300" />
          <span className="text-sm font-medium text-white">Privacy & Terms</span>
        </Link>
        {user.role === 'admin' && (
          <Link to="/admin" className="glass-card rounded-2xl p-4 flex items-center gap-3 border-cyan-400/40">
            <Shield className="w-5 h-5 text-cyan-300" />
            <span className="text-sm font-semibold text-cyan-200">Admin Dashboard</span>
          </Link>
        )}
      </div>

      {/* Edit Profile */}
      <form onSubmit={handleSaveProfile} className="glass-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-white">Edit Profile</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone Number"
            className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
          />
        </div>
        <textarea
          rows={2}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Short reader bio..."
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
        />
        <button type="submit" className="px-6 py-2.5 rounded-xl neon-btn text-xs font-semibold text-white">
          Save Profile
        </button>
      </form>

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="glass-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-white">Security</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current Password"
            className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
          />
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New Password (min 8 chars)"
            className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
          />
        </div>
        <div className="flex justify-between items-center">
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white">
            Update Password
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="px-5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs font-semibold text-rose-300 flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </form>
    </div>
  );
}
