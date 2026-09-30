import { useEffect, useRef } from 'react';

/**
 * SubmissionLoading — "Neural Pulse" animation
 *
 * Central amber dot with 3 sonar rings that expand and fade.
 * Consistent with the dark amber/charcoal app aesthetic.
 * Slow (1.8s), professional — not childish.
 */
export function SubmissionLoading() {
  const dotRef = useRef<number>(0);

  // Animated ellipsis counter
  const ellipsisRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let count = 0;
    const id = setInterval(() => {
      count = (count + 1) % 4;
      if (ellipsisRef.current) {
        ellipsisRef.current.textContent = '.'.repeat(count);
      }
    }, 400);
    return () => clearInterval(id);
  }, []);

  void dotRef.current; // suppress lint

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 py-8 select-none">
      {/* Sonar rings */}
      <div className="relative flex items-center justify-center w-20 h-20">
        {/* Ring 1 */}
        <div
          className="absolute rounded-full border border-amber-500/40"
          style={{
            width: '100%', height: '100%',
            animation: 'sonar-ring 1.8s ease-out infinite',
          }}
        />
        {/* Ring 2 */}
        <div
          className="absolute rounded-full border border-amber-500/30"
          style={{
            width: '100%', height: '100%',
            animation: 'sonar-ring 1.8s ease-out 0.6s infinite',
          }}
        />
        {/* Ring 3 */}
        <div
          className="absolute rounded-full border border-amber-500/20"
          style={{
            width: '100%', height: '100%',
            animation: 'sonar-ring 1.8s ease-out 1.2s infinite',
          }}
        />

        {/* Center dot */}
        <div
          className="w-4 h-4 rounded-full bg-amber-500"
          style={{
            boxShadow: '0 0 12px rgba(245,158,11,0.7), 0 0 24px rgba(245,158,11,0.3)',
            animation: 'center-pulse 1.8s ease-in-out infinite',
          }}
        />
      </div>

      {/* Text */}
      <div className="text-center space-y-1">
        <p className="text-[0.82rem] font-medium text-[#888] tracking-wide">
          Judging your solution<span ref={ellipsisRef} />
        </p>
        <p className="text-[0.7rem] text-[#444] tracking-wider uppercase">
          Running all test cases
        </p>
      </div>

      <style>{`
        @keyframes sonar-ring {
          0%   { transform: scale(0.4); opacity: 0.8; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes center-pulse {
          0%, 100% { transform: scale(1);    opacity: 1; }
          50%       { transform: scale(1.15); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}
