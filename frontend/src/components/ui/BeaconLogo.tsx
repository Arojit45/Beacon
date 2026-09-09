/**
 * BeaconLogo — The Signal Star
 *
 * A fusion of three concepts:
 *   1. Compass Rose  — 8-pointed navigation star, the elongated top ray points "north"
 *      toward the developer's goal (aspiration / direction)
 *   2. Hexagonal Void Center — code structure, precision, the hollow at the core
 *      that says "there is always more to discover"
 *   3. Radar Signal Rings — Beacon transmits, guides, communicates
 *
 * Together: a guiding light that broadcasts signal across the universe of code.
 */

import type { SVGProps } from 'react';

type LogoVariant = 'white' | 'purple' | 'gradient' | 'gold' | 'auto';
type GlowLevel = 'none' | 'soft' | 'bright';

interface BeaconLogoProps extends SVGProps<SVGSVGElement> {
  size?: number;
  variant?: LogoVariant;
  showRings?: boolean;
  glow?: GlowLevel;
}

const STAR_POINTS =
  '50,5 57,33 78,22 67,43 94,50 67,57 78,78 57,67 50,95 43,67 22,78 33,57 6,50 33,43 22,22 43,33';

const HEX_POINTS = '50,43.5 55.5,46.75 55.5,53.25 50,56.5 44.5,53.25 44.5,46.75';

export function BeaconLogo({
  size = 36,
  variant = 'purple',
  showRings = false,
  glow = 'none',
  className,
  style,
  ...rest
}: BeaconLogoProps) {
  // Unique prefix so multiple logos on the same page don't clash on filter/gradient IDs
  const uid = `bsl-${size}-${variant}`;

  const starFill: Record<LogoVariant, string> = {
    white: '#ffffff',
    purple: '#863bff',
    gradient: `url(#${uid}-g)`,
    gold: '#d4a843',
    auto: 'currentColor',
  };

  const ringColor =
    variant === 'gold' ? '#d4a843' : variant === 'white' ? '#ffffff' : '#863bff';

  const glowDev = { none: null, soft: '2.5', bright: '5' }[glow];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-label="Beacon logo"
      {...rest}
    >
      <defs>
        {/* Gradient fill for the star */}
        <linearGradient
          id={`${uid}-g`}
          x1="50" y1="0" x2="50" y2="100"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%"   stopColor="#e2d1ff" />
          <stop offset="45%"  stopColor="#9b5af7" />
          <stop offset="100%" stopColor="#5a17f0" />
        </linearGradient>

        {/* Glow filter */}
        {glowDev && (
          <filter id={`${uid}-gf`} x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={glowDev} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>

      {/* ── Radar signal rings ─────────────────────────────────────── */}
      {showRings && (
        <>
          <circle cx="50" cy="50" r="46" stroke={ringColor} strokeWidth="0.6" opacity="0.12" />
          <circle cx="50" cy="50" r="36" stroke={ringColor} strokeWidth="0.6" opacity="0.18" />
          <circle cx="50" cy="50" r="26" stroke={ringColor} strokeWidth="0.6" opacity="0.26" />
        </>
      )}

      {/* ── 8-pointed navigation star ──────────────────────────────── */}
      {/* 4 cardinal rays + 4 diagonal rays; top ray deliberately elongated */}
      <polygon
        points={STAR_POINTS}
        fill={starFill[variant]}
        filter={glowDev ? `url(#${uid}-gf)` : undefined}
      />

      {/* ── Hexagonal void at center ───────────────────────────────── */}
      {/* Uses the page background to "punch through" — the hollow truth inside every expert */}
      <polygon points={HEX_POINTS} fill="#07070e" />
    </svg>
  );
}
