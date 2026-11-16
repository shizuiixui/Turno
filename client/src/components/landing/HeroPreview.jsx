import { House, PartyPopper, RefreshCw } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { FloatingToast } from './FloatingToast';
import { PreviewChoreCard } from './PreviewChoreCard';
import { PreviewRestockCard } from './PreviewRestockCard';
import { StickyNote } from '../ui/StickyNote';

export function HeroPreview() {
    return (
        <div className='relative mx-auto mt-16 max-w-3xl animate-fade-up [animation-delay:400ms]'>
            <div aria-hidden="true"
            className='absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-b from-brand-pink/20 via-brand-blue/10 to-transparent blur-2xl'
            />

            <div className='rounded-3xl border border-white/10 bg-white p-4 text-left shadow-2xl shadow-black/40 sm:p-6'>
            <div className='flex items-center justify-between border-b border-slate-100 pb-4'>
                <div className='flex items-center gap-2'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900'>
                        <House className='h-4 w-4 text-white'/>
                    </div>
                    <span className='font-mono font-bold tracking-tight text-navy-900'>Apt 123</span>
                    <span className='h-2 w-2 rounded-full bg-brand-green' />
                    <span className='hidden text-xs text-slate-400 sm:inline tabular-nums'>2 roommates</span>
                </div>
            <div className="flex -space-x-2">
            <Avatar name="Angel" color="#FF3366" />
            <Avatar name="Cindy" color="#38BDF8" />
            </div>
            </div>

            <div className='mt-4 grid gap-4 sm:grid-cols-2'>
                <PreviewChoreCard />
                <PreviewRestockCard />
            </div>
            </div>

            {/* Tactile Pinned Fridge Sticky Note */}
            <div className="absolute -bottom-8 -right-2 sm:-right-6 z-20 hidden sm:block">
                <StickyNote
                    content="Leftover pizza in fridge, help yourself!"
                    author="Cindy"
                    color="yellow"
                />
            </div>

            <FloatingToast icon={RefreshCw} className='right-full top-28 mr-6 animate-float'>Rotated to Cindy for next week</FloatingToast>
            <FloatingToast icon={PartyPopper} className='bottom-20 left-full ml-6 animate-float-delayed'>Kitchen restocked!</FloatingToast>
        </div>
    )
}