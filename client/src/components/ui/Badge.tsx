import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'brand' | 'green' | 'amber';
  className?: string;
}

export default function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium',
        variant === 'default' && 'bg-gray-100 text-gray-600',
        variant === 'brand' && 'bg-haze-50 text-haze-700',
        variant === 'green' && 'bg-emerald-100 text-emerald-700',
        variant === 'amber' && 'bg-amber-100 text-amber-700',
        className,
      )}
    >
      {children}
    </span>
  );
}
