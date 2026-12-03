import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, KeyRound, ArrowRight, Loader2, LogOut } from 'lucide-react';
import logo from '../assets/logo.png';
import { useAuth } from '../context/AuthContext';
import { apartmentAPI } from '../services/api';
import { Button } from '../components/ui/Button';

export function OnboardingPage() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();

  const [tab, setTab] = useState('create'); // 'create' | 'join'
  const [aptName, setAptName] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await apartmentAPI.create({
        name: aptName.trim(),
        code: customCode.trim() || undefined,
        userId: user?.id,
        members: [
          {
            name: user?.name || 'Roommate',
            avatarColor: user?.avatarColor || '#FF3366',
          },
        ],
      });

      updateUser({ apartmentId: res.data._id });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to create apartment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await apartmentAPI.join({
        code: joinCode.trim().toUpperCase(),
        memberName: user?.name || 'Roommate',
        avatarColor: user?.avatarColor || '#38BDF8',
        userId: user?.id,
      });

      updateUser({ apartmentId: res.data._id });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Apartment code not found');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-900 px-6 py-10 font-sans text-white antialiased flex flex-col">
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between">
        <img src={logo} alt="Turno Logo" className="h-8 w-auto" />
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-white/60 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      {/* Center Card */}
      <div className="mx-auto my-auto w-full max-w-md pt-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Welcome, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-2 text-sm text-white/60">
            Create your apartment hub or join your roommates with an invite code.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-navy-800 p-7 shadow-2xl shadow-black/50">
          {/* Tab Switcher */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-navy-900/70 p-1">
            <button
              type="button"
              onClick={() => {
                setTab('create');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all ${
                tab === 'create'
                  ? 'bg-white text-navy-900 shadow'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              Create Apartment
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('join');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all ${
                tab === 'join'
                  ? 'bg-white text-navy-900 shadow'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              Join with Code
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-brand-pink/30 bg-brand-pink/10 p-3 text-xs text-brand-pink">
              {error}
            </div>
          )}

          {tab === 'create' ? (
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/70">
                  Apartment Name
                </label>
                <input
                  type="text"
                  required
                  value={aptName}
                  onChange={(e) => setAptName(e.target.value)}
                  placeholder="e.g. Apt 123 or Sunset Loft"
                  className="w-full rounded-xl border border-white/10 bg-navy-900/60 px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-brand-pink focus:outline-none focus:ring-1 focus:ring-brand-pink"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/70">
                  Custom Code <span className="text-white/40">(optional)</span>
                </label>
                <input
                  type="text"
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                  placeholder="e.g. APT-123 (auto-generated if blank)"
                  className="w-full rounded-xl border border-white/10 bg-navy-900/60 px-4 py-2.5 font-mono text-sm uppercase tracking-wider text-white placeholder-white/30 focus:border-brand-pink focus:outline-none focus:ring-1 focus:ring-brand-pink"
                />
              </div>

              <Button type="submit" disabled={isSubmitting} className="w-full !mt-6" size="md">
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    Create & Open Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/70">
                  Apartment Invite Code
                </label>
                <input
                  type="text"
                  required
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="TURNO-4B2A"
                  className="w-full rounded-xl border border-white/10 bg-navy-900/60 px-4 py-3 text-center font-mono text-lg font-bold uppercase tracking-[0.2em] text-white placeholder-white/25 focus:border-brand-pink focus:outline-none focus:ring-1 focus:ring-brand-pink"
                />
              </div>

              <Button type="submit" disabled={isSubmitting || !joinCode.trim()} className="w-full !mt-6" size="md">
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Joining...
                  </>
                ) : (
                  <>
                    Join Apartment
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}