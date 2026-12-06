import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { Reveal } from '../ui/Reveal';
import { useAuth } from '../../context/AuthContext';

export function CTASection() {
    const { openAuthModal } = useAuth();

    return (
        <section className='relative overflow-hidden bg-white px-6 py-28 text-center sm:py-36'>
            <Reveal className='mx-auto max-w-4xl'>
                <h2 className='text-4xl font-bold tracking-tight text-navy-900 sm:text-5xl lg:text-6xl'>
                    Ready for a drama-free <br className='hidden sm:inline' /> apartment?
                </h2>

                <p className='mx-auto mt-6 max-w-md text-base text-slate-600 sm:text-lg'>
                    Set up your shared space in less than 2 minutes. Free forever for roommates.
                </p>

                <div className='mt-8 flex justify-center'>
                    <Button
                        size='lg'
                        onClick={() => openAuthModal('register')}
                        className='group rounded-xl px-8 shadow-xl shadow-brand-pink/25'
                    >
                        Join for Free
                        <ArrowRight className='h-4 w-4 transition-transform group-hover:translate-x-1'/>
                    </Button>
                </div>
            </Reveal>
        </section>
    );
}