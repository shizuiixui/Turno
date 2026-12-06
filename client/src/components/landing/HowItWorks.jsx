import { Users, GraduationCap, Heart } from 'lucide-react';
import phoneMockup from '../../assets/turno_phone_mockup.jpg';
import { Reveal } from '../ui/Reveal';

const USE_CASES = [
  {
    icon: Users,
    title: 'Roommates & Flatmates',
    description:
      'Auto-rotated weekly chores so everyone pulls their weight without the passive-aggressive notes.',
  },
  {
    icon: GraduationCap,
    title: 'Students & Interns',
    description:
      'Keep your shared pad running on autopilot so you can focus on exams and your job.',
  },
  {
    icon: Heart,
    title: 'Couples Moving In',
    description:
      'Transparent teamwork and shared groceries with zero mental scorekeeping.',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative bg-navy-900 px-6 py-24 text-white sm:py-32 scroll-mt-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          
          {/* Left Column: Heading & 3 White Persona Cards (7 cols) */}
          <div className="lg:col-span-7">
            <Reveal>
              {/* Pill Badge */}
              <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                How it Works
              </span>

              {/* Headline with Pink Hand-Drawn Stroke */}
              <div className="relative mt-6">
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  Built for every shared{' '}
                  <span className="relative inline-block">
                    living setup
                    {/* Decorative Pink Squiggly Line from Figma */}
                    <svg
                      aria-hidden="true"
                      className="absolute -bottom-2.5 left-0 w-full text-brand-pink"
                      viewBox="0 0 250 18"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M3 13C45 4 85 15 125 7C165 -1 205 14 247 6"
                        pathLength="1"
                        strokeDasharray="1"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        className="transition-[stroke-dashoffset] duration-1000 delay-300 ease-out [stroke-dashoffset:1] group-data-[visible=true]:[stroke-dashoffset:0] motion-reduce:[stroke-dashoffset:0]"
                      />
                    </svg>
                  </span>
                </h2>
              </div>

              {/* Subtitle */}
              <p className="mt-6 max-w-lg text-base text-slate-300 sm:text-lg">
                Keep your home clean and your relationships drama free.
              </p>
            </Reveal>

            {/* 3 White Persona Cards */}
            <div className="mt-10 max-w-xl space-y-4">
              {USE_CASES.map(({ icon: Icon, title, description }, index) => (
                <Reveal key={title} delay={index * 110}>
                  <div className="flex items-start gap-4 rounded-2xl bg-white p-5 text-navy-900 shadow-xl transition-transform duration-200 hover:-translate-y-0.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-navy-900">
                      <Icon className="h-5 w-5 stroke-[2]" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-navy-900">{title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Right Column: Real Phone Mockup Image (5 cols) */}
          <Reveal delay={200} className="relative flex justify-center lg:col-span-5 lg:justify-end">
            <div className="relative rotate-[5deg] transition-transform duration-500 hover:rotate-0 lg:rotate-[6deg]">
              {/* Soft radial glow behind the phone matching Figma */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-8 -z-10 rounded-full bg-brand-blue/20 blur-[80px]"
              />

              {/* Renders the full phone frame at 100% with rounded corners */}
              <div className="w-[270px] overflow-hidden rounded-[2.6rem] shadow-2xl shadow-black/90 sm:w-[300px] sm:rounded-[2.9rem] lg:w-[320px] lg:rounded-[3.1rem]">
                <img
                  src={phoneMockup}
                  alt="Turno Mobile App Mockup"
                  loading="lazy"
                  className="block h-auto w-full"
                />
              </div>
            </div>
          </Reveal>

        </div>
      </div>
    </section>
  );
}