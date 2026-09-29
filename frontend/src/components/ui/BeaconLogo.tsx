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
    purple: '#ECAF29', // Replaced indigo with golden color
    gradient: '#ECAF29', // Replaced gradient with golden color
    gold: '#fbbf24', // Vibrant Tailwind Amber-400
    auto: 'currentColor',
  };

  const ringColor =
    variant === 'white' ? '#ffffff' : '#ECAF29';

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
        {/* Vibrant glowing gradient for the logo */}
        <linearGradient
          id={`${uid}-g`}
          x1="0" y1="0" x2="100" y2="100"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#00f2fe" />
          <stop offset="45%" stopColor="#4facfe" />
          <stop offset="100%" stopColor="#863bff" />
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

        {/* Beam Fade Masks (makes beams fade to transparent at the edges) */}
        <linearGradient id={`${uid}-grad-l`} x1="43" y1="24" x2="5" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="white" stopOpacity="0.95" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={`${uid}-fade-l`}>
          <path d="M 43 24 L 5 12 L 10 32 Z" fill={`url(#${uid}-grad-l)`} />
        </mask>

        <linearGradient id={`${uid}-grad-r`} x1="57" y1="24" x2="95" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="white" stopOpacity="0.95" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={`${uid}-fade-r`}>
          <path d="M 57 24 L 95 12 L 90 32 Z" fill={`url(#${uid}-grad-r)`} />
        </mask>

        {/* Lighthouse Mask for cutouts */}
        <mask id={`${uid}-mask`}>
          <rect x="0" y="0" width="100" height="100" fill="white" />

          {/* The `< >` brackets cut out */}
          <path d="M 46 48 L 38 58 L 46 68 M 54 48 L 62 58 L 54 68"
            fill="none"
            stroke="black"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Ribbon cutouts to create the swirling path effect */}
          <path d="M 27 75 C 45 65, 55 55, 66 48" fill="none" stroke="black" strokeWidth="4" />
          <path d="M 37 42 C 45 38, 52 35, 61 33" fill="none" stroke="black" strokeWidth="4" />

          {/* Lantern window cutouts */}
          <rect x="46.5" y="21" width="7" height="9" fill="black" rx="1" />
        </mask>
      </defs>

      {/* ── Radar signal rings ─────────────────────────────────────── */}
      {showRings && (
        <>
          <circle cx="50" cy="50" r="46" stroke={ringColor} strokeWidth="0.6" opacity="0.16" />
          <circle cx="50" cy="50" r="36" stroke={ringColor} strokeWidth="0.6" opacity="0.22" />
          <circle cx="50" cy="50" r="26" stroke={ringColor} strokeWidth="0.6" opacity="0.3" />
        </>
      )}

      {/* ── Lighthouse SVG Shape ───────────────────────────────────── */}
      <g
        fill={starFill[variant]}
        filter={glowDev ? `url(#${uid}-gf)` : undefined}
        mask={`url(#${uid}-mask)`}
      >
        {/* Sweeping Road/Path at the bottom */}
        <path d="M 12 95 Q 30 85 50 85 T 88 95 L 82 100 Q 60 90 50 90 T 18 100 Z" />

        {/* The main lighthouse tower */}
        <path d="M 32 85 L 68 85 L 59 34 L 41 34 Z" />

        {/* Balcony */}
        <path d="M 37 34 L 63 34 L 63 31 L 37 31 Z" />

        {/* Lantern Room */}
        <path d="M 43 31 L 57 31 L 55 18 L 45 18 Z" />

        {/* Dome Roof */}
        <path d="M 40 18 Q 50 8 60 18 Z" />

        {/* Spire */}
        <rect x="49" y="3" width="2" height="10" rx="1" />

        {/* Light Beams (using the fade masks) */}
        <path d="M 43 24 L 5 12 L 10 32 Z" mask={`url(#${uid}-fade-l)`} />
        <path d="M 57 24 L 95 12 L 90 32 Z" mask={`url(#${uid}-fade-r)`} />
      </g>
    </svg>
  );
}
