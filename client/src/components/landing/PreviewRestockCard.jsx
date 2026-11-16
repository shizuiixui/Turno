import { useState } from 'react';
import { Droplets, Package, Check } from 'lucide-react';
import { cn } from '../../utils/cn';

export function PreviewRestockCard() {
  const [restocked, setRestocked] = useState(false);

  const items = [
    { name: 'Toilet Paper', icon: Package, status: 'In Stock', tone: 'green' },
    {
      name: 'Dish Soap',
      icon: Droplets,
      status: restocked ? 'In Stock' : 'Running Low',
      tone: restocked ? 'green' : 'amber',
    },
  ];

  const TONES = {
    green: 'bg-brand-green/10 text-brand-green',
    amber: 'bg-amber-100 text-amber-700',
  };

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Restock Radar</p>
        <span className="text-[11px] font-medium text-slate-400">Shared Pad</span>
      </div>

      <ul className="mt-3 divide-y divide-slate-100">
        {items.map(({ name, icon: Icon, status, tone }) => (
          <li key={name} className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                <Icon className="h-4 w-4 text-slate-600" />
              </div>
              <span className="text-sm font-medium text-navy-900">{name}</span>
            </div>
            <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold transition-all duration-200', TONES[tone])}>
              {status}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-4">
        <button
          type="button"
          onClick={() => setRestocked((prev) => !prev)}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-navy-900 text-sm font-semibold text-white shadow-md transition-all duration-150 hover:bg-navy-800 active:scale-[0.98]"
        >
          {restocked ? <Check className="h-4 w-4 text-brand-green" /> : null}
          {restocked ? 'Restocked by You!' : 'I Bought This!'}
        </button>
      </div>
    </div>
  );
}