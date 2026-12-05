import { useState } from 'react';
import { X, Loader2, Eye, EyeOff, Check, User, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const AVATAR_COLORS = [
  '#FF3366',
  '#38BDF8',
  '#22C55E',
  '#A855F7',
  '#F59E0B',
  '#EC4899',
  '#14B8A6',
  '#6366F1',
];

export function ProfileModal({ onClose, onProfileSaved, onPasswordSaved }) {
  const { user, updateUser } = useAuth();

  const [section, setSection] = useState('profile'); // 'profile' | 'password'
  const [shake, setShake] = useState(false);

  // Profile state
  const [name, setName] = useState(() => user?.name || '');
  const [avatarColor, setAvatarColor] = useState(() => user?.avatarColor || '#FF3366');
  const [profileError, setProfileError] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const handleBackdropClick = () => {
    setShake(true);
    setTimeout(() => setShake(false), 300);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setProfileError('Name cannot be empty.');
      return;
    }

    setProfileError('');
    setIsSavingProfile(true);
    try {
      const res = await authAPI.updateProfile({
        name: name.trim(),
        avatarColor,
      });
      updateUser(res.user);
      onProfileSaved?.(res.user);
      onClose();
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setIsSavingPassword(true);
    try {
      await authAPI.changePassword({ currentPassword, newPassword });
      onPasswordSaved?.();
      onClose();
    } catch (err) {
      setPasswordError(err.message || 'Failed to change password.');
    } finally {
      setIsSavingPassword(false);
    }
  };

  const previewInitial = (name.trim() || user?.name || 'T').charAt(0).toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-navy-900/80 backdrop-blur-md"
        onClick={handleBackdropClick}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        className={`relative max-h-[90vh] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-navy-800 p-6 shadow-2xl shadow-black/60 transition-transform duration-150 sm:p-7 ${
          shake ? 'scale-[1.02]' : 'scale-100'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-white/50 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Header + Avatar Preview */}
        <div className="flex items-center gap-3.5">
          <div
            style={{ backgroundColor: avatarColor }}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white ring-2 ring-white/20"
          >
            {previewInitial}
          </div>
          <div className="min-w-0">
            <h2 id="profile-modal-title" className="text-xl font-bold text-white">
              Profile Settings
            </h2>
            <p className="truncate text-xs text-white/55">{user?.email}</p>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl bg-navy-900/70 p-1">
          <button
            type="button"
            onClick={() => setSection('profile')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
              section === 'profile'
                ? 'bg-white text-navy-900'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            Profile
          </button>
          <button
            type="button"
            onClick={() => setSection('password')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
              section === 'password'
                ? 'bg-white text-navy-900'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Password
          </button>
        </div>

        {/* Profile Tab */}
        {section === 'profile' ? (
          <form onSubmit={handleProfileSubmit} className="mt-5 space-y-5">
            {profileError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                {profileError}
              </div>
            )}

            <div>
              <label htmlFor="profile-name" className="mb-1.5 block text-xs font-semibold text-white/80">
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-white/10 bg-navy-900/70 px-3.5 py-2.5 text-sm text-white placeholder-white/35 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30"
              />
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold text-white/80">
                Avatar Color
              </span>
              <div className="flex flex-wrap gap-2.5">
                {AVATAR_COLORS.map((hex) => {
                  const selected = avatarColor.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setAvatarColor(hex)}
                      aria-label={`Select color ${hex}`}
                      style={{ backgroundColor: hex }}
                      className={`flex h-8 w-8 items-center justify-center rounded-full transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        selected ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-navy-800' : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      {selected && <Check className="h-4 w-4 stroke-[3] text-white" aria-hidden="true" />}
                    </button>
                  );
                })}

                {/* Custom Color Picker Swatch */}
                <label
                  title="Pick any custom color"
                  className="relative flex h-8 w-8 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-white/25 bg-gradient-to-tr from-pink-500 via-yellow-400 to-cyan-400 transition-transform hover:scale-110"
                >
                  <input
                    type="color"
                    aria-label="Pick custom avatar color"
                    value={avatarColor}
                    onChange={(e) => setAvatarColor(e.target.value)}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                  <span className="text-xs font-bold text-navy-900 drop-shadow">+</span>
                </label>
              </div>

              {/* Live Chore Pill Preview */}
              <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                <span className="text-xs font-medium text-slate-500">Chore tag preview</span>
                <span
                  style={{ backgroundColor: `${avatarColor}26` }}
                  className="inline-flex items-center gap-2 rounded-full py-1 pl-1.5 pr-3 text-xs font-semibold text-navy-900"
                >
                  <span
                    style={{ backgroundColor: avatarColor }}
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  >
                    {previewInitial}
                  </span>
                  <span>{name.trim() || 'Your'}&apos;s Turn</span>
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-white/70 transition-colors hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-pink px-5 py-2.5 text-xs font-semibold text-white transition-[background-color,transform] hover:bg-brand-pink/90 active:scale-[0.98] disabled:opacity-60"
              >
                {isSavingProfile ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Saving…
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        ) : (
          /* Password Tab */
          <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-4">
            {passwordError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                {passwordError}
              </div>
            )}

            <div>
              <label htmlFor="current-password" className="mb-1.5 block text-xs font-semibold text-white/80">
                Current Password
              </label>
              <input
                id="current-password"
                type={showPasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full rounded-xl border border-white/10 bg-navy-900/70 px-3.5 py-2.5 text-sm text-white placeholder-white/35 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30"
              />
            </div>

            <div>
              <label htmlFor="new-password" className="mb-1.5 block text-xs font-semibold text-white/80">
                New Password
              </label>
              <input
                id="new-password"
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-xl border border-white/10 bg-navy-900/70 px-3.5 py-2.5 text-sm text-white placeholder-white/35 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30"
              />
            </div>

            <div>
              <label htmlFor="confirm-password" className="mb-1.5 block text-xs font-semibold text-white/80">
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type={showPasswords ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded-xl border border-white/10 bg-navy-900/70 px-3.5 py-2.5 text-sm text-white placeholder-white/35 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white/55 hover:text-white"
            >
              {showPasswords ? <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Eye className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{showPasswords ? 'Hide passwords' : 'Show passwords'}</span>
            </button>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-white/70 transition-colors hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingPassword}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-pink px-5 py-2.5 text-xs font-semibold text-white transition-[background-color,transform] hover:bg-brand-pink/90 active:scale-[0.98] disabled:opacity-60"
              >
                {isSavingPassword ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Updating…
                  </>
                ) : (
                  'Update Password'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}