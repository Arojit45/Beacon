import { cn } from '@/lib/utils';
import {
  Code2,
  FileText,
  Trophy,
  Gamepad2,
  MessageSquare,
  Bookmark,
  Settings,
  HelpCircle,
  ChevronLeft,
  LayoutList,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ComingSoonModal } from '@/components/ui/ComingSoonModal';

const COMING_SOON_IDS = ['playground', 'contests', 'discuss', 'leaderboard', 'bookmarks', 'notes'];

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
  badge?: string;
}

const TOP_NAV_ITEMS: NavItem[] = [
  { id: 'problems',    label: 'Problems',      icon: <Code2        size={18} />, path: '/dashboard' },
  { id: 'playground',  label: 'Playground',    icon: <Gamepad2     size={18} />, path: '/playground' },
  { id: 'contests',    label: 'Contests',      icon: <Trophy       size={18} />, path: '/contests' },
  { id: 'discuss',     label: 'Discuss',       icon: <MessageSquare size={18}/>, path: '/discuss' },
  { id: 'leaderboard', label: 'Leaderboard',   icon: <Users        size={18} />, path: '/leaderboard' },
];

const STUDY_NAV_ITEMS: NavItem[] = [
  { id: 'bookmarks',    label: 'Bookmarks',      icon: <Bookmark  size={18} />, path: '/bookmarks' },
  { id: 'submissions',  label: 'My Submissions', icon: <FileText  size={18} />, path: '/submissions' },
  { id: 'notes',        label: 'Notes',          icon: <LayoutList size={18}/>, path: '/notes' },
];

const BOTTOM_NAV_ITEMS: NavItem[] = [
  { id: 'settings', label: 'Settings', icon: <Settings   size={18} />, path: '/settings' },
  { id: 'help',     label: 'Help',     icon: <HelpCircle size={18} />, path: '/help' },
];

interface SidebarProps {
  /** Override active item; if not given, auto-detected from URL */
  activeItem?: string;
}

export function Sidebar({ activeItem }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [comingSoonFeature, setComingSoonFeature] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Determine active item from URL if not overridden
  const currentPath = location.pathname;
  const resolvedActive = activeItem ?? (
    [...TOP_NAV_ITEMS, ...STUDY_NAV_ITEMS, ...BOTTOM_NAV_ITEMS]
      .find(i => i.path && (i.path === currentPath || currentPath.startsWith(i.path + '/')))
      ?.id ?? 'problems'
  );

  const handleNav = (item: NavItem) => {
    if (COMING_SOON_IDS.includes(item.id)) {
      setComingSoonFeature(item.label);
      return;
    }
    if (item.path) navigate(item.path);
  };

  return (
    <aside
      className="flex flex-col h-full bg-[#0f0f0f] border-r border-[#1f1f1f] flex-shrink-0 overflow-hidden"
      style={{
        width: collapsed ? 60 : 220,
        minWidth: collapsed ? 60 : 220,
        transition: 'width 0.28s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.28s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* ── Top nav ───────────────────────────────────── */}
      {!collapsed && (
        <p className="px-4 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-widest text-[#444]">
          Navigate
        </p>
      )}
      {collapsed && <div className="h-4" />}

      <nav className="flex flex-col gap-0.5 px-2">
        {TOP_NAV_ITEMS.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            active={resolvedActive === item.id}
            collapsed={collapsed}
            onClick={() => handleNav(item)}
          />
        ))}
      </nav>

      {/* ── Study section ─────────────────────────────── */}
      {!collapsed && (
        <p className="px-4 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-widest text-[#444]">
          Study
        </p>
      )}
      {collapsed && <div className="h-4" />}

      <nav className="flex flex-col gap-0.5 px-2">
        {STUDY_NAV_ITEMS.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            active={resolvedActive === item.id}
            collapsed={collapsed}
            onClick={() => handleNav(item)}
          />
        ))}
      </nav>

      {/* ── Spacer ────────────────────────────────────── */}
      <div className="flex-1" />

      {/* ── User card ─────────────────────────────────── */}
      {!collapsed && (
        <div className="px-3 py-3 mx-2 mb-2 rounded-xl bg-[#141414] border border-[#1f1f1f]">
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-black font-bold text-xs flex-shrink-0">
              A
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#e8e8e8] truncate">Arijit</p>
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

      {/* ── Bottom nav + collapse ──────────────────────── */}
      <div className="flex flex-col gap-0.5 px-2 pb-2">
        {BOTTOM_NAV_ITEMS.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            active={resolvedActive === item.id}
            collapsed={collapsed}
            onClick={() => handleNav(item)}
          />
        ))}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-end px-2 py-2 mt-1 rounded-lg text-[#444] hover:text-[#777] hover:bg-white/5 transition-all duration-150 cursor-pointer w-full"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft
            size={16}
            className={cn('transition-transform duration-300', collapsed && 'rotate-180')}
          />
          {!collapsed && (
            <span className="text-xs mr-auto ml-1 text-[#444]">Collapse</span>
          )}
        </button>
      </div>

      <ComingSoonModal 
        isOpen={!!comingSoonFeature} 
        onClose={() => setComingSoonFeature(null)} 
        featureName={comingSoonFeature || ''} 
      />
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
      <span className={cn('flex-shrink-0', active && 'text-amber-500')}>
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
