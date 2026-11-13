import { cn } from '../../utils/cn';
const SIZES = {
  sm: 'h-6 w-6 text-[10px]',
  md: 'h-8 w-8 text-xs',
};
export function Avatar({ name, color, size = 'md', className }) {
  return (
    <span
      title={name}
      style={{ backgroundColor: color }}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold text-white ring-2 ring-white',
        SIZES[size],
        className
      )}
    >
      {name.charAt(0)}
    </span>
  );
}