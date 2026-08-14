import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface TabItem<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
}

interface TabsProps<T extends string> {
  tabs: TabItem<T>[];
  active: T;
  onChange: (id: T) => void;
  className?: string;
  variant?: 'underline' | 'pill';
}

export function Tabs<T extends string>({
  tabs,
  active,
  onChange,
  className,
  variant = 'underline',
}: TabsProps<T>) {
  if (variant === 'pill') {
    return (
      <div className={cn('flex items-center gap-1', className)}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer',
              active === tab.id
                ? 'bg-[#252525] text-[#e8e8e8]'
                : 'text-[#666] hover:text-[#aaa] hover:bg-white/5',
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('flex items-center', className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-all duration-150 cursor-pointer border-b-2',
            active === tab.id
              ? 'text-[#e8e8e8] border-amber-500'
              : 'text-[#666] border-transparent hover:text-[#aaa]',
          )}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
}
