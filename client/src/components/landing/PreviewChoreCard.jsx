import { Check, Trash2 } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
export function PreviewChoreCard() {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Whose turn?</p>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-pink/10">
          <Trash2 className="h-5 w-5 text-brand-pink" />
        </div>
        <div>
          <p className="font-semibold text-navy-900">Take out Trash</p>
          <p className="text-xs text-slate-500 tabular-nums">Every 3 days</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-pink/10 py-1 pl-1 pr-3 text-xs font-semibold text-brand-pink">
          <Avatar name="Angel" color="#FF3366" size="sm" className="ring-0" />
          Angel&apos;s turn
        </span>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 tabular-nums">Due today</span>
      </div>
      <div className="mt-auto pt-5">
        <div className="flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-blue text-sm font-semibold text-white">
          <Check className="h-4 w-4" />
          Mark as Done
        </div>
      </div>
    </div>
  );
}