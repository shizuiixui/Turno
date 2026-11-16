import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { HeroPreview } from './HeroPreview';
import { useAuth } from '../../context/AuthContext';

export function HeroSection() {
  const { openAuthModal } = useAuth();

  return (
    <section id="home" className="relative isolate overflow-hidden px-6 pb-24 pt-16 sm:pt-24 scroll-mt-20">
      {/* Background gradients */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-brand-blue/10 blur-[120px]" />
        <div className="absolute left-1/2 top-40 h-[300px] w-[500px] -translate-x-1/2 rounded-full bg-brand-pink/10 blur-[100px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
      </div>

      <div className="mx-auto max-w-4xl text-center">
        <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/80 backdrop-blur">
          Shared living, finally in sync
        </span>

        <h1 className="mt-6 animate-fade-up text-4xl font-bold leading-tight tracking-tight text-white [animation-delay:100ms] sm:text-5xl lg:text-6xl">
          Apartment living, without the chore drama
        </h1>

        <p className="mx-auto mt-6 max-w-xl animate-fade-up text-base text-white/60 [animation-delay:200ms] sm:text-lg">
          Auto-rotate chores, track shared supplies, and keep your apartment running smoothly — no more
          passive-aggressive sticky notes.
        </p>

        <div className="mt-10 flex animate-fade-up flex-col items-center gap-4 [animation-delay:300ms]">
          <Button
            size="lg"
            onClick={() => openAuthModal('register')}
            className="group w-full sm:w-auto sm:px-10"
          >
            Join for Free
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
          <p className="text-xs text-white/40">Free forever · No credit card · Set up in 2 minutes</p>
        </div>

        <HeroPreview />
      </div>
    </section>
  );
}