import { MOCK_PROBLEMS } from '@/features/problems/data/mockProblems';
import { useNavigate } from 'react-router-dom';

const easy   = MOCK_PROBLEMS.filter(p => p.difficulty === 'Easy').length;
const medium = MOCK_PROBLEMS.filter(p => p.difficulty === 'Medium').length;
const hard   = MOCK_PROBLEMS.filter(p => p.difficulty === 'Hard').length;
const total  = MOCK_PROBLEMS.length;

// Solved (mock)
const solvedEasy   = 18;
const solvedMedium = 5;
const solvedHard   = 1;
const totalSolved  = solvedEasy + solvedMedium + solvedHard;

// Donut config — each segment uses a transform-based rotation so arcs tile perfectly
const CX = 60;
const CY = 60;
const RADIUS = 44;
const STROKE = 9;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP_DEG = 2; // small gap between segments

interface SegmentProps {
  fraction: number;
  startDeg: number;
  color: string;
}

function DonutSegment({ fraction, startDeg, color }: SegmentProps) {
  const gapFraction = GAP_DEG / 360;
  const effectiveFraction = Math.max(0, fraction - gapFraction);
  const dashLen = effectiveFraction * CIRCUMFERENCE;
  const rotation = startDeg - 90; // -90 so it starts from the top

  return (
    <circle
      cx={CX}
      cy={CY}
      r={RADIUS}
      fill="none"
      stroke={color}
      strokeWidth={STROKE}
      strokeDasharray={`${dashLen.toFixed(2)} ${CIRCUMFERENCE.toFixed(2)}`}
      strokeDashoffset="0"
      strokeLinecap="butt"
      transform={`rotate(${rotation}, ${CX}, ${CY})`}
    />
  );
}

export function ProblemStats() {
  const navigate = useNavigate();

  const easyFrac   = easy   / total;
  const mediumFrac = medium / total;
  const hardFrac   = hard   / total;

  // Cumulative start angles (degrees)
  const easyStart   = 0;
  const mediumStart = easyFrac * 360;
  const hardStart   = (easyFrac + mediumFrac) * 360;

  const SIZE = CX * 2; // 120

  return (
    <div className="bg-[#141414] border border-[#1f1f1f] rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <span className="text-sm font-semibold text-[#ccc]">Problem Stats</span>
        <button
          onClick={() => navigate('/')}
          className="text-xs text-amber-500 hover:text-amber-300 transition-colors cursor-pointer"
        >
          View all
        </button>
      </div>

      <div className="flex items-center gap-4 px-4 pb-5">
        {/* Donut chart */}
        <div className="relative flex-shrink-0" style={{ width: SIZE, height: SIZE }}>
          <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
            {/* Background track */}
            <circle cx={CX} cy={CY} r={RADIUS} fill="none" stroke="#232323" strokeWidth={STROKE} />
            {/* Segments */}
            <DonutSegment fraction={easyFrac}   startDeg={easyStart}   color="#22c55e" />
            <DonutSegment fraction={mediumFrac} startDeg={mediumStart} color="#f59e0b" />
            <DonutSegment fraction={hardFrac}   startDeg={hardStart}   color="#ef4444" />
          </svg>
          {/* Center label — absolutely centered over SVG */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xl font-black text-[#e8e8e8] leading-none">{totalSolved}</span>
            <span className="text-[10px] text-[#555] mt-0.5">Solved</span>
          </div>
        </div>

        {/* Legend + per-difficulty bars */}
        <div className="flex flex-col gap-3 flex-1 min-w-0">
          <StatRow color="#22c55e" label="Easy"   solved={solvedEasy}   total={easy}   />
          <StatRow color="#f59e0b" label="Medium" solved={solvedMedium} total={medium} />
          <StatRow color="#ef4444" label="Hard"   solved={solvedHard}   total={hard}   />
        </div>
      </div>
    </div>
  );
}

function StatRow({ color, label, solved, total }: {
  color: string; label: string; solved: number; total: number;
}) {
  const pct = (solved / total) * 100;
  return (
    <div className="flex items-center gap-2 w-full">
      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
      <span className="text-xs font-medium w-12 flex-shrink-0" style={{ color }}>{label}</span>
      <span className="text-xs text-[#888] w-8 flex-shrink-0 text-right">{solved}</span>
      <span className="text-[10px] text-[#3a3a3a] flex-shrink-0">/ {total}</span>
    </div>
  );
}
