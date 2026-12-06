import { useEffect, useState } from 'react';
import { X, Loader2, RefreshCw, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const FREQUENCY_OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'every_3_days', label: 'Every 3 Days' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Biweekly' },
];

function toDateInputValue(dateStr) {
  const d = dateStr ? new Date(dateStr) : new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function NewTaskModal({ onClose, members = [], onCreate, initialChore = null, onUpdate }) {
  const { user } = useAuth();
  const isEditing = Boolean(initialChore);

  const memberNames = members.length > 0
    ? members.map((m) => m.name).filter(Boolean)
    : user?.name
      ? [user.name]
      : [];

  const [title, setTitle] = useState(() => initialChore?.title || '');
  const [frequency, setFrequency] = useState(() => initialChore?.frequency || 'weekly');
  const [dueDate, setDueDate] = useState(() => toDateInputValue(initialChore?.dueDate));
  const [rotationOrder, setRotationOrder] = useState(() =>
    initialChore?.rotationOrder?.length ? initialChore.rotationOrder : memberNames
  );
  const [currentAssignee, setCurrentAssignee] = useState(
    () => initialChore?.currentAssignee || memberNames[0] || user?.name || ''
  );
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shake, setShake] = useState(false);
  const handleBackdropClick = () => {
    setShake(true);
    setTimeout(() => setShake(false), 300);
  };

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const toggleRotationMember = (name) => {
    setRotationOrder((prev) => {
      const exists = prev.includes(name);
      const next = exists ? prev.filter((n) => n !== name) : [...prev, name];
      if (next.length > 0 && !next.includes(currentAssignee)) {
        setCurrentAssignee(next[0]);
      } else if (next.length === 0) {
        setCurrentAssignee('');
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a chore title.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      const finalRotation = rotationOrder.length > 0 ? rotationOrder : memberNames;
      const finalAssignee = currentAssignee || finalRotation[0] || user?.name || 'Unassigned';

      const payload = {
        title: title.trim(),
        frequency,
        dueDate: dueDate ? new Date(`${dueDate}T12:00:00`).toISOString() : new Date().toISOString(),
        rotationOrder: finalRotation,
        currentAssignee: finalAssignee,
      };

      if (isEditing) {
        await onUpdate(initialChore._id, payload);
      } else {
        await onCreate(payload);
      }

      onClose();
    } catch (err) {
      setError(err.message || (isEditing ? 'Failed to update task.' : 'Failed to create task. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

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
        aria-labelledby="new-task-title"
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

        <h2 id="new-task-title" className="text-xl font-bold text-white">
          {isEditing ? 'Edit Recurring Task' : 'New Recurring Task'}
        </h2>
        <p className="mt-1 text-xs text-white/55">
          Add a chore and Turno will auto-rotate turns when it&apos;s marked done.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Chore Title */}
          <div>
            <label htmlFor="task-title" className="mb-1.5 block text-xs font-semibold text-white/80">
              Chore Name
            </label>
            <input
              id="task-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Take Out Trash & Recycling"
              className="w-full rounded-xl border border-white/10 bg-navy-900/70 px-3.5 py-2.5 text-sm text-white placeholder-white/35 focus:border-brand-pink focus:outline-none"
            />
          </div>

          {/* Frequency + Due Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-frequency" className="mb-1.5 block text-xs font-semibold text-white/80">
                Frequency
              </label>
              <div className='relative'>
              <select
                id="task-frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full appearance-none rounded-xl border border-white/10 bg-navy-900/70 py-2.5 pl-3.5 pr-9 text-sm text-white focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30"
              >
                {FREQUENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-navy-900 text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
              className='pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55'
              aria-hidden='true'
              />
              </div>
            </div>

            <div>
              <label htmlFor="task-due" className="mb-1.5 block text-xs font-semibold text-white/80">
                First Due Date
              </label>
              <input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-navy-900/70 px-3 py-2.5 text-sm text-white [color-scheme:dark] focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30"
              />
            </div>
          </div>

          {/* Rotation Roommates */}
          {memberNames.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80">
                  <RefreshCw className="h-3.5 w-3.5 text-[#93C5FD]" />
                  Rotation Order
                </span>
                <span className="text-[11px] text-white/45">Click to toggle</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {memberNames.map((name) => {
                  const selected = rotationOrder.includes(name);
                  const member = members.find((m) => m.name === name);
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => toggleRotationMember(name)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                        selected
                          ? 'border-brand-pink/60 bg-brand-pink/15 text-white'
                          : 'border-white/10 bg-navy-900/40 text-white/45 hover:border-white/25 hover:text-white/75'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: member?.avatarColor || '#FF3366' }}
                        className="flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white"
                      >
                        {name.charAt(0).toUpperCase()}
                      </span>
                      <span>{name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* First Turn Assignee */}
          {rotationOrder.length > 0 && (
            <div>
              <label htmlFor="task-assignee" className="mb-1.5 block text-xs font-semibold text-white/80">
                Who Goes First?
              </label>
              <div className='relative'>
              <select
                id="task-assignee"
                value={currentAssignee}
                onChange={(e) => setCurrentAssignee(e.target.value)}
                className="w-full appearance-none rounded-xl border border-white/10 bg-navy-900/70 py-2.5 pl-3.5 pr-9 text-sm text-white focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/30"
              >
                {rotationOrder.map((name) => (
                  <option key={name} value={name} className="bg-navy-900 text-white">
                    {name}
                  </option>
                ))}
              </select>
              <ChevronDown 
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55"
                aria-hidden="true"
              />
              </div>
            </div>
          )}

          {/* Actions */}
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
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-pink px-5 py-2.5 text-xs font-semibold text-white transition-[background-color,transform] hover:bg-brand-pink/90 active:scale-[0.98] disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  {isEditing ? 'Saving…' : 'Creating…'}
                </>
              ) : isEditing ? (
                'Save Changes'
              ) : (
                'Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
