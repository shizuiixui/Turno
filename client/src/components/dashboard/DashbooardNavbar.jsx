import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Plus, Copy, Check, LogOut, Users, UserMinus, DoorOpen } from 'lucide-react';
import logo from '../../assets/logo.png';
import { useAuth } from '../../context/AuthContext';

const TABS = [
  { id: 'chores', label: 'Chores & Turns' },
  { id: 'restock', label: 'Restock Radar' },
  { id: 'fridge', label: 'Fridge Board' },
];

export function DashboardNavbar({
  apartment,
  activeTab,
  onTabChange,
  onNewTask,
  onOpenProfile,
  onRemoveMember,
  onLeaveApartment,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [modalShake, setModalShake] = useState(false);
  const menuRef = useRef(null);

  const triggerShake = () => {
    setModalShake(true);
    setTimeout(() => setModalShake(false), 300);
  };

  const isOwner = apartment?.ownerId
    ? apartment.ownerId === user?.id
    : apartment?.members?.[0]?.name?.toLowerCase() === user?.name?.toLowerCase();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopyCode = async () => {
    if (!apartment?.code) return;
    await navigator.clipboard.writeText(apartment.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initial = user?.name?.charAt(0).toUpperCase() || 'T';

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-white/5 bg-navy-900/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        {/* Left: Logo + Apartment Code Pill */}    
        <div className="flex items-center gap-4">
          <img src={logo} alt="Turno Logo" width={112} height={32} className="h-8 w-auto" />

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full bg-[#E9EFFA] px-3.5 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-white"
            >
              <span className="h-2 w-2 rounded-full bg-brand-green" />
              <span className="font-mono tracking-wide">
                {apartment?.code || 'APT'}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-navy-900/70" />
            </button>

            {menuOpen && (
              <div className="absolute left-0 mt-2 w-72 rounded-2xl border border-white/10 bg-navy-800 p-4 shadow-2xl shadow-black/60">
                <p className="text-xs font-semibold text-white">
                  {apartment?.name || 'My Apartment'}
                </p>
                <p className="mt-0.5 text-[11px] text-white/50">
                  Share this code with roommates
                </p>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="mt-3 flex w-full items-center justify-between rounded-xl border border-white/10 bg-navy-900/70 px-3 py-2 text-xs font-mono text-white transition-colors hover:border-white/25"
                >
                  <span>{apartment?.code}</span>
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-brand-green" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-white/50" />
                  )}
                </button>

                {apartment?.members?.length > 0 && (
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] text-white/50">
                      <Users className="h-3 w-3" aria-hidden="true" />
                      <span>Roommates ({apartment.members.length})</span>
                    </div>
                    <ul className="space-y-1.5">
                      {apartment.members.map((m, idx) => {
                        const isMemberOwner = apartment.ownerId
                          ? m.userId === apartment.ownerId
                          : idx === 0;
                        const isSelf =
                          (m.userId && m.userId === user?.id) ||
                          m.name?.toLowerCase() === user?.name?.toLowerCase();

                        return (
                          <li
                            key={m._id || idx}
                            className="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-2.5 py-1.5"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                style={{ backgroundColor: m.avatarColor || '#FF3366' }}
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                              />
                              <span className="truncate text-xs font-medium text-white/90">
                                {m.name}
                              </span>
                              {isMemberOwner && (
                                <span className="shrink-0 rounded bg-brand-pink/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-brand-pink">
                                  Owner
                                </span>
                              )}
                            </div>

                            {isOwner && !isSelf && m._id && (
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuOpen(false);
                                  setMemberToRemove(m);
                                }}
                                aria-label={`Remove ${m.name}`}
                                title={`Remove ${m.name}`}
                                className="shrink-0 rounded p-1 text-white/45 transition-colors hover:bg-red-500/20 hover:text-red-400"
                              >
                                <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Leave Apartment */}
                <div className="mt-3 border-t border-white/10 pt-3">
                  {confirmLeave ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-red-300">
                        Leave apartment?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isLeaving}
                          onClick={async () => {
                            setIsLeaving(true);
                            try {
                              await onLeaveApartment?.();
                              setMenuOpen(false);
                            } finally {
                              setIsLeaving(false);
                              setConfirmLeave(false);
                            }
                          }}
                          className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          {isLeaving ? 'Leaving…' : 'Yes'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmLeave(false)}
                          className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/75 hover:bg-white/20"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmLeave(true)}
                      className="flex w-full items-center gap-2 rounded-lg text-xs font-medium text-red-400 transition-colors hover:text-red-300"
                    >
                      <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Leave Apartment
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Section Tabs */}
        <nav className="hidden items-center gap-7 md:flex">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`text-sm transition-colors ${
                activeTab === tab.id
                  ? 'font-semibold text-white'
                  : 'font-medium text-white/50 hover:text-white/85'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Right: Avatar + New Task Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenProfile}
            title={`${user?.name || 'Profile'} — Edit profile`}
            aria-label="Open profile settings"
            style={{ backgroundColor: user?.avatarColor || '#FF3366' }}
            className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white ring-2 ring-white/15 transition-transform hover:scale-105 hover:ring-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
          >
            {initial}
          </button>

          <button
            type="button"
            onClick={onNewTask}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 transition-[background-color,transform] hover:bg-white/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>New Task</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmSignOut(true)}
            aria-label="Sign out"
            title="Sign out"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/65 transition-colors hover:border-brand-pink/40 hover:bg-brand-pink/15 hover:text-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
      {confirmSignOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-navy-900/80 backdrop-blur-md"
            onClick={triggerShake}
            aria-hidden="true"
          />

          {/* Sign Out Modal Card */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="signout-modal-title"
            className={`relative w-full max-w-sm rounded-2xl border border-white/10 bg-navy-800 p-6 shadow-2xl shadow-black/60 transition-transform duration-150 ${
              modalShake ? 'scale-[1.02]' : 'scale-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-pink/15 text-brand-pink">
                <LogOut className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 id="signout-modal-title" className="text-base font-bold text-white">
                  Sign out of Turno?
                </h2>
                <p className="mt-0.5 text-xs text-white/60">
                  You&apos;ll need to log back in to view your apartment hub.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmSignOut(false)}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-white/75 transition-colors hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmSignOut(false);
                  handleLogout();
                }}
                className="rounded-xl bg-brand-pink px-4 py-2 text-xs font-semibold text-white transition-[background-color,transform] hover:bg-brand-pink/90 active:scale-[0.98]"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Member Confirmation Modal */}
      {memberToRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-navy-900/80 backdrop-blur-md"
            onClick={triggerShake}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="remove-member-title"
            className={`relative w-full max-w-sm rounded-2xl border border-white/10 bg-navy-800 p-6 shadow-2xl shadow-black/60 transition-transform duration-150 ${
              modalShake ? 'scale-[1.02]' : 'scale-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
                <UserMinus className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 id="remove-member-title" className="text-base font-bold text-white">
                  Remove {memberToRemove.name}?
                </h2>
                <p className="mt-0.5 text-xs text-white/60">
                  They&apos;ll lose access to this apartment and be removed from chore rotations.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isRemoving}
                onClick={() => setMemberToRemove(null)}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-white/75 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isRemoving}
                onClick={async () => {
                  setIsRemoving(true);
                  try {
                    await onRemoveMember?.(memberToRemove._id);
                    setMemberToRemove(null);
                  } finally {
                    setIsRemoving(false);
                  }
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-[background-color,transform] hover:bg-red-700 active:scale-[0.98] disabled:opacity-50"
              >
                {isRemoving ? 'Removing…' : 'Remove Member'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Leave Apartment Confirmation Modal */}
      {confirmLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-navy-900/80 backdrop-blur-md"
            onClick={triggerShake}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-apt-title"
            className={`relative w-full max-w-sm rounded-2xl border border-white/10 bg-navy-800 p-6 shadow-2xl shadow-black/60 transition-transform duration-150 ${
              modalShake ? 'scale-[1.02]' : 'scale-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
                <DoorOpen className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 id="leave-apt-title" className="text-base font-bold text-white">
                  Leave {apartment?.name || 'this apartment'}?
                </h2>
                <p className="mt-0.5 text-xs text-white/60">
                  {isOwner
                    ? 'You are the owner. Leaving will transfer ownership to the next roommate.'
                    : 'You will be removed from all chore rotations and need an invite code to rejoin.'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isLeaving}
                onClick={() => setConfirmLeave(false)}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-white/75 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isLeaving}
                onClick={async () => {
                  setIsLeaving(true);
                  try {
                    await onLeaveApartment?.();
                    setConfirmLeave(false);
                  } finally {
                    setIsLeaving(false);
                  }
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-[background-color,transform] hover:bg-red-700 active:scale-[0.98] disabled:opacity-50"
              >
                {isLeaving ? 'Leaving…' : 'Leave Apartment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}