import { Droplets, Package } from 'lucide-react';
import { cn } from '../../utils/cn';

const ITEMS = [
    { name: 'Toilet Paper', icon: Package, status: 'In Stock', tone: 'green' },
    { name: 'Dish Soap', icon: Droplets, status: 'Running Low', tone: 'amber' },
];

const TONES = {
    green: 'bg-brand-green/10 text-brand-green',
    amber: 'bg-amber-100 text-amber-700',
};

export function PreviewRestockCard() {
    return(
        <div className='flex flex-col rounded-2xl border border-slate-200 p-4'>
            <p className='text-xs font-semibold uppercase tracking-wider text-slate-400'>Restock Radar</p>

            <ul className='mt-3 divide-y divide-slate-100'>
            {ITEMS.map(({ name, icon: Icon, status, tone }) => (
                <li key={name} className='flex items-center justify-between py-2.5'>
                    <div className='flex items-center gap-3'>
                        <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100'>
                            <Icon className='h-4 w-4 text-slate600' />
                        </div>
                        <span className='text-sm font-medium text-navy-900'>{name}</span>
                    </div>
                    <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', TONES[tone])}>{status}</span>
                </li>
            ))}
            </ul>

            <div className='mt-auto pt-5'>
                <div className='flex h-10 items-center justify-center rounded-xl bg-navy-900 text-sm font-semibold text-white'>I Bought This!</div>
            </div>
        </div>
    );
}