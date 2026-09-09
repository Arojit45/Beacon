import React, { useEffect, useState, useRef } from 'react';
import './MouseCodeTrail.css';

const SYMBOLS = ['{ }', '/>', 'const', '=>', 'λ', '010', '[ ]', 'if()', '++', '==='];

interface TrailParticle {
  id: number;
  x: number;
  y: number;
  symbol: string;
  color: string;
}

const COLORS = [
  '#863bff', // Purple
  '#d4a843', // Gold
  '#47bfff', // Blue
  '#22c55e', // Green
  '#f97316', // Orange
  '#e879f9', // Pink
];

export function MouseCodeTrail() {
  const [particles, setParticles] = useState<TrailParticle[]>([]);
  const idCounter = useRef(0);
  const lastTime = useRef(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      // Only spawn every 60ms to prevent overwhelming the DOM
      if (now - lastTime.current < 60) return;
      lastTime.current = now;

      // Don't spawn if hovering over buttons or links so it isn't distracting
      if ((e.target as HTMLElement).closest('button, a')) return;

      const newParticle: TrailParticle = {
        id: idCounter.current++,
        x: e.clientX,
        y: e.clientY,
        symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };

      setParticles((prev) => [...prev, newParticle]);

      // Remove after animation completes (1.5s)
      setTimeout(() => {
        setParticles((prev) => prev.filter((p) => p.id !== newParticle.id));
      }, 1500);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="mouse-code-trail-container">
      {particles.map((p) => (
        <span
          key={p.id}
          className="mouse-code-particle"
          style={{
            left: p.x,
            top: p.y,
            color: p.color,
            textShadow: `0 0 8px ${p.color}80`,
          }}
        >
          {p.symbol}
        </span>
      ))}
    </div>
  );
}
