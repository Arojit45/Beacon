import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Code2,
  FileText,
  Trophy,
  Gamepad2,
  MessageSquare,
  Bookmark,
  Settings,
  HelpCircle,
  ChevronLeft,
  Star,
} from 'lucide-react';
import { useState } from 'react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

const TOP_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: <LayoutDashboard size={18} /> },
  { id: 'problems', label: 'Problems', icon: <Code2 size={18} /> },
  { id: 'submissions', label: 'Submissions', icon: <FileText size={18} /> },
  { id: 'contest', label: 'Contest', icon: <Trophy size={18} /> },
  { id: 'playground', label: 'Playground', icon: <Gamepad2 size={18} /> },
  { id: 'discuss', label: 'Discuss', icon: <MessageSquare size={18} /> },
  { id: 'bookmarks', label: 'Bookmarks', icon: <Bookmark size={18} /> },
];

const BOTTOM_NAV_ITEMS: NavItem[] = [
  { id: 'settings', label: 'Settings', icon: <Settings size={18} /> },
  { id: 'help', label: 'Help', icon: <HelpCircle size={18} /> },
];

interface SidebarProps {
  activeItem?: string;
  onItemClick?: (id: string) => void;
}

export function Sidebar({ activeItem = 'problems', onItemClick }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-[#0f0f0f] border-r border-[#1f1f1f] transition-all duration-300 ease-in-out flex-shrink-0',
        collapsed ? 'w-[60px]' : 'w-[220px]',
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-4 mb-2">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center flex-shrink-0">
          <Star size={14} className="text-black fill-black" />
        </div>
        {!collapsed && (
          <span className="text-[#e8e8e8] font-bold text-lg tracking-tight">
            beacon
          </span>
        )}
      </div>

      {/* Home label */}
      {!collapsed && (
        <p className="px-4 text-[10px] font-semibold uppercase tracking-widest text-[#444] mb-1">
          Home
        </p>
      )}

      {/* Top nav */}
      <nav className="flex-1 flex flex-col gap-0.5 px-2">
        {TOP_NAV_ITEMS.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            active={activeItem === item.id}
            collapsed={collapsed}
            onClick={() => onItemClick?.(item.id)}
          />
        ))}
      </nav>

      {/* User card */}
      {!collapsed && (
        <div className="px-3 py-3 mx-2 mb-2 rounded-xl bg-[#141414] border border-[#1f1f1f]">
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-black font-bold text-xs flex-shrink-0">
              A
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#e8e8e8] truncate">Arjun</p>
              <p className="text-xs text-amber-500 font-medium">Captain</p>
            </div>
          </div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] text-[#555]">Level 12</span>
            <span className="text-[11px] text-[#555]">1850 / 2500 XP</span>
          </div>
          <div className="h-1.5 bg-[#1f1f1f] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-500"
              style={{ width: '74%' }}
            />
          </div>
        </div>
      )}

      {/* Bottom nav */}
      <div className="flex flex-col gap-0.5 px-2 pb-2">
        {BOTTOM_NAV_ITEMS.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            active={activeItem === item.id}
            collapsed={collapsed}
            onClick={() => onItemClick?.(item.id)}
          />
        ))}

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-end px-2 py-2 mt-1 rounded-lg text-[#555] hover:text-[#888] hover:bg-white/5 transition-all duration-150 cursor-pointer w-full"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft
            size={16}
            className={cn('transition-transform duration-300', collapsed && 'rotate-180')}
          />
        </button>
      </div>
    </aside>
  );
}

// ─── Sidebar Item ─────────────────────────────────────────────────────────────
interface SidebarItemProps {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
  onClick: () => void;
}

function SidebarItem({ item, active, collapsed, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      className={cn(
        'flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer w-full text-left group',
        active
          ? 'bg-amber-500/10 text-amber-500'
          : 'text-[#666] hover:text-[#ccc] hover:bg-white/5',
        collapsed && 'justify-center px-2',
      )}
    >
      <span className={cn('flex-shrink-0', active ? 'text-amber-500' : '')}>
        {item.icon}
      </span>
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && item.badge && (
        <span className="ml-auto text-[10px] font-semibold bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full">
          {item.badge}
        </span>
      )}
    </button>
  );
}
