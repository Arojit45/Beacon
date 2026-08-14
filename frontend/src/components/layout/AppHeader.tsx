import { Bell, Crown, Flame } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function AppHeader() {
  return (
    <header className="h-12 flex items-center justify-end px-4 gap-3 border-b border-[#1f1f1f] bg-[#0f0f0f] flex-shrink-0">
      {/* Streak */}
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-500/10 border border-orange-500/20">
        <Flame size={14} className="text-orange-400" />
        <span className="text-xs font-semibold text-orange-400">12 day streak</span>
      </div>

      {/* Coins */}
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20">
        <Crown size={14} className="text-amber-400" />
        <span className="text-xs font-semibold text-amber-400">1,250</span>
      </div>

      {/* Notification bell */}
      <button className="relative w-8 h-8 flex items-center justify-center rounded-lg text-[#666] hover:text-[#ccc] hover:bg-white/5 transition-all duration-150 cursor-pointer">
        <Bell size={16} />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-500 rounded-full" />
      </button>

      {/* Avatar */}
      <button className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-black font-bold text-xs flex-shrink-0 hover:ring-2 hover:ring-amber-500/50 transition-all duration-150 cursor-pointer">
        A
      </button>

      {/* Upgrade CTA */}
      <Button variant="premium" size="sm" leftIcon={<Crown size={12} />}>
        Upgrade to Premium
      </Button>
    </header>
  );
}
