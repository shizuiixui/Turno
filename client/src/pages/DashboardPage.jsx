import { startTransition, useCallback, useEffect, useMemo, useRef, useState, ViewTransition } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apartmentAPI, choreAPI, noteAPI, supplyAPI } from '../services/api';
import { DashboardNavbar } from '../components/dashboard/DashbooardNavbar';
import { PriorityBanner } from '../components/dashboard/PriorityBanner';
import { ChoresList } from '../components/dashboard/ChoreList';
import { RestockRadar } from '../components/dashboard/RestockRadar';
import { FridgeBoard } from '../components/dashboard/FridgeBoard';
import { NewTaskModal } from '../components/dashboard/NewTaskModal';
import { RestockRadarView } from '../components/dashboard/RestockRadarView';
import { FridgeBoardView } from '../components/dashboard/FridgeBoardView';
import { ProfileModal } from '../components/dashboard/ProfileModal';

function formatPriorityDueLabel(dateStr) {
  if (!dateStr) return 'Due Today';
  const due = new Date(dateStr);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const diffDays = Math.round((startOfDue - startOfToday) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'Overdue';
  if (diffDays === 0) return 'Due Today';
  if (diffDays === 1) return 'Due Tomorrow';
  if (diffDays <= 7) return `Due in ${diffDays} days`;
  return `Due ${due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

function sortByDueDate(list) {
  return [...list].sort((a, b) => new Date(a.dueDate || 0) - new Date(b.dueDate || 0));
}

export function DashboardPage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const apartmentId = user?.apartmentId;

  const [apartment, setApartment] = useState(null);
  const [chores, setChores] = useState([]);
  const [supplies, setSupplies] = useState([]);
  const [notes, setNotes] = useState([]);

  const [isLoading, setIsLoading] = useState(() => Boolean(apartmentId));
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [activeTab, setActiveTab] = useState('chores');
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [editingChore, setEditingChore] = useState(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [completingId, setCompletingId] = useState(null);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);

  const authActionsRef = useRef({ logout, updateUser, navigate });
  useEffect(() => {
    authActionsRef.current = { logout, updateUser, navigate };
  });

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    startTransition(() => setToast({ message, type }));
    toastTimerRef.current = setTimeout(() => {
      startTransition(() => setToast(null));
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!apartmentId) return;

    let cancelled = false;

    Promise.all([
      apartmentAPI.getById(apartmentId),
      choreAPI.getAll(apartmentId),
      supplyAPI.getAll(apartmentId),
      noteAPI.getAll(apartmentId),
    ])
      .then(([aptRes, choresRes, suppliesRes, notesRes]) => {
        if (cancelled) return;
        setApartment(aptRes.data || null);
        setChores(sortByDueDate(choresRes.data || []));
        setSupplies(suppliesRes.data || []);
        setNotes(notesRes.data || []);
        setError('');
      })
          .catch((err) => {
        if (cancelled) return;

        if (err.status === 401) {
          authActionsRef.current.logout();
          authActionsRef.current.navigate('/', { replace: true });
          return;
        }

        if (err.status === 403) {
          authActionsRef.current.updateUser({ apartmentId: null });
          authActionsRef.current.navigate('/onboarding', { replace: true });
          return;
        }

        setError(err.message || 'Could not load your apartment dashboard.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [apartmentId, reloadKey]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setReloadKey((k) => k + 1);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const handleRetry = () => {
    setIsLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  };

  const handleTabChange = (tabId) => {
    startTransition(() => setActiveTab(tabId));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  
  const priorityChore = useMemo(() => {
    if (chores.length === 0) return null;
    const myName = user?.name?.trim().toLowerCase();
    const myNext = myName
      ? chores.find((c) => c.currentAssignee?.toLowerCase() === myName)
      : null;
    const chosen = myNext || chores[0];
    return {
      ...chosen,
      dueLabel: formatPriorityDueLabel(chosen.dueDate),
    };
  }, [chores, user?.name]);

  // Chore Handlers
  const handleCreateChore = async (payload) => {
    const res = await choreAPI.create({ apartmentId, ...payload });
    const created = res.data;
    setChores((prev) => sortByDueDate([...prev, created]));
    showToast(`Added "${created.title}" to the rotation.`);
  };

  const handleUpdateChore = async (choreId, payload) => {
    const res = await choreAPI.update(choreId, payload);
    const updated = res.data;
    setChores((prev) =>
      sortByDueDate(prev.map((c) => (c._id === choreId ? updated : c)))
    );
    showToast(`Updated "${updated.title}".`);
  };

  const handleCompleteChore = async (choreId) => {
    setCompletingId(choreId);
    try {
      const res = await choreAPI.complete(choreId, {
        completedBy: user?.name || 'Roommate',
      });
      const updated = res.data;
      startTransition(() => {
        setChores((prev) =>
          sortByDueDate(prev.map((c) => (c._id === choreId ? updated : c)))
        );
      });
      showToast(`Nice! Passed "${updated.title}" to ${updated.currentAssignee}.`);
    } catch (err) {
      showToast(err.message || 'Failed to complete chore.', 'error');
    } finally {
      setCompletingId(null);
    }
  };

  const handleDeleteChore = async (choreId) => {
    const previous = chores;
    setChores((prev) => prev.filter((c) => c._id !== choreId));
    try {
      await choreAPI.remove(choreId);
    } catch (err) {
      setChores(previous);
      showToast(err.message || 'Failed to delete chore.', 'error');
    }
  };

  // Supply Handlers
  const handleAddSupply = async (payload) => {
    const res = await supplyAPI.create({ apartmentId, ...payload });
    setSupplies((prev) => [res.data, ...prev]);
    showToast(`Added "${res.data.name}" to Restock Radar.`);
  };

  const handleCycleSupplyStatus = async (supplyId, nextStatus) => {
    const previous = supplies;
    setSupplies((prev) =>
      prev.map((item) =>
        item._id === supplyId ? { ...item, status: nextStatus } : item
      )
    );
    try {
      const res =
        nextStatus === 'in_stock'
          ? await supplyAPI.restock(supplyId, {
              restockedBy: user?.name || 'Roommate',
            })
          : await supplyAPI.update(supplyId, { status: nextStatus });

      if (res.data) {
        setSupplies((prev) =>
          prev.map((item) => (item._id === supplyId ? res.data : item))
        );
      }
    } catch (err) {
      setSupplies(previous);
      showToast(err.message || 'Failed to update supply status.', 'error');
    }
  };

  const handleDeleteSupply = async (supplyId) => {
    const previous = supplies;
    setSupplies((prev) => prev.filter((item) => item._id !== supplyId));
    try {
      await supplyAPI.remove(supplyId);
    } catch (err) {
      setSupplies(previous);
      showToast(err.message || 'Failed to remove supply item.', 'error');
    }
  };

  // Fridge Note Handlers
  const handleAddNote = async (payload) => {
    const res = await noteAPI.create({
      apartmentId,
      author: user?.name || 'Roommate',
      ...payload,
    });
    setNotes((prev) => [res.data, ...prev]);
    showToast('Pinned note to the Fridge Board.');
  };

  <h1 className='sr-only'>Apartment Dashboard</h1>
  const handleDeleteNote = async (noteId) => {
    const previous = notes;
    setNotes((prev) => prev.filter((n) => n._id !== noteId));
    try {
      await noteAPI.remove(noteId);
    } catch (err) {
      setNotes(previous);
      showToast(err.message || 'Failed to remove note.', 'error');
    }
  };

  // Apartment Member Handlers
  const handleRemoveMember = async (memberId) => {
    try {
      const res = await apartmentAPI.removeMember(apartmentId, memberId);
      setApartment(res.data || null);
      setReloadKey((k) => k + 1);
      showToast('Roommate removed from apartment.');
    } catch (err) {
      showToast(err.message || 'Failed to remove member.', 'error');
    }
  };

  const handleLeaveApartment = async () => {
    try {
      await apartmentAPI.leave(apartmentId);
      updateUser({ apartmentId: null });
      navigate('/onboarding', { replace: true });
    } catch (err) {
      showToast(err.message || 'Failed to leave apartment.', 'error');
    }
  };

  const members = apartment?.members || [];

  return (
    <div className="min-h-screen bg-navy-900 text-white">
      <DashboardNavbar
        apartment={apartment}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onNewTask={() => setIsNewTaskOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onRemoveMember={handleRemoveMember}
        onLeaveApartment={handleLeaveApartment}
      />

      {/* Mobile Section Tabs */}
      <div className="border-b border-white/5 bg-navy-900/80 px-6 py-2.5 md:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-5 text-xs">
          {[
            { id: 'chores', label: 'Chores & Turns' },
            { id: 'restock', label: 'Restock Radar' },
            { id: 'fridge', label: 'Fridge Board' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`transition-colors ${
                activeTab === tab.id
                  ? 'font-semibold text-white'
                  : 'font-medium text-white/50 hover:text-white/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {isLoading ? (
          <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-white/60">
            <Loader2 className="h-7 w-7 animate-spin text-brand-pink" />
            <p className="text-sm font-medium">Loading your apartment hub...</p>
          </div>
        ) : error ? (
          <div className="mx-auto max-w-md rounded-2xl border border-red-500/25 bg-red-500/10 p-6 text-center">
            <AlertCircle className="mx-auto h-7 w-7 text-red-400" />
            <h2 className="mt-3 text-base font-bold text-white">Unable to load dashboard</h2>
            <p className="mt-1 text-xs text-red-200/80">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-white/90"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          </div>
        ) : (
          <ViewTransition key={activeTab} enter="fade-in" exit="fade-out" default="none">
            {activeTab === 'restock' ? (
              <RestockRadarView
                supplies={supplies}
                onAdd={handleAddSupply}
                onCycleStatus={handleCycleSupplyStatus}
                onDelete={handleDeleteSupply}
              />
            ) : activeTab === 'fridge' ? (
              <FridgeBoardView
                notes={notes}
                onAdd={handleAddNote}
                onDelete={handleDeleteNote}
              />
            ) : (
              <div className="space-y-8">
                {/* Top: Today's Priority Banner */}
                <PriorityBanner
                  chore={priorityChore}
                  members={members}
                  onComplete={handleCompleteChore}
                  isCompleting={Boolean(priorityChore && completingId === priorityChore._id)}
                />

                {/* Main 2-Column Hub */}
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  {/* Left: Upcoming Chores */}
                  <div className="lg:col-span-7 xl:col-span-8">
                    <ChoresList
                      chores={chores}
                      members={members}
                      onComplete={handleCompleteChore}
                      onEdit={setEditingChore}
                      onDelete={handleDeleteChore}
                      completingId={completingId}
                    />
                  </div>

                  {/* Right: Restock Radar + Fridge Board */}
                  <div className="space-y-8 lg:col-span-5 xl:col-span-4">
                    <RestockRadar
                      supplies={supplies}
                      onAdd={handleAddSupply}
                      onCycleStatus={handleCycleSupplyStatus}
                      onDelete={handleDeleteSupply}
                    />

                    <FridgeBoard
                      notes={notes}
                      onAdd={handleAddNote}
                      onDelete={handleDeleteNote}
                    />
                  </div>
                </div>
              </div>
            )}
          </ViewTransition>
        )}
      </main>

      {/* New / Edit Task Modal */}
      {(isNewTaskOpen || editingChore) && (
        <NewTaskModal
          key={editingChore?._id || 'new'}
          initialChore={editingChore}
          onClose={() => {
            setIsNewTaskOpen(false);
            setEditingChore(null);
          }}
          members={members}
          onCreate={handleCreateChore}
          onUpdate={handleUpdateChore}
        />
      )}

      {/* Profile Settings Modal */}
      {isProfileOpen && (
        <ProfileModal
          onClose={() => setIsProfileOpen(false)}
          onProfileSaved={() => {
            setReloadKey((k) => k + 1);
            showToast('Profile updated!');
          }}
          onPasswordSaved={() => showToast('Password updated!')}
        />
      )}

      {/* Feedback Toast */}
      {toast && (
        <ViewTransition enter="toast-in" exit="toast-out" default="none">
          <div
            role="status"
            aria-live="polite"
            className={`fixed top-20 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-2xl shadow-black/50 ${
              toast.type === 'error'
                ? 'border-red-500/30 bg-red-950/95 text-red-100'
                : 'border-brand-green/30 bg-navy-800/95 text-white'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-green" />
            )}
            <span>{toast.message}</span>
          </div>
        </ViewTransition>
      )}
    </div>
  );
}
