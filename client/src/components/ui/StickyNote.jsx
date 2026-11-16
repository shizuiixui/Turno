import { Pin } from 'lucide-react';
import { cn } from '../../utils/cn';

export function StickyNote({
    content = 'Wi-Fi: Turno2026!',
    author = 'Angel',
    color = 'yellow',
    className,
}) {
   const COLORS = {
    yellow: 'bg-amber-100/90 text-amber-950 border-amber-200/60 shadow-amber-900/5',
    pink: 'bg-rose-100/90 text-rose-950 border-rose-200/60 shadow-rose-900/5',
    blue: 'bg-sky-100/90 text-sky-950 border-sky-200/60 shadow-sky-900/5',
  };

  return (
    <div className={cn(
        'relative inline-block w-48 rotate-[-2deg] rounded-sm border p-4 transition-transform duration-200 hover:rotate-0 hover:scale-105', 'shadow-[2px_10px_20px_-3px_rgba(0,0,0,0.15)]',
        COLORS[color],
        className
    )}
    >
        {/* Tape at Top Center */}
        <div aria-hidden='true'
        className='absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 rotate-[1deg] rounded-[1px] border border-white/60 bg-white/40 shadow-xs backdrop-blur-xs' />

        {/* Pin Icon & Author */}
        <div className='flex items-center justify-between text-[10px] font-semibold opacity-70'>
            <span className='flex items-center gap-1'>
                <Pin className='h-3 w-3 stroke-[2.2]' />
                Pinned
            </span>
            <span>by {author}</span>
        </div>

        {/* Note Content */}
        <p className='mt-2 text-xs font-medium leading-relaxed'>
            {content}
        </p>

    </div>
  );
}