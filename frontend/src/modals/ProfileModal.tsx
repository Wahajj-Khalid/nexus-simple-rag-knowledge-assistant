import React, { useState } from 'react';
import { fetchApi } from '../api/client';

interface ProfileProps {
  isOpen: boolean;
  onClose: () => void;
  userId: number;
  currentUsername: string;
  onUpdateUsername: (newName: string) => void;
}

export const ProfileModal: React.FC<ProfileProps> = ({
  isOpen,
  onClose,
  userId,
  currentUsername,
  onUpdateUsername,
}) => {
  const [tab, setTab] = useState<'username' | 'password'>('username');
  const [newUsername, setNewUsername] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [isError, setIsError] = useState(false);

  if (!isOpen) return null;

  const handleSaveUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setIsError(false);

    if (!newUsername.trim()) return;

    try {
      await fetchApi('/auth/change-username', {
        method: 'POST',
        body: JSON.stringify({ user_id: userId, new_username: newUsername.trim() }),
      });
      onUpdateUsername(newUsername.trim());
      setMsg('Username updated successfully.');
      setNewUsername('');
    } catch (err: any) {
      setIsError(true);
      setMsg(err.message);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setIsError(false);

    if (newPassword !== confirmPassword) {
      setIsError(true);
      setMsg('New passwords do not match.');
      return;
    }

    try {
      await fetchApi('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          user_id: userId,
          old_password: oldPassword,
          new_password: newPassword,
        }),
      });
      setMsg('Password updated successfully.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setIsError(true);
      setMsg(err.message);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#2e3040] rounded-2xl w-full max-w-sm p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-[#2a2c3a] pb-3">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Profile Settings</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold text-sm">
            Close
          </button>
        </div>

        <div className="flex bg-slate-100 dark:bg-[#121318] p-1 rounded-xl border border-slate-200 dark:border-[#2a2c3a]">
          <button
            type="button"
            onClick={() => { setTab('username'); setMsg(''); }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
              tab === 'username' ? 'bg-white dark:bg-[#20222c] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Change Username
          </button>
          <button
            type="button"
            onClick={() => { setTab('password'); setMsg(''); }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
              tab === 'password' ? 'bg-white dark:bg-[#20222c] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Change Password
          </button>
        </div>

        {msg && (
          <div className={`text-xs font-semibold ${isError ? 'text-red-500' : 'text-emerald-500'}`}>
            {msg}
          </div>
        )}

        {tab === 'username' ? (
          <form onSubmit={handleSaveUsername} className="space-y-3">
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Current Username</label>
              <input
                type="text"
                disabled
                value={currentUsername}
                className="w-full bg-slate-100 dark:bg-[#121318] border border-slate-200 dark:border-[#2a2c3a] text-slate-500 dark:text-slate-400 text-xs p-2.5 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">New Username</label>
              <input
                type="text"
                required
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-2.5 rounded-xl outline-none"
                placeholder="Enter new username"
              />
            </div>
            {/* Soft-Tint Emerald Pill Button matching input_file_73.png */}
            <button
              type="submit"
              className="w-full bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs py-2.5 rounded-xl font-bold transition shadow-sm"
            >
              Save Username
            </button>
          </form>
        ) : (
          <form onSubmit={handleSavePassword} className="space-y-3">
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Current Password</label>
              <input
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-2.5 rounded-xl outline-none"
                placeholder="Enter current password"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-2.5 rounded-xl outline-none"
                placeholder="Enter new password"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-2.5 rounded-xl outline-none"
                placeholder="Confirm new password"
              />
            </div>
            {/* Soft-Tint Indigo Pill Button matching input_file_74.png */}
            <button
              type="submit"
              className="w-full bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-300 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400 text-xs py-2.5 rounded-xl font-bold transition shadow-sm"
            >
              Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
};