import type { CSSProperties } from "react";

/* Ornamen Art Nouveau: semua inline SVG, warna lewat currentColor. */

export function CornerFlourish({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 140 140" fill="none" className={className} style={style} aria-hidden>
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        {/* whiplash utama */}
        <path d="M6 134 C 6 70, 30 30, 70 18 C 98 10, 120 16, 134 6" />
        <path d="M6 134 C 14 96, 40 62, 78 52 C 100 46, 112 56, 106 68 C 101 77, 88 74, 90 64" />
        <path d="M18 120 C 26 104, 34 96, 46 92" opacity="0.6" />
        {/* daun */}
        <path d="M70 18 C 62 30, 66 40, 76 38 C 82 30, 80 22, 70 18 Z" fill="currentColor" fillOpacity="0.18" />
        <path d="M40 60 C 30 62, 26 72, 32 78 C 42 76, 46 68, 40 60 Z" fill="currentColor" fillOpacity="0.18" />
        <path d="M110 12 C 104 20, 108 28, 116 26 C 120 20, 118 14, 110 12 Z" fill="currentColor" fillOpacity="0.18" />
      </g>
      {/* kuncup */}
      <circle cx="90" cy="64" r="3" fill="currentColor" />
      <circle cx="134" cy="6" r="2.5" fill="currentColor" />
      <circle cx="6" cy="134" r="2.5" fill="currentColor" />
    </svg>
  );
}

export function TopCrest({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 34" fill="none" className={className} aria-hidden>
      <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M8 22 C 36 22, 54 10, 74 14 C 82 16, 84 22, 78 24 C 73 25, 72 19, 77 18" opacity="0.75" />
        <path d="M172 22 C 144 22, 126 10, 106 14 C 98 16, 96 22, 102 24 C 107 25, 108 19, 103 18" opacity="0.75" />
        <path d="M90 4 C 83 12, 83 22, 90 30 C 97 22, 97 12, 90 4 Z" fill="currentColor" fillOpacity="0.22" />
        <path d="M90 17 C 81 11, 72 12, 69 18 C 76 22, 83 22, 90 17 Z" fill="currentColor" fillOpacity="0.14" />
        <path d="M90 17 C 99 11, 108 12, 111 18 C 104 22, 97 22, 90 17 Z" fill="currentColor" fillOpacity="0.14" />
        <circle cx="90" cy="17" r="2.2" fill="currentColor" />
        <circle cx="4" cy="22" r="1.6" fill="currentColor" opacity="0.7" />
        <circle cx="176" cy="22" r="1.6" fill="currentColor" opacity="0.7" />
      </g>
    </svg>
  );
}

export function LilyDivider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 28" fill="none" className={className} aria-hidden>
      <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M4 14 C 40 14, 60 4, 90 10 C 104 13, 108 20, 100 22 C 94 23, 92 17, 97 15" />
        <path d="M236 14 C 200 14, 180 4, 150 10 C 136 13, 132 20, 140 22 C 146 23, 148 17, 143 15" />
        <path d="M120 3 C 112 10, 112 18, 120 25 C 128 18, 128 10, 120 3 Z" fill="currentColor" fillOpacity="0.25" />
        <path d="M120 14 C 112 8, 104 9, 102 14 C 108 18, 114 18, 120 14 Z" fill="currentColor" fillOpacity="0.15" />
        <path d="M120 14 C 128 8, 136 9, 138 14 C 132 18, 126 18, 120 14 Z" fill="currentColor" fillOpacity="0.15" />
      </g>
    </svg>
  );
}

export function Halo({ className = "" }: { className?: string }) {
  const rays = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden>
      <g stroke="currentColor" strokeWidth="0.65">
        <circle cx="100" cy="100" r="96" />
        <circle cx="100" cy="100" r="88" strokeDasharray="2 4" />
        <circle cx="100" cy="100" r="60" />
        {rays.map((a) => (
          <line
            key={a}
            x1="100"
            y1="40"
            x2="100"
            y2="12"
            transform={`rotate(${a} 100 100)`}
            opacity={a % 20 === 0 ? 0.9 : 0.4}
          />
        ))}
        {rays
          .filter((a) => a % 30 === 0)
          .map((a) => (
            <path
              key={`p${a}`}
              d="M100 4 C 94 12, 94 20, 100 26 C 106 20, 106 12, 100 4 Z"
              fill="currentColor"
              fillOpacity="0.22"
              transform={`rotate(${a} 100 100)`}
            />
          ))}
      </g>
    </svg>
  );
}

export function Lily({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 80 200" fill="none" className={className} style={style} aria-hidden>
      <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
        <path d="M40 200 C 38 160, 44 120, 40 70" />
        <path d="M40 150 C 20 140, 10 120, 14 100 C 26 112, 36 128, 40 150 Z" fill="currentColor" fillOpacity="0.15" />
        <path d="M41 125 C 60 116, 70 98, 66 80 C 54 92, 44 106, 41 125 Z" fill="currentColor" fillOpacity="0.15" />
        <path d="M40 70 C 28 60, 22 44, 28 26 C 34 40, 38 54, 40 70 Z" fill="currentColor" fillOpacity="0.25" />
        <path d="M40 70 C 52 60, 58 44, 52 26 C 46 40, 42 54, 40 70 Z" fill="currentColor" fillOpacity="0.25" />
        <path d="M40 70 C 36 50, 36 30, 40 10 C 44 30, 44 50, 40 70 Z" fill="currentColor" fillOpacity="0.35" />
      </g>
    </svg>
  );
}

export function StainedGlass({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg className={className} aria-hidden width="100%" height="100%">
      <defs>
        <pattern id={id} width="56" height="56" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="0.7">
            <circle cx="28" cy="28" r="20" />
            <circle cx="0" cy="0" r="20" />
            <circle cx="56" cy="0" r="20" />
            <circle cx="0" cy="56" r="20" />
            <circle cx="56" cy="56" r="20" />
            <path d="M28 8 C 22 18, 22 38, 28 48 C 34 38, 34 18, 28 8 Z" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function Stars({ className = "" }: { className?: string }) {
  const pts = [
    [12, 18, 1.4, 0],
    [78, 10, 1, 0.6],
    [88, 32, 1.6, 1.2],
    [24, 44, 0.9, 1.8],
    [64, 58, 1.2, 0.4],
    [8, 72, 1.3, 2.2],
    [92, 78, 0.9, 1.4],
    [44, 22, 0.8, 2.6],
    [52, 86, 1.1, 0.9],
  ];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={className} aria-hidden>
      {pts.map(([x, y, r, d], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r * 0.5}
          fill="currentColor"
          className="twinkle"
          style={{ animationDelay: `${d}s` }}
        />
      ))}
    </svg>
  );
}
