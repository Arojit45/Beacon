import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface TagProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Tag({ children, className, onClick }: TagProps) {
  return (
    <span
      onClick={onClick}
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-white/5 text-[#999] border border-white/8 transition-colors duration-150',
        onClick && 'cursor-pointer hover:bg-white/10 hover:text-[#ccc]',
        className,
      )}
    >
      {children}
    </span>
  );
}
