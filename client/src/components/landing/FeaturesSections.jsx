import { RefreshCw, ShoppingCart, Pin } from 'lucide-react';
import { Reveal } from '../ui/Reveal';

const FEATURES = [
  {
    icon: RefreshCw,
    title: 'Auto-Rotating Chores',
    description:
      'Set weekly chores once. When you mark it done, Turno passes the baton to your roommate automatically.',
  },
  {
    icon: ShoppingCart,
    title: 'Shared Restock Radar',
    description:
      'Track shared essentials before they run out. One tap to say ‘I bought it’ and keep everyone updated.',
  },
  {
    icon: Pin,
    title: 'The Digital Fridge Door',
    description:
      'Post apartment announcements, Wi-Fi info, and reminders that don’t get lost in group chats.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="bg-white px-6 py-24 sm:py-32 scroll-mt-16">
      <div className="mx-auto max-w-6xl">
        {/* Section Heading */}
        <Reveal className="text-center">
          <span className="inline-block rounded-full bg-sky-50 border border-sky-100 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-sky-700">
            Features
          </span>
          <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl lg:text-5xl">
            Everything your apartment needs to stay in sync
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-500 sm:text-lg">
            Three simple tools designed to end roommate friction once and for all.
          </p>
        </Reveal>

        {/* 3 Clean Feature Cards */}
        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {FEATURES.map(({ icon: Icon, title, description }, index) => (
            <Reveal key={title} delay={index * 120} className="h-full">
              <div className="flex h-full min-h-[300px] flex-col justify-between rounded-3xl border border-white/5 bg-navy-900 p-8 text-left text-white shadow-xl transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-2xl">
                {/* Refined Icon */}
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.06] text-white">
                  <Icon className="h-6 w-6 stroke-[1.75]" aria-hidden="true" />
                </div>

                {/* Title & Description */}
                <div className="mt-12">
                  <h3 className="text-xl font-bold tracking-tight text-white">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}