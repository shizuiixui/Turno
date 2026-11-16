import { useState } from 'react';
import { Check, Trash2, ArrowRight } from 'lucide-react';
import { Avatar } from '../ui/Avatar';

export function PreviewChoreCard() {
  const [current, setCurrent] = useState('Angel');
  const isAngel = current === 'Angel';

  const handleToggle = () => {
    setCurrent((prev) => (prev === 'Angel' ? 'Cindy' : 'Angel'));
  };

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 p-4">
      {/* Top Header with Due Date */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Whose turn?</p>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
          Due today
        </span>
      </div>

      {/* Chore Title & Recurrence */}
      <div className="mt-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-pink/10">
          <Trash2 className="h-5 w-5 text-brand-pink" />
        </div>
        <div>
          <p className="font-semibold text-navy-900">Take out Trash</p>
          <p className="text-xs text-slate-500 tabular-nums">Every 3 days</p>
        </div>
      </div>

      {/* Tactile Baton-Pass Roommate Sequence: [Angel] ➔ [Cindy] */}
      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-2.5">
        {/* Roommate 1: Angel */}
        <div className={`flex items-center gap-2 transition-opacity duration-200 ${isAngel ? 'opacity-100' : 'opacity-40'}`}>
          <Avatar name="Angel" color="#FF3366" size="sm" className={isAngel ? 'ring-2 ring-brand-pink/40' : 'ring-0'} />
          <div className="text-left">
            <p className="text-xs font-bold leading-none text-navy-900">Angel</p>
            <span className={`text-[9px] font-semibold ${isAngel ? 'text-brand-pink' : 'text-slate-400'}`}>
              {isAngel ? 'Current Turn' : 'Up Next'}
            </span>
          </div>
        </div>

        {/* The Baton Passing Arrow */}
        <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />

        {/* Roommate 2: Cindy */}
        <div className={`flex items-center gap-2 transition-opacity duration-200 ${!isAngel ? 'opacity-100' : 'opacity-40'}`}>
          <Avatar name="Cindy" color="#38BDF8" size="sm" className={!isAngel ? 'ring-2 ring-brand-blue/40' : 'ring-0'} />
          <div className="text-left">
            <p className="text-xs font-bold leading-none text-navy-900">Cindy</p>
            <span className={`text-[9px] font-semibold ${!isAngel ? 'text-brand-blue' : 'text-slate-400'}`}>
              {!isAngel ? 'Current Turn' : 'Up Next'}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Baton-Pass Button */}
      <div className="mt-auto pt-4">
        <button
          type="button"
          onClick={handleToggle}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-blue text-sm font-semibold text-white shadow-md shadow-brand-blue/20 transition-all duration-150 hover:bg-brand-blue/90 active:scale-[0.98]"
        >
          <Check className="h-4 w-4 stroke-[2.5]" />
          Mark as Done
        </button>
      </div>
    </div>
  );
}