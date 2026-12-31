import React from 'react';

interface IconProps {
  className?: string;
}

export function WoolBallIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="woolGrad2" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#fffdf9" />
          <stop offset="70%" stopColor="#f0e7d5" />
          <stop offset="100%" stopColor="#d9c9ac" />
        </radialGradient>
      </defs>
      <circle cx="40" cy="40" r="24" fill="url(#woolGrad2)" stroke="#4d3221" strokeWidth="3.2" />
      <circle cx="26" cy="34" r="10" fill="url(#woolGrad2)" stroke="#4d3221" strokeWidth="2.8" />
      <circle cx="54" cy="34" r="10" fill="url(#woolGrad2)" stroke="#4d3221" strokeWidth="2.8" />
      <circle cx="40" cy="24" r="10" fill="url(#woolGrad2)" stroke="#4d3221" strokeWidth="2.8" />
      <circle cx="40" cy="40" r="21" fill="url(#woolGrad2)" />
      <path
        d="M25 38c8-5 20-6 31-1M24 49c10-4 22-4 32 0"
        fill="none"
        stroke="#a38d72"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="31" cy="29" r="3.5" fill="#ffffff" opacity="0.9" />
    </svg>
  );
}

export function PomegranateIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="pomGrad2" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#e45e52" />
          <stop offset="65%" stopColor="#b83227" />
          <stop offset="100%" stopColor="#7f1d16" />
        </radialGradient>
      </defs>
      <path
        d="M33 21l-4-9 8 4 3-7 3 7 8-4-4 9z"
        fill="#a32a20"
        stroke="#4d3221"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M46 21c8-8 17-7 20-2-6 7-14 9-20 4z"
        fill="#39855a"
        stroke="#4d3221"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M40 20c-16 0-26 11-26 25 0 15 11 26 26 26s26-11 26-26c0-14-10-25-26-25z"
        fill="url(#pomGrad2)"
        stroke="#4d3221"
        strokeWidth="3.2"
      />
      <ellipse cx="29" cy="36" rx="5.5" ry="9" transform="rotate(-18 29 36)" fill="#f7a095" opacity="0.65" />
    </svg>
  );
}

export function JuniperIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <path
        d="M22 62c12-14 25-29 39-44"
        fill="none"
        stroke="#4d3221"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M32 50c-12-2-17-9-13-15 7-1 14 4 16 12z"
        fill="#2e7a54"
        stroke="#4d3221"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M40 42c13 0 21-6 20-13-7-1-15 3-18 11z"
        fill="#398f64"
        stroke="#4d3221"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M48 31c-10-4-14-12-9-17 7 0 12 6 12 15z"
        fill="#246344"
        stroke="#4d3221"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="38" cy="44" r="6" fill="#2c536e" stroke="#4d3221" strokeWidth="2.4" />
      <circle cx="36" cy="42" r="1.8" fill="#a8d1ec" />
      <circle cx="48" cy="40" r="5.5" fill="#325d7a" stroke="#4d3221" strokeWidth="2.4" />
      <circle cx="46" cy="38" r="1.5" fill="#a8d1ec" />
      <circle cx="44" cy="28" r="5" fill="#244861" stroke="#4d3221" strokeWidth="2.2" />
    </svg>
  );
}

// العتم (Omani Wild Olive sprig)
export function AtamIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <path
        d="M20 60c14-16 26-26 42-40"
        fill="none"
        stroke="#4d3221"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      {/* Silvery-olive leaves */}
      <path
        d="M26 42c-8-11-4-20 4-20 7 4 9 13 4 21z"
        fill="#6e8546"
        stroke="#3b2618"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M46 27c10-9 19-6 20 1-5 8-14 9-20 5z"
        fill="#829955"
        stroke="#3b2618"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M36 52c11 4 19 10 17 17-9 1-17-5-19-13z"
        fill="#596e35"
        stroke="#3b2618"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Wild olives */}
      <ellipse cx="44" cy="44" rx="6.5" ry="8.5" transform="rotate(-18 44 44)" fill="#3b4922" stroke="#2b1d14" strokeWidth="2.4" />
      <ellipse cx="42" cy="41" rx="2" ry="3.2" transform="rotate(-18 42 41)" fill="#b2c48c" opacity="0.7" />
      <ellipse cx="32" cy="54" rx="5.5" ry="7.5" transform="rotate(14 32 54)" fill="#2e3b1a" stroke="#2b1d14" strokeWidth="2.4" />
    </svg>
  );
}

export function SandstormIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="29" fill="#e6cfa3" opacity="0.75" />
      <path
        d="M14 28h34c6 0 11-3.5 11-8.5S54 11 49 11c-4 0-7 2-8 5"
        fill="none"
        stroke="#8f5d24"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M10 41h46c6 0 10 4 10 9s-4 9-9 9c-4 0-7-2-8-5"
        fill="none"
        stroke="#a86d28"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d="M20 56h20c4 0 6.5 2.5 6.5 5.5S44 67 40 67"
        fill="none"
        stroke="#704718"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="19" r="3" fill="#b3782c" />
      <circle cx="62" cy="31" r="2.8" fill="#8f5d24" />
      <circle cx="56" cy="64" r="2.5" fill="#704718" />
    </svg>
  );
}

export function ColdWindIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <path
        d="M14 31h35c6 0 10-4 10-9s-4-9-9-9"
        fill="none"
        stroke="#2c5e80"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M12 43h45c6 0 10 4 10 9s-4 9-9 9"
        fill="none"
        stroke="#1e445e"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M22 55h22"
        fill="none"
        stroke="#5288ad"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="62" cy="24" r="3" fill="#64a4d1" />
      <circle cx="22" cy="64" r="2.8" fill="#64a4d1" />
    </svg>
  );
}

export function SheepSvg({ className = 'w-16 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 90 74" className={className} aria-hidden="true">
      {/* Legs */}
      <rect x="27" y="49" width="7" height="17" rx="3.5" fill="#3a281d" />
      <rect x="39" y="51" width="7" height="16" rx="3.5" fill="#2e1e15" />
      <rect x="52" y="49" width="7" height="17" rx="3.5" fill="#3a281d" />
      <rect x="61" y="47" width="6.5" height="16" rx="3" fill="#2e1e15" />
      {/* Fluffy body */}
      <g fill="#fffdf8" stroke="#4d3221" strokeWidth="3">
        <circle cx="38" cy="34" r="16" />
        <circle cx="52" cy="32" r="17" />
        <circle cx="65" cy="36" r="13" />
        <circle cx="44" cy="43" r="14" />
        <circle cx="58" cy="43" r="13" />
      </g>
      {/* Hide interior outlines */}
      <g fill="#fffdf8">
        <circle cx="39" cy="35" r="14" />
        <circle cx="53" cy="34" r="15" />
        <circle cx="64" cy="37" r="11" />
        <circle cx="46" cy="42" r="12" />
        <circle cx="58" cy="42" r="11" />
      </g>
      {/* Cute dark-brown face */}
      <ellipse cx="22" cy="35" rx="11.5" ry="9.5" transform="rotate(-12 22 35)" fill="#4d3527" stroke="#2c1d13" strokeWidth="2.8" />
      {/* Ear */}
      <ellipse cx="29" cy="27" rx="6" ry="3.2" transform="rotate(25 29 27)" fill="#4d3527" stroke="#2c1d13" strokeWidth="2.2" />
      {/* Eyes */}
      <circle cx="17.5" cy="33" r="2.2" fill="#fffdf8" />
      <circle cx="17" cy="33" r="1" fill="#1e140e" />
      <path d="M14 40c2 2 5 2 6.5 0" fill="none" stroke="#ffd8c2" strokeWidth="1.6" strokeLinecap="round" />
      {/* Wool puff on forehead */}
      <circle cx="24" cy="24" r="6" fill="#fffdf8" stroke="#4d3221" strokeWidth="2.4" />
    </svg>
  );
}

export function ShepherdSvg({
  className = 'w-16 h-20',
  facingRight = false,
}: IconProps & { facingRight?: boolean }) {
  return (
    <svg
      viewBox="0 0 80 100"
      className={className}
      style={{ transform: facingRight ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      {/* Shepherd wooden staff */}
      <path
        d="M14 92L22 24c1-9 12-9 12 0"
        fill="none"
        stroke="#633a1e"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Feet / Sandals */}
      <ellipse cx="35" cy="91" rx="7" ry="4" fill="#4a2e19" />
      <ellipse cx="50" cy="91" rx="7" ry="4" fill="#4a2e19" />
      {/* Omani Dishdasha */}
      <path
        d="M27 42c0-7 7-11 16-11s16 4 16 11l6 46H21z"
        fill="#fffbf2"
        stroke="#3b2618"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Traditional mountain waistcoat/vest */}
      <path
        d="M28 42h30l2 22H26z"
        fill="#286949"
        stroke="#3b2618"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Red sash belt */}
      <rect x="26" y="59" width="34" height="6" rx="3" fill="#b83227" stroke="#3b2618" strokeWidth="2" />
      {/* Head */}
      <circle cx="43" cy="24" r="13" fill="#dfa87c" stroke="#3b2618" strokeWidth="2.8" />
      {/* Massar turban */}
      <path
        d="M29 21c0-10 6-16 14-16s14 6 14 16c-9-3-19-3-28 0z"
        fill="#b83227"
        stroke="#3b2618"
        strokeWidth="2.8"
      />
      <path d="M31 15c7-3 17-3 24 0" stroke="#ffd27d" strokeWidth="2.6" fill="none" strokeDasharray="4 4" />
      {/* Friendly face */}
      <circle cx="38" cy="24" r="1.9" fill="#2b1d14" />
      <circle cx="46" cy="24" r="1.9" fill="#2b1d14" />
      <path d="M37 30c3 3 7 3 10 0" fill="none" stroke="#4d3221" strokeWidth="2" strokeLinecap="round" />
      {/* Hand holding staff */}
      <circle cx="20" cy="52" r="5" fill="#dfa87c" stroke="#3b2618" strokeWidth="2.2" />
    </svg>
  );
}

// Traditional Omani Hand Spindle (المغزل اليدوي) — NO loom!
export function HandSpindleSvg({
  rotationDeg = 0,
  yarnFillRatio = 0.25,
  inGreenZone = true,
  className = 'w-56 h-72',
}: {
  rotationDeg?: number;
  yarnFillRatio?: number;
  inGreenZone?: boolean;
  className?: string;
}) {
  const clampedFill = Math.max(0.08, Math.min(1, yarnFillRatio));
  const yarnRadius = 11 + clampedFill * 20;
  const spinWobble = inGreenZone ? 0 : Math.sin(rotationDeg * 0.25) * 4;

  return (
    <svg
      viewBox="0 0 220 300"
      className={className}
      style={{ transform: `rotate(${spinWobble}deg)`, transition: 'transform 0.08s linear' }}
      aria-hidden="true"
    >
      {/* Top twisted wool thread leading up to hand */}
      <path
        d="M110 10C106 36 114 54 110 88"
        fill="none"
        stroke="#fffaf0"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M110 10C106 36 114 54 110 88"
        fill="none"
        stroke={inGreenZone ? '#286949' : '#b83227'}
        strokeWidth="1.8"
        strokeDasharray="6 6"
        strokeDashoffset={-rotationDeg * 0.4}
      />

      {/* Wooden hook at top */}
      <path
        d="M110 58c-8 0-8 14 0 18"
        fill="none"
        stroke="#6b4122"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Main vertical wooden spindle shaft */}
      <rect
        x="104"
        y="64"
        width="12"
        height="210"
        rx="6"
        fill="#7f4f2a"
        stroke="#352014"
        strokeWidth="3.2"
      />

      {/* Wound spun yarn cone growing as player keeps balance */}
      <ellipse
        cx="110"
        cy="170"
        rx={yarnRadius}
        ry={44 + clampedFill * 12}
        fill="#f7eedc"
        stroke="#4d3221"
        strokeWidth="3"
      />
      {/* Diagonal spiral yarn twist lines rotating dynamically */}
      <g clipPath="url(#yarnClip)">
        <defs>
          <clipPath id="yarnClip">
            <ellipse cx="110" cy="170" rx={yarnRadius - 2} ry={42 + clampedFill * 12} />
          </clipPath>
        </defs>
        {[-30, -15, 0, 15, 30, 45].map((off, idx) => (
          <path
            key={idx}
            d={`M${70} ${145 + off} Q110 ${160 + off + Math.sin((rotationDeg + idx * 45) * 0.05) * 6} ${150} ${145 + off}`}
            fill="none"
            stroke={idx % 2 === 0 ? '#d4b88d' : '#c9882c'}
            strokeWidth="3"
            opacity="0.7"
          />
        ))}
      </g>

      {/* Spinning wooden whorl disc near bottom */}
      <g>
        <ellipse
          cx="110"
          cy="218"
          rx="58"
          ry="16"
          fill="#a66d37"
          stroke="#352014"
          strokeWidth="3.6"
        />
        <ellipse cx="110" cy="214" rx="54" ry="12" fill="#c98d4b" stroke="#4d3221" strokeWidth="1.5" />
        {/* Rotating painted Omani dots/marks showing whorl spin speed */}
        {[0, 90, 180, 270].map((angle) => {
          const rad = ((angle + rotationDeg) * Math.PI) / 180;
          const x = 110 + Math.cos(rad) * 38;
          const y = 214 + Math.sin(rad) * 7;
          const color = angle % 180 === 0 ? '#b83227' : '#286949';
          return (
            <circle
              key={angle}
              cx={x}
              cy={y}
              r={Math.sin(rad) >= 0 ? 5.5 : 3.5}
              fill={color}
              opacity={Math.sin(rad) >= -0.3 ? 1 : 0.45}
            />
          );
        })}
      </g>

      {/* Tip shadow */}
      <ellipse cx="110" cy="285" rx="34" ry="7" fill="#352014" opacity="0.16" />
    </svg>
  );
}

// Wool Caravan Cart for Stage 5 ("قافلة القمة")
export function CaravanSvg({ className = 'w-20 h-24' }: IconProps) {
  return (
    <svg viewBox="0 0 90 110" className={className} aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="45" cy="95" rx="30" ry="8" fill="#2b1d14" opacity="0.28" />
      {/* Wheels */}
      <rect x="8" y="48" width="11" height="32" rx="4" fill="#59351c" stroke="#2b1d14" strokeWidth="2.6" />
      <rect x="71" y="48" width="11" height="32" rx="4" fill="#59351c" stroke="#2b1d14" strokeWidth="2.6" />
      {/* Wooden wagon bed */}
      <rect x="17" y="28" width="56" height="62" rx="8" fill="#8f582c" stroke="#352014" strokeWidth="3.2" />
      {/* Colorful bundled wool sacks tied securely */}
      <ellipse cx="34" cy="48" rx="14" ry="15" fill="#fffaf0" stroke="#352014" strokeWidth="2.6" />
      <ellipse cx="56" cy="48" rx="14" ry="15" fill="#e6b143" stroke="#352014" strokeWidth="2.6" />
      <ellipse cx="45" cy="66" rx="19" ry="15" fill="#b83227" stroke="#352014" strokeWidth="2.6" />
      <ellipse cx="45" cy="36" rx="15" ry="10" fill="#286949" stroke="#352014" strokeWidth="2.4" />
      {/* Binding ropes */}
      <path d="M18 52h54M18 70h54" stroke="#d9c29c" strokeWidth="3" strokeDasharray="5 3" />
      {/* Front pulling harness & small lantern */}
      <path d="M31 28L36 10M59 28L54 10" stroke="#59351c" strokeWidth="4" strokeLinecap="round" />
      <circle cx="45" cy="14" r="6" fill="#ffcf54" stroke="#352014" strokeWidth="2" />
    </svg>
  );
}

export function GoldenWoolBallIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="goldWoolGrad" cx="38%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#fff7d1" />
          <stop offset="55%" stopColor="#f2be3e" />
          <stop offset="100%" stopColor="#b0750a" />
        </radialGradient>
      </defs>
      <circle cx="40" cy="40" r="24" fill="url(#goldWoolGrad)" stroke="#4d3221" strokeWidth="3.2" />
      <circle cx="26" cy="34" r="10" fill="url(#goldWoolGrad)" stroke="#4d3221" strokeWidth="2.8" />
      <circle cx="54" cy="34" r="10" fill="url(#goldWoolGrad)" stroke="#4d3221" strokeWidth="2.8" />
      <circle cx="40" cy="24" r="10" fill="url(#goldWoolGrad)" stroke="#4d3221" strokeWidth="2.8" />
      <circle cx="40" cy="40" r="21" fill="url(#goldWoolGrad)" />
      <path
        d="M25 38c8-5 20-6 31-1M24 49c10-4 22-4 32 0"
        fill="none"
        stroke="#8f5b04"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="31" cy="28" r="4" fill="#fffdf8" opacity="0.92" />
      <path d="M59 13l2.5 5 5 2.5-5 2.5-2.5 5-2.5-5-5-2.5 5-2.5z" fill="#fff7c2" stroke="#9d6608" strokeWidth="1.2" />
    </svg>
  );
}

export function SnowstormIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="30" fill="#d8ecfa" stroke="#2c5e80" strokeWidth="3" />
      {/* Snowflake crystal lines */}
      <g stroke="#2c5e80" strokeWidth="4" strokeLinecap="round">
        <line x1="40" y1="14" x2="40" y2="66" />
        <line x1="14" y1="40" x2="66" y2="40" />
        <line x1="22" y1="22" x2="58" y2="58" />
        <line x1="58" y1="22" x2="22" y2="58" />
      </g>
      <circle cx="40" cy="40" r="9" fill="#ffffff" stroke="#1e445e" strokeWidth="3" />
      <circle cx="24" cy="30" r="2.6" fill="#5288ad" />
      <circle cx="56" cy="50" r="2.6" fill="#5288ad" />
    </svg>
  );
}

export function GoldenLegendMedalSvg({ className = 'w-32 h-36' }: IconProps) {
  return (
    <svg viewBox="0 0 140 160" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="medalGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="40%" stopColor="#f0b630" />
          <stop offset="78%" stopColor="#c48108" />
          <stop offset="100%" stopColor="#855103" />
        </linearGradient>
      </defs>
      {/* Heritage Ribbons */}
      <path d="M44 86L28 152 54 138 66 154 74 96z" fill="#b83227" stroke="#352014" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M96 86L112 152 86 138 74 154 66 96z" fill="#286949" stroke="#352014" strokeWidth="3.5" strokeLinejoin="round" />
      {/* Scalloped Outer Starburst */}
      <polygon
        points="70,8 82,22 100,18 104,36 122,40 116,58 128,72 114,84 118,102 100,104 92,120 74,114 58,122 48,106 30,104 34,86 18,74 30,60 22,42 40,36 44,18 62,22"
        fill="url(#medalGold)"
        stroke="#352014"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      {/* Inner Seal Circle */}
      <circle cx="70" cy="65" r="36" fill="#fff8e3" stroke="#855103" strokeWidth="3.5" />
      <circle cx="70" cy="65" r="30" fill="#d99216" stroke="#352014" strokeWidth="2.2" />
      {/* Mountain peaks + tiny spindle silhouette */}
      <path d="M46 78L62 52 72 68 80 48 94 78z" fill="#fff8e3" stroke="#352014" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="68" y="42" width="4" height="38" rx="2" fill="#352014" />
      <ellipse cx="70" cy="60" rx="8" ry="12" fill="#b83227" stroke="#352014" strokeWidth="2" />
    </svg>
  );
}

// Royal Heritage Woven Piece produced by the Smart Textile Machine (red, black, white, gold)
export function RoyalTextileSvg({
  progressPct = 100,
  className = 'w-64 h-44',
}: {
  progressPct?: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, progressPct));
  const revealHeight = (clamped / 100) * 140;

  return (
    <svg viewBox="0 0 260 176" className={className} aria-label="القطعة الملكية التراثية المنسوجة">
      <defs>
        <clipPath id="royalReveal">
          <rect x="18" y={18 + (140 - revealHeight)} width="224" height={revealHeight} rx="4" />
        </clipPath>
      </defs>

      {/* Subtle fabric backing guide */}
      <rect x="14" y="14" width="232" height="148" rx="10" fill="#2c231e" stroke="#d99216" strokeWidth="4" />
      <rect x="20" y="20" width="220" height="136" rx="6" fill="#3d312a" opacity="0.5" />

      {/* Progressively revealed royal Omani geometric tapestry in Red, Black, White & Gold */}
      <g clipPath="url(#royalReveal)">
        {/* Crimson rich base */}
        <rect x="18" y="18" width="224" height="140" fill="#a8241d" />
        {/* Top & bottom onyx black borders */}
        <rect x="18" y="18" width="224" height="22" fill="#1e1b1a" />
        <rect x="18" y="136" width="224" height="22" fill="#1e1b1a" />
        {/* Pure white & gold trim lines */}
        <rect x="18" y="40" width="224" height="7" fill="#f7f1e3" />
        <rect x="18" y="129" width="224" height="7" fill="#f7f1e3" />
        <rect x="18" y="47" width="224" height="5" fill="#e5a920" />
        <rect x="18" y="124" width="224" height="5" fill="#e5a920" />

        {/* Central royal geometric diamond motifs */}
        {[58, 130, 202].map((cx) => (
          <g key={cx}>
            <polygon points={`${cx},58 ${cx + 28},88 ${cx},118 ${cx - 28},88`} fill="#1e1b1a" stroke="#e5a920" strokeWidth="3.5" />
            <polygon points={`${cx},68 ${cx + 18},88 ${cx},108 ${cx - 18},88`} fill="#f7f1e3" />
            <polygon points={`${cx},77 ${cx + 9},88 ${cx},99 ${cx - 9},88`} fill="#e5a920" />
          </g>
        ))}

        {/* Gold diamond border accents */}
        {[34, 62, 90, 118, 146, 174, 202, 226].map((dx) => (
          <g key={dx} fill="#e5a920">
            <polygon points={`${dx},23 ${dx + 6},29 ${dx},35 ${dx - 6},29`} />
            <polygon points={`${dx},141 ${dx + 6},147 ${dx},153 ${dx - 6},147`} />
          </g>
        ))}
      </g>

      {/* Gold tassels along bottom */}
      {[34, 66, 98, 130, 162, 194, 226].map((tx) => (
        <g key={tx}>
          <line x1={tx} y1="162" x2={tx} y2="171" stroke="#e5a920" strokeWidth="3" strokeLinecap="round" />
          <circle cx={tx} cy="172" r="2.6" fill="#fff0ad" />
        </g>
      ))}
    </svg>
  );
}

export function CreativeEngineerMedalSvg({ className = 'w-32 h-36' }: IconProps) {
  return (
    <svg viewBox="0 0 140 160" className={className} aria-label="وسام المهندس المبدع لتراث جبل السراة">
      <defs>
        <linearGradient id="engGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="45%" stopColor="#e5a920" />
          <stop offset="100%" stopColor="#8c5804" />
        </linearGradient>
      </defs>
      {/* Royal ribbons */}
      <path d="M44 92L26 154 54 140 66 156 74 96z" fill="#1e1b1a" stroke="#e5a920" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M96 92L114 154 86 140 74 156 66 96z" fill="#b83227" stroke="#e5a920" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Precision Gear Outer Rim */}
      <circle cx="70" cy="64" r="46" fill="url(#engGold)" stroke="#352014" strokeWidth="3.5" strokeDasharray="13 7" />
      <circle cx="70" cy="64" r="39" fill="url(#engGold)" stroke="#352014" strokeWidth="3.2" />
      <circle cx="70" cy="64" r="31" fill="#1e2436" stroke="#f7f1e3" strokeWidth="2.4" />
      {/* Glowing crown inside gear */}
      <path
        d="M48 76L52 54 62 65 70 46 78 65 88 54 92 76z"
        fill="#ffcf54"
        stroke="#fff8e0"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="48" y="78" width="44" height="6" rx="3" fill="#e5a920" />
    </svg>
  );
}
