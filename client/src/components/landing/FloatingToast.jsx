import { cn } from '../../utils/cn';

export function FloatingToast({ icon: Icon, children, className }) {
    return (
        <div className={cn(
            'absolute z-10 hidden items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-navy-900 shadow-xl xl:flex',
            className
        )}
        >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-green/10">
            <Icon className="h-3.5 w-3.5 text-brand-green" />
            </span>
            {children}
        </div>
    )
}