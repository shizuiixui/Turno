import { Check, Loader2, Sparkles } from 'lucide-react';

export function PriorityBanner({ chore, members = [], onComplete, isCompleting }) {
  if (!chore) {
    return (
      <section className="rounded-2xl border border-white/15 bg-navy-800/40 px-6 py-7">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
          Today&apos;s Priority
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">All caught up!</h2>
            <p className="mt-1 text-sm text-white/60">
              No urgent chores right now. Click &ldquo;New Task&rdquo; to add one.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-green/15 px-3.5 py-1.5 text-xs font-semibold text-brand-green">
            <Sparkles className="h-3.5 w-3.5" />
            Drama-free zone
          </span>
        </div>
      </section>
    );
  }

  const assignedName = chore.currentAssignee || 'Unassigned';
  const member = members.find(
    (m) => m.name?.toLowerCase() === assignedName.toLowerCase()
  );
  const avatarColor = member?.avatarColor || '#FF3366';

  return (
    <section className="rounded-2xl border border-white/25 bg-navy-800/35 px-6 py-6 sm:px-8 sm:py-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Priority Info */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#93C5FD]">
            Today&apos;s Priority
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {chore.title}
          </h2>

          {/* Pills Row */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
            <span
              style={{
                backgroundColor: `${avatarColor}26`,
                borderColor: `${avatarColor}66`,
              }}
              className="inline-flex items-center gap-2 rounded-full border py-1 pl-1.5 pr-3 text-xs font-semibold text-white"
            >
              <span
                style={{ backgroundColor: avatarColor }}
                className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
              >
                {assignedName.charAt(0).toUpperCase()}
              </span>
              {assignedName}&apos;s Turn
            </span>

            <span className="inline-flex items-center rounded-full bg-[#E9EFFA] px-3 py-1 text-xs font-semibold text-navy-900">
              {chore.dueLabel || 'Due Today'}
            </span>
          </div>
        </div>

        {/* Right: Mark as Done Button */}
        <button
          type="button"
          disabled={isCompleting}
          onClick={() => onComplete(chore._id)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-green px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-green/20 transition-[background-color,transform] hover:bg-brand-green/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60 sm:min-w-[200px]"
        >
          {isCompleting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Passing baton...
            </>
          ) : (
            <>
              <Check className="h-4 w-4 stroke-[2.5]" />
              Mark as Done
            </>
          )}
        </button>
      </div>
    </section>
  );
}