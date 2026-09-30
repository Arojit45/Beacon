/**
 * RunLoading — "Processing" animation
 *
 * A horizontal scan-line that sweeps across the panel with
 * terminal-style "executing..." text. Consistent with the dark
 * amber/charcoal app theme. Fast, purposeful — not decorative.
 */
export function RunLoading() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-5 select-none px-4">
      {/* Scan bar */}
      <div className="w-full max-w-[260px] relative">
        {/* Track */}
        <div className="w-full h-[2px] bg-[#1c1c1c] rounded-full overflow-hidden">
          {/* Moving bar */}
          <div className="h-full bg-amber-400 rounded-full animate-run-scan" style={{ boxShadow: '0 0 8px rgba(251,191,36,0.8)' }} />
        </div>
        {/* Glow beneath */}
        <div className="absolute -bottom-2 left-0 right-0 h-3 bg-amber-400/10 blur-md rounded-full animate-run-scan" />
      </div>

      {/* Terminal text */}
      <div className="text-center space-y-1.5">
        <p className="text-[0.75rem] text-amber-400/80 font-mono tracking-widest animate-terminal-blink">
          EXECUTING TEST CASES_
        </p>
        <p className="text-[0.65rem] text-[#444] tracking-wider uppercase font-medium">
          Please wait…
        </p>
      </div>

      <style>{`
        @keyframes run-scan {
          0%   { width: 0%;   margin-left: 0%; }
          50%  { width: 60%;  }
          100% { width: 0%;   margin-left: 100%; }
        }
        .animate-run-scan {
          animation: run-scan 1.4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        @keyframes terminal-blink {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.4; }
        }
        .animate-terminal-blink {
          animation: terminal-blink 1.2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
