import { Bell, Crown, Flame, Search, ChevronDown, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

interface AppHeaderProps {
  /** Optional left-slot content (e.g. workspace problem-list nav) */
  leftContent?: React.ReactNode;
  /** Whether to show the global search bar (default: true) */
  showSearch?: boolean;
}

export function AppHeader({ leftContent, showSearch = true }: AppHeaderProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isProblemsPage = location.pathname === '/';

  return (
    <header className="h-14 flex items-center justify-between px-5 gap-4 border-b border-[#1f1f1f] bg-[#0f0f0f] flex-shrink-0 z-50">
      {/* ── Left: Logo + optional slot ─────────────────────── */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 flex-shrink-0 group cursor-pointer"
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center flex-shrink-0 group-hover:from-amber-300 group-hover:to-amber-500 transition-all duration-200">
            <span className="text-black font-black text-xs select-none">B</span>
          </div>
          <span className="text-[#e8e8e8] font-bold text-base tracking-tight hidden sm:block select-none">
            beacon
          </span>
        </button>

        {/* Divider if left content exists */}
        {leftContent && (
          <>
            <div className="h-5 w-px bg-[#2a2a2a] flex-shrink-0" />
            <div className="flex items-center gap-2 min-w-0">
              {leftContent}
            </div>
          </>
        )}
      </div>

      {/* ── Center: Search ──────────────────────────────────── */}
      {showSearch && (
        <div className="flex-1 max-w-[340px] hidden md:block">
          <div
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-150',
              searchFocused
                ? 'border-amber-500/40 bg-[#1a1a1a]'
                : 'border-[#2a2a2a] bg-[#141414] hover:border-[#3a3a3a]',
            )}
          >
            <Search size={14} className="text-[#555] flex-shrink-0" />
            <input
              type="text"
              placeholder="Search problems, topics..."
              className="flex-1 bg-transparent text-sm text-[#ccc] placeholder:text-[#444] outline-none min-w-0"
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
            <kbd className="hidden lg:flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] text-[#444] border border-[#2a2a2a] font-mono bg-[#0f0f0f] flex-shrink-0">
              Ctrl K
            </kbd>
          </div>
        </div>
      )}

      {/* ── Right: User utilities ───────────────────────────── */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Streak pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-500/10 border border-orange-500/20">
          <Flame size={13} className="text-orange-400" />
          <span className="text-xs font-semibold text-orange-400">12 day streak</span>
        </div>

        {/* Coins pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <Crown size={13} className="text-amber-400" />
          <span className="text-xs font-semibold text-amber-400">1,250</span>
        </div>

        {/* Notification bell */}
        <button className="relative w-8 h-8 flex items-center justify-center rounded-lg text-[#555] hover:text-[#ccc] hover:bg-white/5 transition-all duration-150 cursor-pointer">
          <Bell size={15} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-500 rounded-full" />
        </button>

        {/* Avatar with dropdown indicator */}
        <button className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-lg hover:bg-white/5 transition-all duration-150 cursor-pointer group">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-black font-bold text-xs flex-shrink-0">
            A
          </div>
          <span className="text-sm font-medium text-[#aaa] group-hover:text-[#ddd] hidden lg:block transition-colors">
            Arijit
          </span>
          <ChevronDown size={12} className="text-[#555] hidden lg:block" />
        </button>

        {/* Upgrade CTA */}
        <Button variant="premium" size="sm" leftIcon={<Crown size={12} />}>
          <span className="hidden sm:inline">Upgrade to Premium</span>
          <span className="sm:hidden">Pro</span>
        </Button>
      </div>
    </header>
  );
}
