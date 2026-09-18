/**
 * SkyCanvas — GPU-accelerated animated Aurora Sky for Beacon light mode
 *
 * Features:
 *  • Flowing, generative aurora light waves (Bezier curves driven by time/sine)
 *  • Premium glassy aesthetic, high-tech and clean
 *  • Interactive "data sparks" on click/touch
 *  • HiDPI-aware (devicePixelRatio scaling)
 *  • prefers-reduced-motion → static beautiful gradient, no animation
 */
import React, { useEffect, useRef, useCallback } from 'react';

/* ── Types ─────────────────────────────────────────────────────────── */
interface Spark {
  x: number; y: number; // canvas px coords
  vx: number; vy: number; // velocity
  life: number; // 1.0 to 0.0
  color: string;
}

/* ── Configuration ─────────────────────────────────────────────────── */
const COLORS = [
  'rgba(110, 190, 255, 0.6)', // Cyan
  'rgba(255, 235, 120, 0.5)', // Gold
  'rgba(180, 160, 255, 0.4)', // Soft Purple
];

/* ── Draw the Aurora Waves ─────────────────────────────────────────── */
function drawAurora(ctx: CanvasRenderingContext2D, W: number, H: number, time: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const layers = 3;
  for (let i = 0; i < layers; i++) {
    const color = COLORS[i % COLORS.length];
    
    // Calculate control points based on time and layer index
    const t = time * (0.0002 + i * 0.0001);
    
    // Wave points
    const y1 = H * 0.4 + Math.sin(t) * H * 0.2;
    const y2 = H * 0.5 + Math.cos(t * 1.3 + i) * H * 0.3;
    const y3 = H * 0.6 + Math.sin(t * 0.8 + i * 2) * H * 0.25;
    
    const cx1 = W * 0.25;
    const cx2 = W * 0.75;
    
    // Gradient for the wave
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, H); // start bottom left
    ctx.lineTo(0, y1);
    ctx.bezierCurveTo(cx1, y2, cx2, y3, W, y1);
    ctx.lineTo(W, H); // down to bottom right
    ctx.fill();
  }
  
  ctx.restore();
}

/* ── Draw Interactive Sparks ───────────────────────────────────────── */
function drawSparks(ctx: CanvasRenderingContext2D, sparks: Spark[], dt: number): Spark[] {
  const alive: Spark[] = [];
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  
  for (const s of sparks) {
    s.life -= dt * 0.8; // fade out speed
    if (s.life <= 0) continue;
    
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 20 * dt; // slight gravity
    
    ctx.globalAlpha = s.life;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2 + s.life * 2, 0, Math.PI * 2);
    ctx.fill();
    
    alive.push(s);
  }
  
  ctx.restore();
  return alive;
}

/* ── Component ──────────────────────────────────────────────────────── */
export function SkyCanvas({ visible }: { visible: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparksRef = useRef<Spark[]>([]);
  const rafRef    = useRef(0);
  const lastTRef  = useRef(0);

  const targetScrollRef = useRef(0);
  const scrollRatioRef  = useRef(0);

  /* spawn sparks at client coordinates */
  const spawnSparks = useCallback((cx: number, cy: number) => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr  = window.devicePixelRatio || 1;
    
    const x = (cx - rect.left) * dpr;
    const y = (cy - rect.top) * dpr;
    
    for (let i = 0; i < 8; i++) { // Reduced spark count for performance
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 150;
      sparksRef.current.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        color: i % 2 === 0 ? '#ffffff' : '#ffd700', // white and gold
      });
    }
  }, [visible]);

  useEffect(() => {
    if (!visible) return;

    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      targetScrollRef.current = h > 0 ? Math.max(0, Math.min(1, window.scrollY / h)) : 0;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    scrollRatioRef.current = targetScrollRef.current; // Initialize instantly

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr      = window.devicePixelRatio || 1;
    const noAnim   = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0;

    /* initialise / reinitialise on resize */
    const init = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width          = W * dpr;
      canvas.height         = H * dpr;
      canvas.style.width    = `${W}px`;
      canvas.style.height   = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    init();
    window.addEventListener('resize', init);

    /* interaction handlers */
    const onClick = (e: MouseEvent)  => spawnSparks(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent)  =>
      Array.from(e.touches).forEach(t => spawnSparks(t.clientX, t.clientY));

    window.addEventListener('click',      onClick);
    window.addEventListener('touchstart', onTouch, { passive: true });

    /* main render loop */
    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTRef.current) / 1000, 0.08); // cap dt
      lastTRef.current = now;

      // Smooth interpolation for scroll ratio
      scrollRatioRef.current += (targetScrollRef.current - scrollRatioRef.current) * 8 * dt;
      const sr = scrollRatioRef.current;

      ctx.clearRect(0, 0, W, H);

      /* — sky base gradient — */
      const r1 = Math.round(74 + sr * (24 - 74));
      const g1 = Math.round(157 + sr * (24 - 157));
      const b1 = Math.round(241 + sr * (60 - 241));
      
      const r2 = Math.round(144 + sr * (160 - 144));
      const g2 = Math.round(203 + sr * (50 - 203));
      const b2 = Math.round(248 + sr * (90 - 248));
      
      const r3 = Math.round(210 + sr * (240 - 210));
      const g3 = Math.round(238 + sr * (130 - 238));
      const b3 = Math.round(255 + sr * (50 - 255));
      
      const r4 = 255;
      const g4 = Math.round(255 + sr * (200 - 255));
      const b4 = Math.round(255 + sr * (150 - 255));

      const skyG = ctx.createLinearGradient(0, 0, 0, H);
      skyG.addColorStop(0.00, `rgb(${r1},${g1},${b1})`);
      skyG.addColorStop(0.50, `rgb(${r2},${g2},${b2})`);
      skyG.addColorStop(0.80, `rgb(${r3},${g3},${b3})`);
      skyG.addColorStop(1.00, `rgb(${r4},${g4},${b4})`);
      ctx.fillStyle = skyG;
      ctx.fillRect(0, 0, W, H);

      /* — sun glow (moves East to West in an arc) — */
      // sr = 0: morning (sx = 0.7, sy = 0.3)
      // sr = 0.5: noon (sx = 0.4, sy = 0.15)
      // sr = 1: evening (sx = 0.1, sy = 0.8)
      const sx = W * (0.70 - sr * 0.6); 
      const sy = H * (1.6 * sr * sr - 1.1 * sr + 0.3);
      const sunSize = W * (0.6 + sr * 0.2);

      const sunG = ctx.createRadialGradient(sx, sy, 0, sx, sy, sunSize);
      sunG.addColorStop(0.00, 'rgba(255,250,210,0.8)');
      sunG.addColorStop(0.20, `rgba(255,220,100,${0.3 + sr * 0.2})`);
      sunG.addColorStop(0.50, `rgba(255,180,50,${0.05 + sr * 0.15})`);
      sunG.addColorStop(1.00, 'rgba(0,0,0,0)');
      ctx.fillStyle = sunG;
      ctx.fillRect(0, 0, W, H);

      /* — Aurora waves — */
      // If no motion, pass a fixed time so it stays beautiful but still
      drawAurora(ctx, W, H, noAnim ? 5000 : now);

      /* — interactive sparks — */
      sparksRef.current = drawSparks(ctx, sparksRef.current, dt);

      rafRef.current = requestAnimationFrame(drawFrame);
    };

    lastTRef.current = performance.now();
    rafRef.current   = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize',     init);
      window.removeEventListener('click',      onClick);
      window.removeEventListener('touchstart', onTouch);
    };
  }, [visible, spawnSparks]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position:      'fixed',
        inset:         0,
        width:         '100%',
        height:        '100%',
        zIndex:        0,
        pointerEvents: 'none',
        display:       'block',
      }}
      aria-hidden
    />
  );
}
