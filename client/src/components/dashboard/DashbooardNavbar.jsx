import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Plus, Copy, Check, LogOut, Users } from 'lucide-react';
import logo from '../../assets/logo.png';
import { useAuth } from '../../context/AuthContext';

const TABS = [
  { id: 'chores', label: 'Chores & Turns' },
  { id: 'restock', label: 'Restock Radar' },
  { id: 'fridge', label: 'Fridge Board' },
];

export function DashboardNavbar({ apartment, activeTab, onTabChange, onNewTask, onOpenProfile }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef(null);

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
              <div className="absolute left-0 mt-2 w-60 rounded-2xl border border-white/10 bg-navy-800 p-4 shadow-2xl shadow-black/60">
                <p className="text-xs font-semibold text-white">
                  {apartment?.name || 'My Apartment'}
                </p>
                <p className="mt-0.5 text-[11px] text-white/50">
                  Share this code with roommates
                </p>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="mt-3 flex w-full items-center justify-between rounded-xl border border-white/10 bg-navy-900/70 px-3 py-2 text-xs font-mono text-white hover:border-white/25 transition-colors"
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
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] text-white/50">
                      <Users className="h-3 w-3" />
                      <span>Roommates ({apartment.members.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {apartment.members.map((m, idx) => (
                        <span
                          key={m._id || idx}
                          className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] text-white/80"
                        >
                          {m.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-3 flex w-full items-center gap-2 rounded-lg border-t border-white/10 pt-3 text-xs font-medium text-brand-pink hover:text-brand-pink/80"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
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
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>New Task</span>
          </button>
        </div>
      </div>
    </header>
  );
}