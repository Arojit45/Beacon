import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import type { SubmissionResultMeta } from '@/features/workspace/types/workspace.types';

interface AcceptedViewProps {
  meta: SubmissionResultMeta | null;
  submittedAt: string;
}

function formatMs(seconds: number): string {
  return `${(seconds * 1000).toFixed(0)} ms`;
}

function formatMemory(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/**
 * DecryptText Effect
 * Creates a "hacker/cyber" reveal effect by rapidly cycling through random
 * characters before locking in the final string letter by letter.
 */
function DecryptText({ text, delayMs = 0 }: { text: string; delayMs?: number }) {
  const [displayText, setDisplayText] = useState('');
  const [started, setStarted] = useState(false);
  const iterations = useRef(0);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*';

  useEffect(() => {
    const timeout = setTimeout(() => {
      setStarted(true);
      // Initialize with random chars
      setDisplayText(text.split('').map(() => chars[Math.floor(Math.random() * chars.length)]).join(''));
    }, delayMs);
    return () => clearTimeout(timeout);
  }, [text, delayMs]);

  useEffect(() => {
    if (!started) return;
    
    const interval = setInterval(() => {
      setDisplayText((current) =>
        current.split('').map((_, index) => {
          if (index < iterations.current) return text[index];
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('')
      );

      if (iterations.current >= text.length) {
        clearInterval(interval);
      }
      iterations.current += 1 / 2; // Controls reveal speed
    }, 30);

    return () => clearInterval(interval);
  }, [text, started]);

  return <span>{displayText}</span>;
}

/**
 * AcceptedView — "Cybernetic Core" animation
 * 
 * Psychology of the "kick":
 * 1. Impact: A sharp shockwave (CSS animation).
 * 2. Precision: Geometric shapes (hexagon/diamond) locking into place.
 * 3. Decoding: Text decrypts to simulate "cracking" the problem.
 * 4. Ambient: A lingering, satisfying neon glow.
 */
export function AcceptedView({ meta, submittedAt }: AcceptedViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Digital Rain / Ascent background (subtle upward particles)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width = canvas.offsetWidth;
    const H = canvas.height = canvas.offsetHeight;

    type Particle = { x: number; y: number; speed: number; length: number; alpha: number };
    const particles: Particle[] = Array.from({ length: 40 }, () => ({
      x: Math.random() * W,
      y: H + Math.random() * 200,
      speed: 1 + Math.random() * 3,
      length: 5 + Math.random() * 20,
      alpha: 0.1 + Math.random() * 0.4,
    }));

    let animId: number;
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      
      ctx.fillStyle = '#10b981'; // Emerald 500
      for (const p of particles) {
        p.y -= p.speed;
        if (p.y < -p.length) {
          p.y = H + Math.random() * 50;
          p.x = Math.random() * W;
        }
        
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(p.x, p.y, 1.5, p.length);
      }
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  const passed = meta?.testcasePass ?? 0;
  const total = meta?.totalTestcase ?? 0;

  return (
    <div className="relative flex flex-col items-center justify-start px-4 pt-6 pb-6 select-none overflow-hidden min-h-[300px]">
      {/* Background Digital Ascent Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none opacity-40 mix-blend-screen"
        style={{ zIndex: 0 }}
      />

      {/* Central Animation Container */}
      <div className="relative z-10 w-full flex flex-col items-center gap-6">
        
        {/* Core Icon Group */}
        <div className="relative flex items-center justify-center mt-4">
          {/* Outer Shockwave */}
          <div className="absolute inset-0 rounded-full border-2 border-emerald-400 opacity-0 animate-shockwave pointer-events-none" />
          
          {/* Ambient Glow */}
          <div className="absolute w-24 h-24 bg-emerald-500/20 blur-2xl rounded-full animate-pulse-glow" />
          
          {/* The Geometric Core (Diamond) */}
          <div className="relative w-16 h-16 bg-[#0a1f16] border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center transform rotate-45 animate-core-lock overflow-hidden">
            {/* Inner rotating grid/scanline */}
            <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(16,185,129,0.1)_50%)] bg-[length:100%_4px] animate-scan" />
            
            {/* The Checkmark (counter-rotated to appear upright) */}
            <div className="transform -rotate-45">
              <Check 
                size={32} 
                className="text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" 
                strokeWidth={3}
                style={{
                  strokeDasharray: 100,
                  strokeDashoffset: 100,
                  animation: 'draw-check 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.5s forwards'
                }}
              />
            </div>
          </div>
        </div>

        {/* Status Text & Timestamp */}
        <div className="text-center space-y-1 mt-2">
          <h2 
            className="text-2xl font-black text-emerald-400 tracking-[0.2em] uppercase"
            style={{ textShadow: '0 0 15px rgba(16,185,129,0.5)' }}
          >
            <DecryptText text="ACCEPTED" delayMs={400} />
          </h2>
          <p className="text-[0.65rem] text-[#666] font-mono tracking-widest animate-fade-in-delayed">
            {new Date(submittedAt).toLocaleTimeString()}
          </p>
        </div>

        {/* Progress Bar (Test cases) */}
        <div className="w-full max-w-[85%] mt-2 animate-slide-up-delayed">
          <div className="flex items-end justify-between mb-2">
            <span className="text-[0.65rem] text-[#666] uppercase tracking-wider font-semibold">Testcases</span>
            <span className="text-emerald-400 font-bold font-mono text-sm shadow-emerald-400/20 drop-shadow-md">
              {passed} / {total}
            </span>
          </div>
          <div className="w-full h-1 bg-[#1a1a1a] overflow-hidden border border-[#222]">
            <div
              className="h-full bg-emerald-400 relative"
              style={{
                width: total > 0 ? `${(passed / total) * 100}%` : '100%',
                boxShadow: '0 0 10px rgba(16,185,129,0.8)',
                animation: 'fill-bar 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.6s backwards'
              }}
            >
              {/* Highlight sweep effect on the bar */}
              <div className="absolute top-0 bottom-0 left-0 right-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-sweep" />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        {meta && (
          <div className="grid grid-cols-2 gap-3 w-full max-w-[85%] mt-2 animate-slide-up-delayed-more">
            {/* Runtime Card */}
            <div className="relative group bg-gradient-to-b from-[#161616] to-[#0f0f0f] border border-[#2a2a2a] rounded-lg p-3 overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <p className="text-[0.65rem] text-[#555] uppercase tracking-widest font-semibold mb-1">
                Runtime
              </p>
              <p className="text-lg font-bold text-[#e0e0e0] font-mono drop-shadow-sm">
                <DecryptText text={formatMs(meta.executionTime)} delayMs={800} />
              </p>
            </div>
            
            {/* Memory Card */}
            <div className="relative group bg-gradient-to-b from-[#161616] to-[#0f0f0f] border border-[#2a2a2a] rounded-lg p-3 overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <p className="text-[0.65rem] text-[#555] uppercase tracking-widest font-semibold mb-1">
                Memory
              </p>
              <p className="text-lg font-bold text-[#e0e0e0] font-mono drop-shadow-sm">
                <DecryptText text={formatMemory(meta.memoryUsed)} delayMs={900} />
              </p>
            </div>
          </div>
        )}
      </div>

      <style>{`
        /* Core Animations */
        @keyframes shockwave {
          0% { transform: scale(0.5); opacity: 1; border-width: 4px; }
          100% { transform: scale(2.5); opacity: 0; border-width: 1px; }
        }
        .animate-shockwave {
          animation: shockwave 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @keyframes core-lock {
          0% { transform: scale(0) rotate(0deg); opacity: 0; }
          60% { transform: scale(1.1) rotate(50deg); opacity: 1; }
          100% { transform: scale(1) rotate(45deg); opacity: 1; }
        }
        .animate-core-lock {
          animation: core-lock 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        @keyframes draw-check {
          to { stroke-dashoffset: 0; }
        }

        @keyframes pulse-glow {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }
        .animate-pulse-glow {
          animation: pulse-glow 3s ease-in-out infinite;
        }

        @keyframes scan {
          from { background-position: 0 0; }
          to { background-position: 0 8px; }
        }
        .animate-scan {
          animation: scan 1s linear infinite;
        }

        /* Staggered entry animations */
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in-delayed {
          animation: fade-in 0.4s ease forwards 0.8s;
          opacity: 0;
        }

        @keyframes slide-up {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up-delayed {
          animation: slide-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards 0.6s;
          opacity: 0;
        }
        .animate-slide-up-delayed-more {
          animation: slide-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards 0.75s;
          opacity: 0;
        }

        @keyframes fill-bar {
          from { width: 0%; }
        }

        @keyframes sweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .animate-sweep {
          animation: sweep 2s ease-in-out infinite 1.5s;
        }
      `}</style>
    </div>
  );
}
