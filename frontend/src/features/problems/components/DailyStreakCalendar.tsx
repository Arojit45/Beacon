import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useMemo } from 'react';
import { BeaconLogo } from '@/components/ui/BeaconLogo';

const TODAY = new Date();
const CURRENT_MONTH = TODAY.getMonth();
const CURRENT_YEAR  = TODAY.getFullYear();

interface DailyStreakCalendarProps {
  /** ISO date strings e.g. ["2026-10-01", "2026-10-03"] */
  activeDates?: string[];
  currentStreak?: number;
  longestStreak?: number;
}

function getDaysInMonth(m: number, y: number) { return new Date(y, m + 1, 0).getDate(); }
function getFirstDayOfMonth(m: number, y: number) { return new Date(y, m, 1).getDay(); }

const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];
const DAYS   = ['S','M','T','W','T','F','S'];

export function DailyStreakCalendar({
  activeDates = [],
  currentStreak = 0,
  longestStreak = 0,
}: DailyStreakCalendarProps) {
  const [month, setMonth] = useState(CURRENT_MONTH);
  const [year,  setYear]  = useState(CURRENT_YEAR);

  // Build a set of day-numbers that are solved for the currently viewed month
  const solvedDaysForMonth = useMemo(() => {
    const set = new Set<number>();
    for (const iso of activeDates) {
      const d = new Date(iso);
      if (d.getMonth() === month && d.getFullYear() === year) {
        set.add(d.getDate());
      }
    }
    return set;
  }, [activeDates, month, year]);

  const daysInMonth = getDaysInMonth(month, year);
  const firstDay    = getFirstDayOfMonth(month, year);
  const todayDay    = (month === CURRENT_MONTH && year === CURRENT_YEAR) ? TODAY.getDate() : -1;

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const prev = () => month === 0  ? (setMonth(11), setYear(y => y-1)) : setMonth(m => m-1);
  const next = () => month === 11 ? (setMonth(0),  setYear(y => y+1)) : setMonth(m => m+1);

  return (
    <div className="bg-[#141414] border border-[#1f1f1f] rounded-2xl p-4 flex-shrink-0">

      {/* ── Header ─────────────────────────────── */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <BeaconLogo size={22} variant="gold" showRings={false} glow="none" />
          </div>
          <span className="text-[15px] font-bold text-[#eee]">Daily Streak</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-black text-amber-400 leading-none">{currentStreak}</span>
          <span className="text-[10px] text-[#666] font-semibold uppercase tracking-widest ml-0.5">days</span>
        </div>
      </div>

      <div className="border-t border-[#1f1f1f] mb-3" />

      {/* ── Month nav ──────────────────────────── */}
      <div className="flex items-center justify-between mb-2">
        <button onClick={prev} className="w-6 h-6 flex items-center justify-center rounded text-[#555] hover:text-white transition-colors cursor-pointer">
          <ChevronLeft size={14} />
        </button>
        <span className="text-xs font-bold text-[#ccc]">{MONTHS[month]} {year}</span>
        <button onClick={next} className="w-6 h-6 flex items-center justify-center rounded text-[#555] hover:text-white transition-colors cursor-pointer">
          <ChevronRight size={14} />
        </button>
      </div>

      {/* ── Day-of-week headers ─────────────────── */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS.map((d, i) => (
          <div key={i} className="text-center text-[9px] font-bold text-[#555] uppercase py-0.5">{d}</div>
        ))}
      </div>

      {/* ── Calendar grid ───────────────────────── */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} className="w-full aspect-square" />;

          const isSolved = solvedDaysForMonth.has(day);
          // A day is "missed" if it's in the past (before today in current month) and not solved
          const isPast = todayDay > 0 && day < todayDay;
          const isMissed = isPast && !isSolved;
          const isToday  = day === todayDay;

          if (isSolved) {
            // ── Solved: BeaconLogo icon as the marker ──
            return (
              <div key={day} className="relative w-full aspect-square flex items-center justify-center cursor-pointer group">
                {/* Subtle glow ring behind the logo */}
                <div className="absolute inset-0 rounded-full bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-colors" />
                {/* BeaconLogo in white — pops clearly against the dark green bg */}
                <BeaconLogo size={20} variant="white" showRings={false} glow="none" />
              </div>
            );
          }

          if (isMissed) {
            // ── Missed: Red circle with day number ──
            return (
              <div key={day}
                className="w-full aspect-square flex items-center justify-center rounded-full bg-red-600/80 text-white text-[10px] font-bold cursor-pointer hover:bg-red-500/80 transition-colors"
              >
                {day}
              </div>
            );
          }

          if (isToday) {
            // ── Today: Amber ring ──
            return (
              <div key={day}
                className="w-full aspect-square flex items-center justify-center rounded-full ring-2 ring-amber-400 text-amber-400 text-[10px] font-bold cursor-pointer"
              >
                {day}
              </div>
            );
          }

          // ── Future / unsolved: plain dim number ──
          return (
            <div key={day}
              className="w-full aspect-square flex items-center justify-center text-[10px] font-medium text-[#444] hover:text-[#888] cursor-pointer transition-colors"
            >
              {day}
            </div>
          );
        })}
      </div>

      {/* ── Legend ─────────────────────────────── */}
      <div className="flex items-center justify-center gap-5 mt-3 pt-3 border-t border-[#1f1f1f]">
        <div className="flex items-center gap-1.5">
          <BeaconLogo size={12} variant="white" showRings={false} glow="none" />
          <span className="text-[10px] text-[#555] font-medium">Solved</span>
        </div>
        <LegendDot bg="bg-red-600"   label="Missed" />
        <LegendDot bg="bg-amber-400" label="Today"  />
      </div>
    </div>
  );
}

function LegendDot({ bg, label }: { bg: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={cn('w-2 h-2 rounded-full', bg)} />
      <span className="text-[10px] text-[#555] font-medium">{label}</span>
    </div>
  );
}
