import { Bell, Crown, Flame, Search, ChevronDown, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { BeaconLogo } from '@/components/ui/BeaconLogo';
import { cn } from '@/lib/utils';
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { fetchDashProfile } from '@/features/problems/api/dashboardApi';
import type { DashProfile } from '@/features/problems/api/dashboardApi';
import { useAuth } from '@/context/AuthContext';

interface AppHeaderProps {
  /** Optional left-slot content (e.g. workspace problem-list nav) */
  leftContent?: React.ReactNode;
}

export function AppHeader({ leftContent }: AppHeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profile, setProfile] = useState<DashProfile | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isProblemsPage = location.pathname === '/dashboard';

  // Pull from cache — zero extra network requests if ProblemsPage already fetched
  useEffect(() => {
    fetchDashProfile()
      .then(setProfile)
      .catch(() => {}); // silently fail — header falls back to defaults
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [dropdownOpen]);

  const { logout, user } = useAuth();

  const rawName = profile?.name || user?.name || user?.username || user?.email || 'User';
  const isEmail = rawName.includes('@');
  const displayName = isEmail ? rawName.split('@')[0] : rawName;
  const firstName  = displayName ? displayName.split(' ')[0] : 'User';
  const initial    = firstName.charAt(0).toUpperCase() || 'U';
  const displayEmail = profile?.email || user?.email || (isEmail ? rawName : '');
  const streak     = profile?.currentSteak ?? 0;

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
  };

  return (
    <header className="h-14 flex items-center justify-between px-5 gap-4 border-b border-[#1f1f1f] bg-[#0f0f0f] flex-shrink-0 z-50">
      {/* ── Left: Logo + optional slot ─────────────────────── */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Logo */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 flex-shrink-0 group cursor-pointer"
        >
          <BeaconLogo size={28} variant="gradient" />
          <span className="text-[#e8e8e8] font-bold text-base tracking-tight hidden sm:block select-none">
            Beacon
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
      <div className="flex-1 max-w-[340px] hidden md:block"></div>

      {/* ── Right: User utilities ───────────────────────────── */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Streak pill — real data */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-500/10 border border-orange-500/20">
          <Flame size={13} className="text-orange-400" />
          <span className="text-xs font-semibold text-orange-400">{streak} day streak</span>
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

        {/* Avatar with dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(o => !o)}
            className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-lg hover:bg-white/5 transition-all duration-150 cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-black font-bold text-xs flex-shrink-0">
              {initial}
            </div>
            <span className="text-sm font-medium text-[#aaa] group-hover:text-[#ddd] hidden lg:block transition-colors">
              {firstName}
            </span>
            <ChevronDown
              size={12}
              className={cn(
                'text-[#555] hidden lg:block transition-transform duration-150',
                dropdownOpen && 'rotate-180',
              )}
            />
          </button>

          {/* Dropdown panel */}
          {dropdownOpen && (
            <div className="absolute right-0 top-[calc(100%+6px)] w-52 rounded-xl bg-[#161616] border border-[#2a2a2a] shadow-2xl shadow-black/60 overflow-hidden z-[100] animate-in fade-in slide-in-from-top-1 duration-150">
              {/* User info header */}
              <div className="px-4 py-3 border-b border-[#2a2a2a]">
                <p className="text-sm font-semibold text-[#eee] truncate">{displayName}</p>
                <p className="text-[11px] text-[#555] truncate mt-0.5">{displayEmail}</p>
              </div>

              {/* Menu items */}
              <div className="p-1.5">
                <button
                  onClick={() => { setDropdownOpen(false); navigate('/profile'); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#aaa] hover:text-[#eee] hover:bg-white/5 transition-colors cursor-pointer text-left"
                >
                  Profile
                </button>
                <button
                  onClick={() => { setDropdownOpen(false); navigate('/submissions'); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#aaa] hover:text-[#eee] hover:bg-white/5 transition-colors cursor-pointer text-left"
                >
                  My Submissions
                </button>
              </div>

              {/* Logout */}
              <div className="p-1.5 border-t border-[#2a2a2a]">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer text-left"
                >
                  <LogOut size={14} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Upgrade CTA */}
        <Button variant="premium" size="sm" leftIcon={<Crown size={12} />}>
          <span className="hidden sm:inline">Upgrade to Premium</span>
          <span className="sm:hidden">Pro</span>
        </Button>
      </div>
    </header>
  );
}

