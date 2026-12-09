"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

export const nf = new Intl.NumberFormat("id-ID");
export const fmt = (n: number) => nf.format(n);

export type Theme = {
  bg: string;
  fg: string;
  accent: string;
  muted: string;
  ornament: string;
  card: string;
  cardStrong: string;
  line: string;
  glow: string;
  isLight: boolean;
};

export const THEMES = {
  teal: {
    bg: "radial-gradient(120% 75% at 15% 0%, #127c7c 0%, #0a4e4e 52%, #063131 100%)",
    fg: "#FFFFF0",
    accent: "#DFC354",
    muted: "rgba(255,255,240,0.76)",
    ornament: "#CFB53B",
    card: "rgba(255,255,240,0.08)",
    cardStrong: "rgba(255,255,240,0.14)",
    line: "rgba(207,181,59,0.45)",
    glow: "rgba(0,128,128,0.38)",
    isLight: false,
  },
  burgundy: {
    bg: "radial-gradient(120% 75% at 85% 0%, #991a36 0%, #680a1f 52%, #3f0616 100%)",
    fg: "#FFFDD0",
    accent: "#DFC354",
    muted: "rgba(255,253,208,0.78)",
    ornament: "#CFB53B",
    card: "rgba(255,253,208,0.08)",
    cardStrong: "rgba(255,253,208,0.14)",
    line: "rgba(207,181,59,0.45)",
    glow: "rgba(128,0,32,0.42)",
    isLight: false,
  },
  ivory: {
    bg: "radial-gradient(120% 80% at 50% 0%, #FFFFF0 0%, #FFFDD0 62%, #efe2ab 100%)",
    fg: "#231c18",
    accent: "#800020",
    muted: "rgba(35,28,24,0.74)",
    ornament: "#007373",
    card: "rgba(0,115,115,0.08)",
    cardStrong: "rgba(0,115,115,0.14)",
    line: "rgba(0,115,115,0.38)",
    glow: "rgba(207,181,59,0.22)",
    isLight: true,
  },
  peacock: {
    bg: "radial-gradient(120% 75% at 20% 0%, #0d6ca8 0%, #00497a 52%, #002945 100%)",
    fg: "#FFFDD0",
    accent: "#DFC354",
    muted: "rgba(255,253,208,0.78)",
    ornament: "#E0B0FF",
    card: "rgba(255,253,208,0.08)",
    cardStrong: "rgba(255,253,208,0.14)",
    line: "rgba(224,176,255,0.42)",
    glow: "rgba(0,95,158,0.42)",
    isLight: false,
  },
  olive: {
    bg: "radial-gradient(120% 75% at 80% 0%, #7d7d15 0%, #575708 52%, #343404 100%)",
    fg: "#FFFFF0",
    accent: "#ECCBFF",
    muted: "rgba(255,255,240,0.78)",
    ornament: "#FFFDD0",
    card: "rgba(255,255,240,0.09)",
    cardStrong: "rgba(255,255,240,0.15)",
    line: "rgba(255,253,208,0.4)",
    glow: "rgba(128,128,0,0.36)",
    isLight: false,
  },
  mauve: {
    bg: "radial-gradient(120% 80% at 30% 0%, #f5e6ff 0%, #e4bbfd 56%, #cb95ed 100%)",
    fg: "#2c1037",
    accent: "#800020",
    muted: "rgba(44,16,55,0.76)",
    ornament: "#006666",
    card: "rgba(128,0,32,0.07)",
    cardStrong: "rgba(128,0,32,0.13)",
    line: "rgba(128,0,32,0.32)",
    glow: "rgba(224,176,255,0.28)",
    isLight: true,
  },
  night: {
    bg: "radial-gradient(120% 75% at 70% 0%, #1d3258 0%, #111e37 52%, #080f1e 100%)",
    fg: "#FFFDD0",
    accent: "#DFC354",
    muted: "rgba(255,253,208,0.76)",
    ornament: "#E0B0FF",
    card: "rgba(255,253,208,0.08)",
    cardStrong: "rgba(255,253,208,0.14)",
    line: "rgba(207,181,59,0.4)",
    glow: "rgba(29,50,88,0.45)",
    isLight: false,
  },
} satisfies Record<string, Theme>;

export type ThemeName = keyof typeof THEMES;

export function useCountUp(target: number, duration = 1200, delay = 180) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    let start = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => {
      if (reduce) {
        setValue(target);
        return;
      }
      const step = (now: number) => {
        if (!start) start = now;
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setValue(Math.round(target * eased));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, reduce ? 0 : delay);
    return () => {
      window.clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [target, duration, delay]);
  return value;
}

export function CountUp({ value, className = "", style }: { value: number; className?: string; style?: CSSProperties }) {
  const v = useCountUp(value);
  return (
    <span className={className} style={style}>
      {fmt(v)}
    </span>
  );
}

export function Rise({ i = 0, children, className = "", style }: { i?: number; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`rise ${className}`} style={{ ...style, ["--i" as string]: i }}>
      {children}
    </div>
  );
}

export function Kicker({ icon, children, theme }: { icon?: ReactNode; children: ReactNode; theme: Theme }) {
  return (
    <div
      className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.2em]"
      style={{ color: theme.accent, borderColor: theme.line, background: theme.card }}
    >
      {icon && <span className="text-sm">{icon}</span>}
      <span>{children}</span>
    </div>
  );
}

export function Card({ theme, children, className = "", style }: { theme: Theme; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 ${className}`}
      style={{ background: theme.card, borderColor: theme.line, boxShadow: "0 2px 12px rgba(0,0,0,0.08)", ...style }}
    >
      {children}
    </div>
  );
}

export type RankItem = { name: string; value: number; label?: string; extra?: ReactNode };

export function RankList({
  items,
  theme,
  unit = "",
  highlightLast = false,
  startIndex = 2,
  compact = false,
}: {
  items: RankItem[];
  theme: Theme;
  unit?: string;
  highlightLast?: boolean;
  startIndex?: number;
  compact?: boolean;
}) {
  const max = Math.max(...items.map((x) => x.value), 1);
  return (
    <ol className={compact ? "space-y-1.5" : "space-y-2"}>
      {items.map((it, idx) => {
        const first = idx === 0;
        const last = highlightLast && idx === items.length - 1;
        const color = first ? theme.accent : last ? theme.ornament : theme.fg;
        return (
          <li key={it.name} className="rise" style={{ ["--i" as string]: startIndex + idx * 0.7 }}>
            <div className="flex items-baseline justify-between gap-2 text-[0.92rem] sm:text-[0.96rem]">
              <span className="flex min-w-0 items-baseline gap-2">
                <span
                  className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[0.65rem]"
                  style={{
                    background: first ? theme.accent : theme.cardStrong,
                    color: first ? (theme.isLight ? "#FFFFF0" : "#171311") : theme.muted,
                    fontWeight: first ? 700 : 500,
                  }}
                >
                  {idx + 1}
                </span>
                <span className={`truncate ${first || last ? "font-bold" : ""}`} style={{ color: first || last ? color : undefined }}>
                  {it.name}
                </span>
                {it.extra}
              </span>
              <span className="shrink-0 font-mono text-[0.8rem] tabular-nums" style={{ color: first ? theme.accent : theme.muted }}>
                {it.label ?? `${fmt(it.value)}${unit}`}
              </span>
            </div>
            <div className={`mt-1 ${compact ? "h-1" : "h-1.5"} w-full overflow-hidden rounded-full`} style={{ background: theme.card }}>
              <div
                className="bar-x h-full rounded-full"
                style={{
                  width: `${Math.max(3, (it.value / max) * 100)}%`,
                  background: color,
                  opacity: first || last ? 1 : 0.55,
                  ["--i" as string]: startIndex + idx * 0.7,
                }}
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Stat({
  label,
  value,
  theme,
  mono = true,
  big = false,
}: {
  label: string;
  value: ReactNode;
  theme: Theme;
  mono?: boolean;
  big?: boolean;
}) {
  return (
    <div>
      <div className={`${mono ? "font-mono" : "font-bold"} ${big ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"} leading-tight`} style={{ color: theme.accent }}>
        {value}
      </div>
      <div className="mt-0.5 text-[0.76rem] leading-snug sm:text-[0.8rem]" style={{ color: theme.muted }}>
        {label}
      </div>
    </div>
  );
}
