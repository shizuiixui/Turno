import { cn } from '../../utils/cn';

const VARIANTS = {
  primary: 'bg-brand-pink text-white shadow-lg shadow-brand-pink/30 hover:bg-brand-pink/90',
  light: 'bg-white text-navy-900 hover:bg-white/90',
  ghost: 'text-white/80 hover:bg-white/5 hover:text-white',
  outline: 'border border-white/15 text-white hover:bg-white/5',
};

const SIZES = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-7 text-base',
};

export function Button({ variant = 'primary', size = 'md', className, children, ...props }) {
    return (
       <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900',
        'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
    );
}