import { Flame, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

// Simulate a streak/calendar dataset (would come from API)
const TODAY = new Date();
const CURRENT_MONTH = TODAY.getMonth();
const CURRENT_YEAR = TODAY.getFullYear();

// Days with solved problems (mock)
const SOLVED_DAYS = new Set([1, 2, 3, 5, 7, 8, 9, 10, 12, 14, 15, 16]);
const MISSED_DAYS = new Set([4, 6, 11, 13]);

function getDaysInMonth(month: number, year: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(month: number, year: number) {
  return new Date(year, month, 1).getDay();
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function DailyStreakCalendar() {
  const [month, setMonth] = useState(CURRENT_MONTH);
  const [year, setYear] = useState(CURRENT_YEAR);

  const daysInMonth = getDaysInMonth(month, year);
  const firstDay = getFirstDayOfMonth(month, year);
  const todayDay = (month === CURRENT_MONTH && year === CURRENT_YEAR) ? TODAY.getDate() : -1;

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Pad to full rows
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  return (
    <div className="bg-[#141414] border border-[#1f1f1f] rounded-2xl overflow-hidden">
      {/* Header: streak count */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <div className="flex items-center gap-2">
          <Flame size={16} className="text-orange-400" />
          <span className="text-sm font-semibold text-[#ccc]">Daily Streak</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-3xl font-black text-amber-400 leading-none">12</span>
          <span className="text-xs text-[#555] leading-tight">days</span>
        </div>
      </div>
      <div className="px-4 pb-3">
        <p className="text-xs text-[#555]">
          🏆 Best: <span className="text-[#888]">23 days</span>
        </p>
      </div>

      {/* Month nav */}
      <div className="flex items-center justify-between px-4 pb-2">
        <button onClick={prevMonth} className="w-6 h-6 flex items-center justify-center rounded text-[#555] hover:text-[#aaa] hover:bg-white/5 transition-all cursor-pointer">
          <ChevronLeft size={14} />
        </button>
        <span className="text-xs font-semibold text-[#aaa]">{MONTH_NAMES[month]} {year}</span>
        <button onClick={nextMonth} className="w-6 h-6 flex items-center justify-center rounded text-[#555] hover:text-[#aaa] hover:bg-white/5 transition-all cursor-pointer">
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 px-3 pb-1">
        {DAY_NAMES.map(d => (
          <div key={d} className="text-center text-[10px] text-[#444] font-semibold py-1">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 px-3 pb-3 gap-y-1">
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} />;
          const isSolved = SOLVED_DAYS.has(day);
          const isMissed = MISSED_DAYS.has(day) && day < (todayDay > 0 ? todayDay : 999);
          const isToday = day === todayDay;

          return (
            <div
              key={day}
              className={cn(
                'flex items-center justify-center h-7 w-7 mx-auto rounded-full text-[11px] font-medium transition-all',
                isToday && 'ring-2 ring-amber-500 ring-offset-1 ring-offset-[#141414]',
                isSolved && !isToday && 'bg-[#22c55e]/20 text-[#22c55e]',
                isMissed && !isToday && 'bg-[#ef4444]/10 text-[#ef4444]/60',
                !isSolved && !isMissed && !isToday && 'text-[#3a3a3a]',
                isToday && isSolved && 'bg-amber-500 text-black font-bold',
                isToday && !isSolved && 'bg-amber-500/20 text-amber-400 font-bold',
              )}
            >
              {day}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 px-4 pb-4">
        <LegendDot color="bg-[#22c55e]" label="Solved" />
        <LegendDot color="bg-amber-500" label="Today" />
        <LegendDot color="bg-[#ef4444]/40" label="Missed" />
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={cn('w-2 h-2 rounded-full flex-shrink-0', color)} />
      <span className="text-[10px] text-[#444]">{label}</span>
    </div>
  );
}
