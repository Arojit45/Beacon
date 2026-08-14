import { cn } from '@/lib/utils';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'outline' | 'run' | 'submit' | 'premium';
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-amber-500 text-black hover:bg-amber-400 font-semibold',
  ghost:
    'bg-transparent text-[#888] hover:text-[#e8e8e8] hover:bg-white/5',
  outline:
    'border border-[#2a2a2a] bg-transparent text-[#e8e8e8] hover:border-[#444] hover:bg-white/5',
  run:
    'bg-[#1f1f1f] text-[#22c55e] border border-[#2a2a2a] hover:bg-[#252525] hover:border-[#22c55e]/40 font-medium',
  submit:
    'bg-[#1f1f1f] text-[#e8e8e8] border border-[#2a2a2a] hover:bg-[#252525] font-medium',
  premium:
    'bg-gradient-to-r from-amber-500 to-amber-400 text-black font-semibold hover:from-amber-400 hover:to-amber-300',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-2.5 py-1 text-xs gap-1.5',
  md: 'px-3.5 py-1.5 text-sm gap-2',
  lg: 'px-5 py-2.5 text-sm gap-2',
};

export function Button({
  variant = 'ghost',
  size = 'md',
  leftIcon,
  rightIcon,
  loading = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center rounded-lg transition-all duration-150 cursor-pointer select-none',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
    >
      {loading ? (
        <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        leftIcon
      )}
      {children}
      {!loading && rightIcon}
    </button>
  );
}
