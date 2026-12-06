import { startTransition, useState, ViewTransition } from 'react';
import { Check, Loader2, Trash2, Pencil } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const FREQUENCY_LABELS = {
  daily: 'Daily',
  every_3_days: 'Every 3 Days',
  weekly: 'Weekly',
  biweekly: 'Biweekly',
};

function formatDueDate(dateStr) {
  if (!dateStr) return 'Today';
  const due = new Date(dateStr);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const diffDays = Math.round((startOfDue - startOfToday) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'Overdue';
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays <= 7) return `In ${diffDays} days`;
  return due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatTimeAgo(dateStr) {
  if (!dateStr) return '';
  const diffSec = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function ChoresList({ chores = [], members = [], onComplete, onEdit, onDelete, completingId }) {
  const { user } = useAuth();
  const [filter, setFilter] = useState('all');
  const [ confirmDeleteId, setConfirmDeleteId ] = useState(null);

  const myName = user?.name?.trim() || '';
    const otherMembers = members.filter(
    (m) => m.name?.toLowerCase() !== myName.toLowerCase()
  );

  const myChoresCount = chores.filter(
    (c) => c.currentAssignee?.toLowerCase() === myName.toLowerCase()
  ).length;

  const filteredChores = chores.filter((chore) => {
    if (filter === 'all') return true;
    if (filter === 'mine') {
      return chore.currentAssignee?.toLowerCase() === myName.toLowerCase();
    }
    return chore.currentAssignee?.toLowerCase() === filter.toLowerCase();
  });
  const memberMap = new Map(
    members.map((m) => [m.name?.toLowerCase(), m])
  );

  return (
    <section>
      {/* Header + Filter Tabs */}
      <div className="mb-4 flex flex-wrap items-baseline gap-x-5 gap-y-2">
        <h3 className="text-lg font-bold text-white">Upcoming Chores</h3>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <button
            type="button"
            onClick={() => startTransition(() => setFilter('all'))}
            className={`transition-colors ${
              filter === 'all' ? 'font-semibold text-white' : 'text-white/50 hover:text-white/80'
            }`}
          >
            All Chores ({chores.length})
          </button>

          <button
            type="button"
            onClick={() => startTransition(() => setFilter('mine'))}
            className={`transition-colors ${
              filter === 'mine' ? 'font-semibold text-white' : 'text-white/50 hover:text-white/80'
            }`}
          >
            My Turns ({myChoresCount})
          </button>

             {otherMembers.map((m) => {
            const count = chores.filter(
              (c) => c.currentAssignee?.toLowerCase() === m.name.toLowerCase()
            ).length;
            return (
              <button
                key={m._id || m.name}
                type="button"
                onClick={() => startTransition(() => setFilter(m.name))}
                className={`transition-colors ${
                  filter === m.name
                    ? 'font-semibold text-white'
                    : 'text-white/50 hover:text-white/80'
                }`}
              >
                {m.name}&apos;s Turn ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Chore Cards Stack */}
      {filteredChores.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-navy-800/40 p-8 text-center text-sm text-white/50">
          No chores in this view yet. Click <span className="font-semibold text-white">+ New Task</span> to create one.
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredChores.map((chore) => {
            const assignee = chore.currentAssignee || 'Unassigned';
            const member = memberMap.get(assignee.toLowerCase());
            const isMine = assignee.toLowerCase() === myName.toLowerCase();
            const avatarColor = member?.avatarColor || (isMine ? '#FF3366' : '#0284C7');
            const isCompleting = completingId === chore._id;
            const dueText = formatDueDate(chore.dueDate);
            const isOverdue = dueText === 'Overdue';
            const lastHistory = chore.history?.length
              ? chore.history[chore.history.length - 1]
              : null;

            return (
              <ViewTransition key={chore._id}>
                <div
                  className="group flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-4 text-navy-900 shadow-sm transition-transform duration-150 hover:-translate-y-0.5"
                >
                {/* Left: Completion Circle + Title & Meta */}
                <div className="flex min-w-0 items-center gap-3.5">
                  <button
                    type="button"
                    disabled={isCompleting}
                    onClick={() => onComplete(chore._id)}
                     aria-label={`Mark ${chore.title} as done`}
                    title="Mark done & pass the baton"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-slate-300 bg-slate-50 text-slate-300 transition-[background-color,border-color,color,transform] hover:border-brand-green hover:bg-brand-green hover:text-white focus-visible:border-brand-green focus-visible:bg-brand-green focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green/50 active:scale-95 disabled:opacity-60"
                  >
                    {isCompleting ? (
                      <Loader2 className="h-4 w-4 animate-spin text-navy-900" />
                    ) : (
                      <Check className="h-5 w-5 stroke-[2.5]" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-bold text-navy-900 sm:text-base">
                      {chore.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Frequency: {FREQUENCY_LABELS[chore.frequency] || 'Weekly'} • Due:{' '}
                          <span className={isOverdue ? 'font-semibold text-red-600' : 'font-medium text-navy-900/80'}>
                        {dueText}
                      </span>
                    </p>
                    {lastHistory && (
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Last done by{' '}
                        <span className="font-medium text-slate-500">{lastHistory.completedBy}</span>{' '}
                        • {formatTimeAgo(lastHistory.completedAt)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Roommate Turn Pill + Hover Delete */}
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    style={{ backgroundColor: `${avatarColor}26` }}
                    className="inline-flex items-center gap-2 rounded-full py-1 pl-1.5 pr-3 text-xs font-semibold text-navy-900"
                  >
                    <span
                      style={{ backgroundColor: avatarColor }}
                      className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                    >
                      {assignee.charAt(0).toUpperCase()}
                    </span>
                    <span className="hidden sm:inline">{assignee}&apos;s Turn</span>
                    <span className="sm:hidden">{assignee}</span>
                  </span>

                  {confirmDeleteId !== chore._id && (
                    <button
                      type="button"
                      onClick={() => onEdit?.(chore)}
                      aria-label={`Edit ${chore.title}`}
                      title="Edit chore"
                      className="rounded-lg p-1.5 text-slate-400 transition-[background-color,color] hover:bg-slate-100 hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  {confirmDeleteId === chore._id ? (
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] font-semibold text-red-600">Delete?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(chore._id);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-red-700"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-200"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(chore._id)}
                      aria-label={`Delete ${chore.title}`}
                      title="Delete chore"
                      className="rounded-lg p-1.5 text-slate-400 transition-[background-color,color] hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
              </ViewTransition>
            );
          })}
        </div>
      )}
    </section>
  );
}