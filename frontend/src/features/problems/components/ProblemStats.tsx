// Full donut config
const CX = 50;
const CY = 50;
const RADIUS = 38;
const STROKE = 8;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 3;

interface SegmentProps {
  fraction: number;
  startFraction: number;
  color: string;
}

function DonutSegment({ fraction, startFraction, color }: SegmentProps) {
  if (fraction <= 0) return null;
  const gapFrac = GAP / CIRCUMFERENCE;
  const effectiveFraction = Math.max(0, fraction - gapFrac);
  const dashLen  = effectiveFraction * CIRCUMFERENCE;
  const offsetAngle = startFraction * 360 - 90;

  return (
    <circle
      cx={CX}
      cy={CY}
      r={RADIUS}
      fill="none"
      stroke={color}
      strokeWidth={STROKE}
      strokeDasharray={`${dashLen.toFixed(3)} ${CIRCUMFERENCE.toFixed(3)}`}
      strokeDashoffset="0"
      strokeLinecap="butt"
      transform={`rotate(${offsetAngle.toFixed(3)}, ${CX}, ${CY})`}
    />
  );
}

interface ProblemStatsProps {
  easy?: number;
  medium?: number;
  hard?: number;
}

export function ProblemStats({ easy = 0, medium = 0, hard = 0 }: ProblemStatsProps) {
  const totalSolved = easy + medium + hard;
  const total = Math.max(totalSolved, 1); // avoid division by zero

  const easyFrac   = easy   / total;
  const mediumFrac = medium / total;
  const hardFrac   = hard   / total;

  const easyStart   = 0;
  const mediumStart = easyFrac;
  const hardStart   = easyFrac + mediumFrac;

  return (
    <div className="bg-[#141414] border border-[#1f1f1f] rounded-2xl p-5 flex-shrink-0">
      {/* Header — no "View all" button */}
      <div className="flex items-center justify-between mb-5">
        <span className="text-[15px] font-bold text-[#eee]">Problem Stats</span>
      </div>

      {/* Chart + Legend row */}
      <div className="flex items-center gap-5">
        {/* Full Donut chart */}
        <div className="relative flex-shrink-0" style={{ width: 100, height: 100 }}>
          <svg width={100} height={100} viewBox="0 0 100 100">
            {/* Track */}
            <circle cx={CX} cy={CY} r={RADIUS} fill="none" stroke="#232323" strokeWidth={STROKE} />
            {/* Coloured segments */}
            <DonutSegment fraction={easyFrac}   startFraction={easyStart}   color="#22c55e" />
            <DonutSegment fraction={mediumFrac} startFraction={mediumStart} color="#f59e0b" />
            <DonutSegment fraction={hardFrac}   startFraction={hardStart}   color="#ef4444" />
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[22px] font-black text-white leading-none">{totalSolved}</span>
            <span className="text-[9px] text-[#666] font-semibold uppercase tracking-widest mt-0.5">Solved</span>
          </div>
        </div>

        {/* Legend list — only the solved number, no "/ total" */}
        <div className="flex flex-col gap-3 flex-1">
          <StatRow color="#22c55e" label="Easy"   solved={easy}   />
          <StatRow color="#f59e0b" label="Medium" solved={medium} />
          <StatRow color="#ef4444" label="Hard"   solved={hard}   />
        </div>
      </div>
    </div>
  );
}

function StatRow({ color, label, solved }: {
  color: string; label: string; solved: number;
}) {
  return (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center gap-2">
        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
        <span className="text-xs font-semibold text-[#aaa]">{label}</span>
      </div>
      <span className="text-sm font-bold text-[#eee]">{solved}</span>
    </div>
  );
}
