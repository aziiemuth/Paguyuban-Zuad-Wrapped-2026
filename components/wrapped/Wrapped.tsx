"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { LuChevronLeft, LuChevronRight, LuList, LuTrash2, LuVolume2, LuVolumeOff, LuX } from "react-icons/lu";
import { SLIDES, Outro, data } from "./slides";
import { THEMES, fmt, type Theme, type ThemeName } from "./ui";
import { CornerFlourish, Lily, StainedGlass, TopCrest } from "./ornaments";

type Entry = { id: string; label: string; chapter: string; theme: ThemeName };

type TypingPrank = {
  who: string;
  punchline: string;
  kind: "cancel" | "deleted" | "laugh";
};

const slowestM = data.slow.ranking[0];
const ghostM = data.slow.ghostRanking[0];
const top1M = data.ranking[0];
const starterM = data.starters.ranking[0];
const topDeletedM = [...data.members].sort((a, b) => b.deleted - a.deleted)[0];
const topLinkM = data.dna.linksRanking[0];
const nightM = data.night.nightsRanking[0];
const jombloM = data.love.jomblo[0];
const gasM = data.slang.find((s) => s.word === "gas")!;

const TYPING_PRANKS: Record<string, TypingPrank> = {
  "work-hours": {
    who: topLinkM.name,
    punchline: "batal ngirim link Reels pas jam kerja...",
    kind: "cancel",
  },
  ranking: {
    who: top1M.name,
    punchline: `wkwkwk (hampir jadi pesan ke-${fmt(top1M.messages + 1)})`,
    kind: "laugh",
  },
  starters: {
    who: starterM.name,
    punchline: "eh btw guys... (gak jadi, sepi lagi)",
    kind: "cancel",
  },
  night: {
    who: nightM.name,
    punchline: "belum tidur juga jam segini...",
    kind: "cancel",
  },
  "ketik-vs-irit": {
    who: topDeletedM.name,
    punchline: `Pesan ini dihapus (untuk ke-${topDeletedM.deleted + 1} kalinya)`,
    kind: "deleted",
  },
  slow: {
    who: slowestM.name,
    punchline: `tidak jadi ngirim. tunggu ±${slowestM.label} lagi.`,
    kind: "cancel",
  },
  ghost: {
    who: ghostM.name,
    punchline: "offline lagi. balik ke goa...",
    kind: "cancel",
  },
  "record-gap": {
    who: data.slow.recordReply.who,
    punchline: `masih nyusun balesan @tag ${data.slow.recordReply.taggedBy}...`,
    kind: "cancel",
  },
  jomblo: {
    who: jombloM.name,
    punchline: "standby di grup malam Minggu nanti...",
    kind: "cancel",
  },
  wacana: {
    who: gasM.topUser,
    punchline: "gas!! (tapi abis itu gak ada kabar)",
    kind: "cancel",
  },
};

function TypingGimmick({ slideId, theme, hidden }: { slideId: string; theme: Theme; hidden: boolean }) {
  const prank = TYPING_PRANKS[slideId];
  const [phase, setPhase] = useState<"idle" | "typing" | "punchline">("idle");

  useEffect(() => {
    if (!prank) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t1 = window.setTimeout(() => setPhase("typing"), reduce ? 60 : 450);
    const t2 = window.setTimeout(() => setPhase("punchline"), reduce ? 900 : 2300);
    const t3 = window.setTimeout(() => setPhase("idle"), reduce ? 3400 : 4800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [prank]);

  if (!prank || hidden || phase === "idle") return null;

  return (
    <div
      aria-live="polite"
      className="typing-pill-in pointer-events-none absolute inset-x-4 bottom-2.5 z-50 flex justify-center sm:bottom-3.5"
    >
      <div
        className="inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1 text-[0.74rem] shadow-lg backdrop-blur-md"
        style={{
          background: theme.isLight ? "rgba(255, 253, 208, 0.94)" : "rgba(18, 15, 13, 0.88)",
          borderColor: theme.line,
          color: theme.fg,
        }}
      >
        {phase === "typing" ? (
          <>
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
            <span className="truncate font-medium">
              <b>{prank.who}</b> sedang mengetik
            </span>
            <span className="flex items-center gap-0.5 pt-0.5" aria-hidden>
              <span className="typing-dot h-1 w-1 rounded-full bg-emerald-400" />
              <span className="typing-dot h-1 w-1 rounded-full bg-emerald-400" style={{ animationDelay: "160ms" }} />
              <span className="typing-dot h-1 w-1 rounded-full bg-emerald-400" style={{ animationDelay: "320ms" }} />
            </span>
          </>
        ) : (
          <>
            {prank.kind === "deleted" ? (
              <LuTrash2 size={13} className="shrink-0" style={{ color: theme.accent }} />
            ) : (
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: theme.accent }} />
            )}
            <span className="truncate italic" style={{ color: theme.isLight ? theme.fg : theme.muted }}>
              <b style={{ color: theme.accent, fontStyle: "normal" }}>{prank.who}:</b> {prank.punchline}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

const ALL: Entry[] = [
  ...SLIDES.map((s) => ({ id: s.id, label: s.label, chapter: s.chapter, theme: s.theme })),
  { id: "outro", label: "Hall of Fame", chapter: "Awards", theme: "ivory" },
];
const TOTAL = ALL.length;

export default function Wrapped() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const down = useRef<{ x: number; y: number; t: number } | null>(null);

  const toggleAudio = useCallback(async () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.volume = 0.45;
      try {
        await el.play();
      } catch {
        setAudioOn(false);
      }
    } else {
      el.pause();
    }
  }, []);

  const chapters = useMemo(() => {
    const map = new Map<string, number>();
    ALL.forEach((s, idx) => {
      if (!map.has(s.chapter)) map.set(s.chapter, idx);
    });
    return Array.from(map.entries()).map(([name, startIdx]) => ({ name, startIdx }));
  }, []);

  const go = useCallback((delta: 1 | -1) => {
    setDir(delta);
    setIndex((i) => Math.min(TOTAL - 1, Math.max(0, i + delta)));
  }, []);

  const jumpTo = useCallback((target: number) => {
    setIndex((cur) => {
      setDir(target >= cur ? 1 : -1);
      return Math.min(TOTAL - 1, Math.max(0, target));
    });
    setMenuOpen(false);
  }, []);

  const restart = useCallback(() => {
    setDir(-1);
    setIndex(0);
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (menuOpen) {
        if (e.key === "Escape") setMenuOpen(false);
        return;
      }
      if ((e.key === " " || e.key === "Enter") && (e.target as HTMLElement | null)?.closest("button, a, [data-no-tap]")) {
        return;
      }
      if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, menuOpen]);

  const current = ALL[index];
  const theme = THEMES[current.theme];

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.isLight ? "#FFFDD0" : "#0b4f4f");
  }, [theme]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    down.current = { x: e.clientX, y: e.clientY, t: Date.now() };
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const start = down.current;
    down.current = null;
    if (!start || menuOpen) return;
    if ((e.target as HTMLElement).closest("button, a, [data-no-tap]")) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      go(dx < 0 ? 1 : -1);
      return;
    }
    if (Math.abs(dx) > 12 || Math.abs(dy) > 12) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    go(x < 0.28 ? -1 : 1);
  };

  const slide = SLIDES[index];

  return (
    <main
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#171311] md:px-6 md:py-5"
      style={{
        backgroundImage: `radial-gradient(circle at 50% 48%, ${theme.glow}, transparent 68%)`,
        transition: "background-image 400ms ease",
      }}
    >
      {/* Latar stained glass desktop */}
      <audio
        ref={audioRef}
        src="/background-music.mp3"
        loop
        preload="auto"
        onPlay={() => setAudioOn(true)}
        onPause={() => setAudioOn(false)}
      />
      <div className="pointer-events-none absolute inset-0 hidden text-gold opacity-[0.07] md:block">
        <StainedGlass id="desk-glass" />
      </div>

      {/* Header Chapter Bar khusus Desktop/Tablet */}
      <header className="relative z-100 mb-3.5 hidden w-full max-w-195 items-center justify-between gap-4 md:flex">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-bold tracking-wide text-cream">bismillah zuad</span>
          <span className="font-mono text-xs text-gold/80">· WRAPPED 2026</span>
        </div>

        <nav aria-label="Bab Wrapped" className="flex items-center gap-1 rounded-full border border-gold/25 bg-ink/75 p-1 backdrop-blur-sm">
          {chapters.map((c) => {
            const active = current.chapter === c.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => jumpTo(c.startIdx)}
                className="rounded-full px-2.5 py-1 text-xs transition-all"
                style={{
                  background: active ? "#CFB53B" : "transparent",
                  color: active ? "#171311" : "rgba(255,253,208,0.75)",
                  fontWeight: active ? 700 : 500,
                }}
              >
                {c.name}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-ink/70 px-3 py-1 font-mono text-xs text-cream transition hover:border-gold"
        >
          <LuList size={14} />
          <span>Daftar Isi</span>
        </button>
      </header>

      {/* Stage Area: Flanking Desktop Nav + Main Card */}
      <div className="relative flex w-full items-center justify-center md:gap-6">
        <button
          type="button"
          aria-label="Slide sebelumnya"
          onClick={() => go(-1)}
          className="z-100 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-ink/80 text-cream shadow-lg transition-transform hover:scale-105 hover:border-gold active:translate-y-px md:flex"
          style={{ visibility: index === 0 ? "hidden" : "visible" }}
        >
          <LuChevronLeft size={22} />
        </button>

        {/* Story Card */}
        <div
          className="no-select relative flex h-dvh w-full cursor-pointer flex-col overflow-hidden md:h-[min(82dvh,780px)] md:w-135 lg:w-150 md:rounded-[28px] md:border md:border-gold/30 md:shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
          style={{ background: theme.bg, color: theme.fg, transition: "color 300ms ease-out", touchAction: "pan-y" }}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          role="region"
          aria-roledescription="carousel"
          aria-label="WhatsApp Wrapped 2026"
        >
          {/* stained glass halus */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.065]" style={{ color: theme.ornament }}>
            <StainedGlass id="slide-glass" />
          </div>

          {/* Progress Bar & Top Metadata */}
          <div className="relative z-100 shrink-0 px-3.5 pt-[max(10px,env(safe-area-inset-top))] pb-2 sm:px-5 sm:pt-4">
            <div className="flex gap-0.75">
              {ALL.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Ke slide ${i + 1}: ${s.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    jumpTo(i);
                  }}
                  className="flex h-3 flex-1 items-center transition-opacity hover:opacity-100"
                >
                  <span className="block h-[3.5px] w-full overflow-hidden rounded-full" style={{ background: theme.cardStrong }}>
                    <span
                      className="progress-fill block h-full w-full rounded-full"
                      style={{ background: theme.accent, transform: `scaleX(${i <= index ? 1 : 0})` }}
                    />
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-1 flex items-center justify-between text-[0.7rem] tracking-[0.16em] uppercase" style={{ color: theme.muted }}>
              <span className="truncate font-bold">
                bismillah zuad <span className="opacity-70">· {current.chapter}</span>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void toggleAudio();
                  }}
                  aria-label={audioOn ? "Matikan lagu latar" : "Putar lagu latar"}
                  aria-pressed={audioOn}
                  title={audioOn ? "Matikan lagu" : "Putar lagu"}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border transition-transform hover:scale-105 active:translate-y-px"
                  style={{
                    borderColor: audioOn ? theme.accent : theme.line,
                    background: audioOn ? theme.cardStrong : theme.card,
                    color: audioOn ? theme.accent : theme.muted,
                  }}
                >
                  {audioOn ? <LuVolume2 size={13} /> : <LuVolumeOff size={13} />}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[0.68rem] tracking-normal transition hover:opacity-100"
                  style={{ borderColor: theme.line, background: theme.card, color: theme.fg }}
                  aria-label="Buka daftar isi slide"
                >
                  <LuList size={11} />
                  <span>
                    {String(index + 1).padStart(2, "0")}/{TOTAL}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Inner Art Nouveau Arch Stage */}
          <div className="relative flex min-h-0 flex-1 flex-col">
            {/* bingkai lengkung Art Nouveau */}
            <div
              className="pointer-events-none absolute inset-x-2.5 top-1 bottom-2.5 border-[1.5px] sm:inset-x-3.5 sm:top-1.5 sm:bottom-3.5"
              style={{ borderColor: theme.line, borderRadius: "46% 46% 16px 16px / 52px 52px 16px 16px" }}
            />
            <div
              className="pointer-events-none absolute inset-x-3.75 top-2.25 bottom-3.75 border border-dashed opacity-55 sm:inset-x-5 sm:top-2.75 sm:bottom-5"
              style={{ borderColor: theme.line, borderRadius: "46% 46% 12px 12px / 48px 48px 12px 12px" }}
            />

            {/* Ornamen sudut & mahkota atas */}
            <div className="pointer-events-none absolute inset-0" style={{ color: theme.ornament }}>
              <TopCrest className="absolute -top-2.5 left-1/2 w-28 -translate-x-1/2 opacity-85 sm:w-32" />
              <CornerFlourish className="absolute bottom-1 left-1 h-20 w-20 opacity-50 sm:h-24 sm:w-24" />
              <CornerFlourish className="absolute right-1 bottom-1 h-20 w-20 -scale-x-100 opacity-50 sm:h-24 sm:w-24" />
              <Lily className="sway absolute -right-3 bottom-8 h-36 w-14 opacity-20 sm:h-40 sm:w-16" />
              <Lily className="sway absolute -left-4 bottom-20 h-28 w-11 opacity-15 sm:h-32 sm:w-12" style={{ animationDelay: "-3s" }} />
            </div>

            {/* Konten Slide (aman scroll jika HP mungil, tidak pernah bertabrakan dengan header/crest) */}
            <div
              key={`slide-${current.id}`}
              className={`no-scrollbar relative z-10 min-h-0 flex-1 overflow-y-auto px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10 sm:pt-7 ${
                dir === 1 ? "slide-enter" : "slide-enter-back"
              }`}
            >
              {slide ? slide.render(theme) : <Outro t={theme} onRestart={restart} />}
            </div>
            <TypingGimmick key={`typing-${current.id}`} slideId={current.id} theme={theme} hidden={menuOpen} />
          </div>

          {/* Daftar Isi Drawer (Mobile & Desktop) */}
          {menuOpen && (
            <div
              data-no-tap
              className="absolute inset-0 z-300 flex flex-col p-5 backdrop-blur-md"
              style={{ background: "rgba(23,19,17,0.92)", color: "#FFFDD0" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-gold/30 pb-3">
                <div>
                  <div className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-gold">Daftar Isi</div>
                  <div className="text-lg font-bold">WhatsApp Wrapped 2026</div>
                </div>
                <button
                  type="button"
                  aria-label="Tutup daftar isi"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full border border-gold/40 p-2 text-cream hover:bg-gold/20"
                >
                  <LuX size={18} />
                </button>
              </div>

              <div className="no-scrollbar mt-4 flex-1 space-y-4 overflow-y-auto pr-1">
                {chapters.map((ch) => {
                  const items = ALL.map((item, idx) => ({ ...item, idx })).filter((item) => item.chapter === ch.name);
                  return (
                    <div key={ch.name}>
                      <div className="mb-1.5 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-gold/80">{ch.name}</div>
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {items.map((it) => {
                          const active = it.idx === index;
                          return (
                            <button
                              key={it.id}
                              type="button"
                              onClick={() => jumpTo(it.idx)}
                              className="flex items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition"
                              style={{
                                borderColor: active ? "#CFB53B" : "rgba(207,181,59,0.22)",
                                background: active ? "rgba(207,181,59,0.18)" : "rgba(255,253,208,0.04)",
                                color: active ? "#DFC354" : "#FFFDD0",
                              }}
                            >
                              <span className="truncate font-medium">{it.label}</span>
                              <span className="ml-2 font-mono text-xs opacity-65">{String(it.idx + 1).padStart(2, "0")}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label="Slide berikutnya"
          onClick={() => go(1)}
          className="z-100 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-ink/80 text-cream shadow-lg transition-transform hover:scale-105 hover:border-gold active:translate-y-px md:flex"
          style={{ visibility: index === TOTAL - 1 ? "hidden" : "visible" }}
        >
          <LuChevronRight size={22} />
        </button>
      </div>

      {/* Footer petunjuk Desktop */}
      <footer className="relative z-100 mt-3.5 hidden items-center gap-4 text-xs tracking-wider text-gold/70 md:flex">
        <span>Tap sisi kanan / kiri kartu</span>
        <span>·</span>
        <span>Panah ← / → atau Spasi</span>
        <span>·</span>
        <span>{current.label}</span>
      </footer>
    </main>
  );
}
