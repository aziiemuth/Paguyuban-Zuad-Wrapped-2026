"use client";

import { useState, type ReactNode } from "react";
import {
  LuActivity,
  LuAtSign,
  LuBriefcase,
  LuCalendarDays,
  LuCheckCheck,
  LuCircleHelp,
  LuClock,
  LuCrown,
  LuEye,
  LuFeather,
  LuFish,
  LuFlame,
  LuGhost,
  LuHand,
  LuHeartCrack,
  LuHourglass,
  LuImage,
  LuKeyboard,
  LuLink,
  LuMegaphone,
  LuMessageSquareText,
  LuMessagesSquare,
  LuMic,
  LuMoonStar,
  LuRepeat,
  LuRotateCcw,
  LuShare2,
  LuSmile,
  LuSnail,
  LuSparkles,
  LuSunrise,
  LuTrash2,
  LuTrophy,
  LuUsers,
  LuX,
  LuZap,
} from "react-icons/lu";
import { GiDiamondRing } from "react-icons/gi";
import type { IconType } from "react-icons";
import raw from "@/data/wrapped-2026.json";
import { Card, CountUp, Kicker, RankList, Rise, Stat, THEMES, fmt, type Theme, type ThemeName } from "./ui";
import { Halo, LilyDivider, Stars } from "./ornaments";

export type WrappedData = typeof raw;
export const data: WrappedData = raw;

export type SlideDef = {
  id: string;
  label: string;
  chapter: string;
  theme: ThemeName;
  render: (t: Theme) => ReactNode;
};

const AWARD_ICONS: Record<string, IconType> = {
  mic: LuMic,
  moon: LuMoonStar,
  ghost: LuGhost,
  fish: LuFish,
  rings: GiDiamondRing,
  image: LuImage,
  eye: LuEye,
};

const comma = (n: number) => String(n).replace(".", ",");

function Title({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={`text-[clamp(1.55rem,4.8vw,2.1rem)] font-bold leading-[1.1] tracking-tight ${className}`}>
      {children}
    </h2>
  );
}

function Note({ t, children }: { t: Theme; children: ReactNode }) {
  return (
    <p className="text-[0.76rem] italic leading-snug sm:text-[0.8rem]" style={{ color: t.muted }}>
      {children}
    </p>
  );
}

function Emoji({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`emoji ${className}`} role="img">
      {children}
    </span>
  );
}

const member = (name: string) => data.members.find((m) => m.name === name)!;

/* ------------------------------------------------------------------ */

const d = data;
const ranking = d.ranking;
const top1 = ranking[0];
const top2 = ranking[1];
const bottom = ranking[ranking.length - 1];
const peakHour = d.busiest.hour;
const maxHour = Math.max(...d.byHour);
const maxWd = Math.max(...d.byWeekday.map((x) => x.n));
const maxMonth = Math.max(...d.byMonth.map((x) => x.n));
const opener = d.openers.ranking[0];
const starter = d.starters.ranking[0];
const night = d.night.record;
const slowest = d.slow.ranking[0];
const fastest = d.slow.ranking[d.slow.ranking.length - 1];
const ghost = d.slow.ghostRanking[0];
const jomblo = d.love.jomblo[0];
const jombloM = member(jomblo.name);
const topSatShare = [...d.love.jomblo].sort((a, b) => b.satNightShare - a.satNightShare)[0];
const ngebet = d.love.ngebet[0];
const ngebetMostWords = [...d.love.ngebet].sort((a, b) => b.words - a.words)[0];
const maxSlang = d.slang[0].count;
const topDuo = d.connections.duos[0];
const topTagReceived = d.connections.mostMentioned[0];
const topTagSent = d.connections.mostMentioning[0];
const topBurst = d.dna.burstRanking[0];
const topQuestions = d.dna.questionsRanking[0];
const calmest = d.dna.capsRanking[d.dna.capsRanking.length - 1];
const topCurator = d.dna.linksRanking[0];
const topWriter = d.dna.wordsPerMsgRanking[0];
const shortestWriter = d.dna.wordsPerMsgRanking[d.dna.wordsPerMsgRanking.length - 1];
const helwaMonthWins = d.byMonth.filter((m) => m.top === "Helwa").length;
const raniaMonthWins = d.byMonth.filter((m) => m.top === "Rania").length;

/* Jam kerja vs jam santai (dari d.byHour 0..23) */
const pct = (n: number) => Math.round((n / d.totals.messages) * 1000) / 10;
const workHoursTotal = d.byHour.slice(9, 17).reduce((acc, n) => acc + n, 0);
const primeHoursTotal = d.byHour.slice(17, 24).reduce((acc, n) => acc + n, 0);
const morningHoursTotal = d.byHour.slice(4, 9).reduce((acc, n) => acc + n, 0);
const nightHoursTotal = d.byHour.slice(0, 4).reduce((acc, n) => acc + n, 0);
const workHoursShare = pct(workHoursTotal);
const weekdayTotal = d.totals.messages - d.streak.weekendMessages;
const workHourEntries = d.byHour.slice(9, 17).map((n, idx) => ({ hour: idx + 9, n }));
const peakWork = workHourEntries.reduce((best, cur) => (cur.n > best.n ? cur : best), workHourEntries[0]);
const morningPeakWork = workHourEntries
  .filter((h) => h.hour < 13)
  .reduce((best, cur) => (cur.n > best.n ? cur : best), workHourEntries[0]);
const workTimeZones = [
  { name: "Prime Time (17–24)", value: primeHoursTotal, label: `${fmt(primeHoursTotal)} · ${comma(pct(primeHoursTotal))}%` },
  { name: "Jam Kerja / Kuliah (09–17)", value: workHoursTotal, label: `${fmt(workHoursTotal)} · ${comma(workHoursShare)}%` },
  { name: "Pagi Pemula (04–09)", value: morningHoursTotal, label: `${fmt(morningHoursTotal)} · ${comma(pct(morningHoursTotal))}%` },
  { name: "Overthinking (00–04)", value: nightHoursTotal, label: `${fmt(nightHoursTotal)} · ${comma(pct(nightHoursTotal))}%` },
];

/* Ketik panjang vs 'wkwk', media, & hapus pesan */
const laughRanking = [...d.members].sort((a, b) => b.laughs - a.laughs);
const totalLaughs = laughRanking.reduce((acc, m) => acc + m.laughs, 0);
const topLaugh = laughRanking[0];
const leastLaugh = laughRanking[laughRanking.length - 1];
const deletedRanking = [...d.members].sort((a, b) => b.deleted - a.deleted);
const totalDeleted = deletedRanking.reduce((acc, m) => acc + m.deleted, 0);
const topDeleted = deletedRanking[0];
const zeroDeleted = deletedRanking[deletedRanking.length - 1];
const topMediaRatio = [...d.members]
  .map((m) => ({ name: m.name, pct: Math.round((m.media / m.messages) * 1000) / 10, media: m.media }))
  .sort((a, b) => b.pct - a.pct)[0];

/* Wacana vs realisasi */
const slangWord = (word: string) => d.slang.find((s) => s.word === word)!;
const gasItem = slangWord("gas");
const ndakItem = slangWord("ndak");
const sekItem = slangWord("sek");
const totalSatNightMsgs = d.love.jomblo.reduce((acc, j) => acc + j.satNight, 0);

function KetikVsIritSlide({ t }: { t: Theme }) {
  const [tab, setTab] = useState<"words" | "laughs" | "deleted">("words");
  const topLaughPct = Math.round((topLaugh.laughs / totalLaughs) * 100);

  return (
    <div className="flex min-h-full flex-col justify-center py-2">
      <Rise i={0}>
        <Kicker theme={t} icon={<LuKeyboard />}>
          Skripsi vs irit &amp; &lsquo;wkwk&rsquo;
        </Kicker>
      </Rise>
      <Rise i={1}>
        <Title className="mt-2.5">
          <span style={{ color: t.accent }}>{topWriter.name}</span> nulis esai,{" "}
          <span style={{ color: t.ornament }}>{shortestWriter.name}</span> irit jempol
        </Title>
      </Rise>
      <Rise i={2}>
        <p className="mt-1 text-[0.86rem] leading-snug sm:text-[0.88rem]" style={{ color: t.muted }}>
          Sekali nongol bikin paragraf, atau modal &ldquo;wkwk&rdquo;, stiker, lalu narik pesan.
        </p>
      </Rise>

      <Rise i={3} className="mt-3">
        <div
          data-no-tap
          className="inline-flex w-full gap-1 rounded-xl border p-1"
          style={{ borderColor: t.line, background: t.card }}
          onClick={(e) => e.stopPropagation()}
        >
          {(
            [
              { id: "words", label: "Kata/Pesan" },
              { id: "laughs", label: "Ketawa 'wkwk'" },
              { id: "deleted", label: "Tarik Pesan" },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTab(item.id);
                }}
                className="flex-1 rounded-lg px-2 py-1 text-xs font-semibold transition-all"
                style={{
                  background: active ? t.accent : "transparent",
                  color: active ? (t.isLight ? "#FFFFF0" : "#171311") : t.muted,
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </Rise>

      <div key={tab} className="mt-3">
        {tab === "words" && (
          <>
            <RankList
              theme={t}
              compact
              highlightLast
              startIndex={0}
              items={d.dna.wordsPerMsgRanking.map((r) => ({
                name: r.name,
                value: r.value,
                label: `${comma(r.value)} kata/pesan`,
              }))}
            />
            <div className="mt-3 grid grid-cols-[1.1fr_1fr] gap-2.5">
              <Rise i={4}>
                <Card theme={t} className="h-full px-3! py-2!">
                  <div className="text-[0.68rem] uppercase tracking-wider" style={{ color: t.muted }}>
                    Tim Skripsi
                  </div>
                  <div className="mt-0.5 font-mono text-base font-bold leading-tight" style={{ color: t.accent }}>
                    {topWriter.name} · {comma(topWriter.value)}
                  </div>
                  <div className="text-[0.72rem] leading-snug" style={{ color: t.muted }}>
                    Sekali chat paling niat panjangnya.
                  </div>
                </Card>
              </Rise>
              <Rise i={5}>
                <Card theme={t} className="h-full px-3! py-2!">
                  <div className="text-[0.68rem] uppercase tracking-wider" style={{ color: t.muted }}>
                    Tim Stiker &amp; Singkat
                  </div>
                  <div className="mt-0.5 font-mono text-base font-bold leading-tight" style={{ color: t.ornament }}>
                    {topMediaRatio.name} · {comma(topMediaRatio.pct)}%
                  </div>
                  <div className="text-[0.72rem] leading-snug" style={{ color: t.muted }}>
                    Media {fmt(topMediaRatio.media)}x; {shortestWriter.name} {comma(shortestWriter.value)} kata.
                  </div>
                </Card>
              </Rise>
            </div>
          </>
        )}

        {tab === "laughs" && (
          <>
            <RankList
              theme={t}
              compact
              highlightLast
              startIndex={0}
              items={laughRanking.map((m) => ({
                name: m.name,
                value: m.laughs,
                label: `${fmt(m.laughs)}x`,
              }))}
            />
            <Rise i={4} className="mt-3">
              <Card theme={t} className="px-3.5! py-2.5!">
                <div className="text-[0.7rem] uppercase tracking-wider" style={{ color: t.muted }}>
                  Distribusi tawa teks ({fmt(totalLaughs)}x &ldquo;wkwk&rdquo;)
                </div>
                <p className="mt-1 text-[0.82rem] leading-snug" style={{ color: t.fg }}>
                  <b style={{ color: t.accent }}>{topLaugh.name}</b> nyumbang <b>{topLaughPct}%</b> ketawa teks grup ({fmt(topLaugh.laughs)}x).
                  Sementara <b style={{ color: t.ornament }}>{leastLaugh.name}</b> cuma ketik &ldquo;wkwk&rdquo; <b>{leastLaugh.laughs}x</b> setahun.
                </p>
              </Card>
            </Rise>
          </>
        )}

        {tab === "deleted" && (
          <>
            <RankList
              theme={t}
              compact
              highlightLast
              startIndex={0}
              items={deletedRanking.map((m) => ({
                name: m.name,
                value: m.deleted,
                label: `${m.deleted}x dihapus`,
              }))}
            />
            <Rise i={4} className="mt-3">
              <Card theme={t} className="px-3.5! py-2.5!">
                <div className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-wider" style={{ color: t.muted }}>
                  <LuTrash2 /> Pasukan &ldquo;Pesan ini dihapus&rdquo;
                </div>
                <p className="mt-1 text-[0.82rem] leading-snug" style={{ color: t.fg }}>
                  Dari {totalDeleted} pesan ditarik, <b style={{ color: t.accent }}>{topDeleted.name}</b> paling sering bimbang ({topDeleted.deleted}x).{" "}
                  <b style={{ color: t.ornament }}>{zeroDeleted.name}</b> 0x hapus — ngetik tanpa ragu.
                </p>
              </Card>
            </Rise>
          </>
        )}
      </div>
    </div>
  );
}

const WACANA_VERDICTS = [
  `Hasil Audit: ${gasItem.count}x teriak "gas" kalah telak lawan ${ndakItem.count}x "ndak". Wacana dipindah ke kalender 2027.`,
  `Status Zuad: ${d.love.totalNikahWords}x bahas nikah/zuad, realitanya ${fmt(totalSatNightMsgs)} chat malming masih ngumpul di grup.`,
  `Laporan Kompor: ${gasItem.topUser} sudah ${gasItem.topUserCount}x manasin "gas", tapi grupnya sempat hening ${d.slow.groupSilence.label}.`,
];

function WacanaSlide({ t }: { t: Theme }) {
  const [step, setStep] = useState(-1);

  return (
    <div className="flex min-h-full flex-col justify-center py-3">
      <Rise i={0}>
        <Kicker theme={t} icon={<LuMegaphone />}>
          Wacana vs realisasi
        </Kicker>
      </Rise>
      <Rise i={1}>
        <Title className="mt-3">
          <span style={{ color: t.accent }}>{gasItem.count}x</span> teriak &ldquo;gas&rdquo;, tapi kata &ldquo;ndak&rdquo; tembus{" "}
          <span style={{ color: t.ornament }}>{ndakItem.count}x</span>
        </Title>
      </Rise>
      <Rise i={2}>
        <p className="mt-1.5 text-[0.9rem]" style={{ color: t.muted }}>
          Niat ngajaknya kenceng, tapi tiap mau jalan selalu kepentok &ldquo;sek&rdquo; ({sekItem.count}x) dan &ldquo;ndak&rdquo; ({ndakItem.count}x).
        </p>
      </Rise>

      <div className="mt-4 grid grid-cols-[1.15fr_1fr] gap-2.5">
        <Rise i={3}>
          <Card theme={t} className="h-full">
            <div className="text-[0.7rem] uppercase tracking-wider" style={{ color: t.muted }}>
              Mode Kompor (&ldquo;gas&rdquo;)
            </div>
            <div className="mt-1 font-mono text-2xl font-bold" style={{ color: t.accent }}>
              {gasItem.count}x
            </div>
            <div className="mt-0.5 text-[0.76rem] leading-snug" style={{ color: t.muted }}>
              <b style={{ color: t.fg }}>{gasItem.topUser}</b> kompor #1 ({gasItem.topUserCount}x).
            </div>
          </Card>
        </Rise>

        <Rise i={4}>
          <Card theme={t} className="h-full">
            <div className="text-[0.7rem] uppercase tracking-wider" style={{ color: t.muted }}>
              Mode Rem (&ldquo;ndak&rdquo;)
            </div>
            <div className="mt-1 font-mono text-2xl font-bold" style={{ color: t.ornament }}>
              {ndakItem.count}x
            </div>
            <div className="mt-0.5 text-[0.76rem] leading-snug" style={{ color: t.muted }}>
              <b style={{ color: t.fg }}>{ndakItem.topUser}</b> paling sering ngerem ({ndakItem.topUserCount}x).
            </div>
          </Card>
        </Rise>

        <Rise i={5} className="col-span-2">
          <Card theme={t}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[0.7rem] uppercase tracking-wider" style={{ color: t.muted }}>
                  Wacana &ldquo;bismillah zuad&rdquo; vs Realita
                </div>
                <div className="mt-0.5 text-[0.88rem] leading-snug" style={{ color: t.fg }}>
                  <b style={{ color: t.accent }}>{d.love.totalNikahWords}x</b> bahas nikah/zuad — tapi masih ada{" "}
                  <b>{fmt(totalSatNightMsgs)} pesan malam Minggu</b> di grup.
                </div>
              </div>
              <LuCheckCheck className="shrink-0 text-xl" style={{ color: t.accent }} />
            </div>
          </Card>
        </Rise>
      </div>

      <Rise i={6} className="mt-4">
        <div data-no-tap onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStep((s) => (s + 1) % WACANA_VERDICTS.length);
            }}
            className="w-full rounded-xl border-[1.5px] px-4 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.01] active:translate-y-px"
            style={{
              background: step >= 0 ? t.cardStrong : t.accent,
              borderColor: step >= 0 ? t.line : t.accent,
              color: step >= 0 ? t.fg : t.isLight ? "#FFFFF0" : "#171311",
            }}
          >
            {step >= 0 ? "Cek Vonis Berikutnya" : "Cek Status Realisasi Wacana 2026"}
          </button>

          {step >= 0 && (
            <div
              className="mt-2.5 rounded-xl border px-3.5 py-2.5 text-[0.84rem] leading-snug"
              style={{ borderColor: t.line, background: t.cardStrong, color: t.fg }}
            >
              {WACANA_VERDICTS[step]}
            </div>
          )}
        </div>
      </Rise>
    </div>
  );
}

export const SLIDES: SlideDef[] = [
  /* 0 — Intro */
  {
    id: "intro",
    label: "Sampul 2026",
    chapter: "Pembuka",
    theme: "teal",
    render: (t) => (
      <div className="flex min-h-full flex-col items-center justify-center py-4 text-center">
        <div className="relative flex items-center justify-center py-4">
          <Halo className="spin-slow pointer-events-none absolute h-65 w-65 opacity-45 sm:h-77.5 sm:w-77.5" />
          <div className="relative">
            <Rise i={0}>
              <Kicker theme={t} icon={<LuMessagesSquare />}>
                WhatsApp Wrapped
              </Kicker>
            </Rise>
            <Rise i={1}>
              <div
                className="mt-3 font-mono text-[clamp(4.4rem,16vw,6rem)] font-bold leading-none tracking-tighter"
                style={{ color: t.accent }}
              >
                2026
              </div>
            </Rise>
            <Rise i={2}>
              <div className="mt-2 text-2xl font-bold italic sm:text-[1.75rem]">bismillah zuad</div>
            </Rise>
            <Rise i={3}>
              <div className="mt-1 font-mono text-[0.72rem] tracking-widest uppercase" style={{ color: t.muted }}>
                Paguyuban · {d.members.length} Anggota
              </div>
            </Rise>
          </div>
        </div>
        <Rise i={4} className="mt-10 max-w-76 sm:mt-14">
          <LilyDivider className="mx-auto mb-4 w-44" />
          <p className="text-[0.98rem] leading-relaxed sm:text-[1.05rem]" style={{ color: t.muted }}>
            Setahun penuh tawa, begadang, ngilang, dan wacana zuad dirangkum jadi angka. Isi chat aman, gak ada yang dibocorin.
          </p>
        </Rise>
        <Rise i={5} className="mt-8 sm:mt-10">
          <div className="pulse-hint inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold" style={{ color: t.accent, borderColor: t.line, background: t.card }}>
            <LuHand /> Tap layar untuk mulai
          </div>
        </Rise>
      </div>
    ),
  },

  /* 1 — Total */
  {
    id: "total",
    label: "Total Pesan",
    chapter: "Pembuka",
    theme: "burgundy",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuMessageSquareText />}>
            Total pesan 2026
          </Kicker>
        </Rise>
        <Rise i={1}>
          <CountUp
            value={d.totals.messages}
            className="mt-3 block font-mono text-[clamp(3.2rem,12vw,4.6rem)] font-bold leading-none tracking-tighter"
            style={{ color: t.accent }}
          />
        </Rise>
        <Rise i={2}>
          <p className="mt-2.5 text-[1.02rem] leading-snug sm:text-lg">
            pesan terkirim dari <b>{d.period.from.split(", ")[1]}</b> sampai <b>{d.period.to.split(", ")[1]}</b>.
          </p>
        </Rise>
        <Rise i={3}>
          <LilyDivider className="my-5 w-40 opacity-80 sm:my-6" />
        </Rise>
        <div className="grid grid-cols-[1.3fr_1fr] gap-3">
          <Rise i={4}>
            <Card theme={t} className="h-full">
              <Stat theme={t} big label="hari grup ini aktif berisik" value={<CountUp value={d.totals.activeDays} />} />
            </Card>
          </Rise>
          <Rise i={5}>
            <Card theme={t} className="h-full">
              <Stat theme={t} label="rata-rata pesan / hari" value={<CountUp value={d.totals.avgPerDay} />} />
            </Card>
          </Rise>
          <Rise i={6}>
            <Card theme={t} className="h-full">
              <Stat theme={t} label="kata diketik bareng" value={<CountUp value={d.totals.words} />} />
            </Card>
          </Rise>
          <Rise i={7}>
            <Card theme={t} className="h-full">
              <Stat theme={t} label="foto, video & stiker" value={<CountUp value={d.totals.media} />} />
            </Card>
          </Rise>
          <Rise i={8} className="col-span-2">
            <Card theme={t}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-2xl font-bold" style={{ color: t.accent }}>
                    <CountUp value={d.totals.emojis} />
                  </div>
                  <div className="text-[0.8rem]" style={{ color: t.muted }}>
                    emoji ditebar sepanjang tahun (mayoritas nangis, nanti kita bahas)
                  </div>
                </div>
                <LuSparkles className="shrink-0 text-2xl" style={{ color: t.ornament }} />
              </div>
            </Card>
          </Rise>
        </div>
      </div>
    ),
  },

  /* 2 — Ritme Setahun & Streak */
  {
    id: "streak",
    label: "Streak & Ritme Bulan",
    chapter: "Ritme",
    theme: "teal",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuActivity />}>
            Ritme setahun &amp; streak
          </Kicker>
        </Rise>
        <Rise i={1}>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="font-mono text-[clamp(2.8rem,11vw,4rem)] font-bold leading-none" style={{ color: t.accent }}>
              {d.streak.days}
            </span>
            <span className="text-lg font-bold leading-tight">hari beruntun tanpa absen</span>
          </div>
          <p className="mt-1.5 text-[0.9rem]" style={{ color: t.muted }}>
            Dari <b>{d.streak.from.split(", ")[1]}</b> sampai <b>{d.streak.to.split(", ")[1]}</b>, tiap hari pasti ada yang bunyi.
          </p>
        </Rise>

        <Rise i={2} className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-[0.75rem]" style={{ color: t.muted }}>
            <span>Grafik pesan tiap bulan (2026)</span>
            <span className="font-mono" style={{ color: t.accent }}>
              Puncak: Apr ({fmt(d.busiest.monthCount)})
            </span>
          </div>
          <div className="flex h-24 items-end gap-1.5 sm:h-28">
            {d.byMonth.map((m, i) => {
              const peak = m.n === maxMonth;
              return (
                <div key={m.m} className="flex h-full flex-1 flex-col items-center gap-1">
                  <div className="flex h-full w-full items-end">
                    <div
                      className="bar-y w-full rounded-t"
                      style={{
                        height: `${Math.max(6, (m.n / maxMonth) * 100)}%`,
                        background: peak ? t.accent : t.ornament,
                        opacity: peak ? 1 : 0.48,
                        ["--i" as string]: i * 1.6,
                      }}
                    />
                  </div>
                  <span
                    className="font-mono text-[0.62rem]"
                    style={{ color: peak ? t.accent : t.muted, fontWeight: peak ? 700 : 400 }}
                  >
                    {m.m}
                  </span>
                </div>
              );
            })}
          </div>
        </Rise>

        <div className="mt-5 grid grid-cols-[1.25fr_1fr] gap-3">
          <Rise i={3}>
            <Card theme={t} className="h-full">
              <div className="text-[0.74rem] uppercase tracking-wider" style={{ color: t.muted }}>
                Penguasa bulanan
              </div>
              <div className="mt-1 text-base font-bold leading-snug" style={{ color: t.accent }}>
                Helwa {helwaMonthWins} bln · Rania {raniaMonthWins} bln
              </div>
              <div className="mt-0.5 text-[0.75rem]" style={{ color: t.muted }}>
                Imbang 6–6 sepanjang 12 bulan!
              </div>
            </Card>
          </Rise>
          <Rise i={4}>
            <Card theme={t} className="h-full">
              <div className="text-[0.74rem] uppercase tracking-wider" style={{ color: t.muted }}>
                Akhir pekan
              </div>
              <div className="mt-1 font-mono text-xl font-bold" style={{ color: t.accent }}>
                {comma(d.streak.weekendShare)}%
              </div>
              <div className="mt-0.5 text-[0.75rem]" style={{ color: t.muted }}>
                {fmt(d.streak.weekendMessages)} chat Sab–Min
              </div>
            </Card>
          </Rise>
        </div>

        <Rise i={5} className="mt-3">
          <Note t={t}>
            Bulan April (suasana Lebaran) meledak {fmt(d.busiest.monthCount)} pesan. Bulan penuh tersepi: November ({fmt(d.byMonth[10].n)} pesan; Des dihitung s.d. 8 Des).
          </Note>
        </Rise>
      </div>
    ),
  },

  /* 3 — Waktu paling rame */
  {
    id: "busiest",
    label: "Jam & Hari Rame",
    chapter: "Ritme",
    theme: "ivory",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuClock />}>
            Jam &amp; hari paling rame
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-3">
            Grup paling hidup tiap <span style={{ color: t.accent }}>{d.busiest.weekday}</span>, jam{" "}
            <span className="font-mono" style={{ color: t.accent }}>
              {String(peakHour).padStart(2, "0")}.00
            </span>
          </Title>
        </Rise>

        <Rise i={2} className="mt-5">
          <div className="mb-1 flex justify-between text-[0.74rem]" style={{ color: t.muted }}>
            <span>Sebaran 24 jam</span>
            <span className="font-mono" style={{ color: t.accent }}>
              {fmt(d.busiest.hourCount)} chat di jam {String(peakHour).padStart(2, "0")}.xx
            </span>
          </div>
          <div className="flex h-24 items-end gap-0.75 sm:h-28">
            {d.byHour.map((n, h) => (
              <div key={h} className="flex h-full flex-1 items-end">
                <div
                  className="bar-y w-full rounded-t-sm"
                  style={{
                    height: `${Math.max(4, (n / maxHour) * 100)}%`,
                    background: h === peakHour ? t.accent : t.ornament,
                    opacity: h === peakHour ? 1 : 0.45,
                    ["--i" as string]: h,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between font-mono text-[0.65rem]" style={{ color: t.muted }}>
            <span>00</span>
            <span>06</span>
            <span>12</span>
            <span>18</span>
            <span>23</span>
          </div>
        </Rise>

        <Rise i={3} className="mt-4">
          <div className="flex items-end gap-1.5">
            {d.byWeekday.map((w, i) => (
              <div key={w.day} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-11 w-full items-end">
                  <div
                    className="bar-y w-full rounded-t"
                    style={{
                      height: `${(w.n / maxWd) * 100}%`,
                      background: w.n === maxWd ? t.accent : t.ornament,
                      opacity: w.n === maxWd ? 1 : 0.4,
                      ["--i" as string]: i * 3,
                    }}
                  />
                </div>
                <span className="text-[0.7rem]" style={{ color: w.n === maxWd ? t.accent : t.muted, fontWeight: w.n === maxWd ? 700 : 400 }}>
                  {w.day}
                </span>
              </div>
            ))}
          </div>
        </Rise>

        <div className="mt-5 grid grid-cols-[1.4fr_1fr] gap-3">
          <Rise i={4}>
            <Card theme={t} className="h-full">
              <Stat theme={t} label={`rekor hari terheboh (${d.busiest.date})`} value={fmt(d.busiest.dateCount)} />
            </Card>
          </Rise>
          <Rise i={5}>
            <Card theme={t} className="h-full">
              <Stat theme={t} label="jam paling sunyi" value={`${String(d.busiest.quietestHour).padStart(2, "0")}.00`} />
            </Card>
          </Rise>
        </div>
      </div>
    ),
  },

  /* Jam kerja vs jam santai */
  {
    id: "work-hours",
    label: "Jam Kerja vs Santai",
    chapter: "Ritme",
    theme: "olive",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-2">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuBriefcase />}>
            Jam kerja vs jam santai
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-2.5">
            <span style={{ color: t.accent }}>{comma(workHoursShare)}%</span> chat masuk di jam kerja &amp; kuliah
          </Title>
        </Rise>
        <Rise i={2}>
          <p className="mt-1.5 text-[0.88rem] leading-snug" style={{ color: t.muted }}>
            <b style={{ color: t.fg }}>{fmt(workHoursTotal)} pesan</b> terkirim jam 09.00–17.00, plus{" "}
            <b style={{ color: t.fg }}>{comma(d.streak.weekdayShare)}%</b> isi grup di Senin–Jumat. Produktif atau pura-pura sibuk?
          </p>
        </Rise>

        <div className="mt-3.5">
          <RankList theme={t} compact highlightLast startIndex={3} items={workTimeZones} />
        </div>

        <div className="mt-3.5 grid grid-cols-[1.25fr_1fr] gap-2.5">
          <Rise i={7}>
            <Card theme={t} className="h-full px-3.5! py-2.5!">
              <div className="text-[0.68rem] uppercase tracking-wider" style={{ color: t.muted }}>
                Jam rawan mager
              </div>
              <div className="mt-0.5 font-mono text-base font-bold leading-tight sm:text-lg" style={{ color: t.accent }}>
                {String(peakWork.hour).padStart(2, "0")}.00 &amp; {String(morningPeakWork.hour).padStart(2, "0")}.00
              </div>
              <div className="mt-0.5 text-[0.72rem] leading-snug" style={{ color: t.muted }}>
                {fmt(peakWork.n)} chat nunggu pulang · {fmt(morningPeakWork.n)} sebelum makan siang.
              </div>
            </Card>
          </Rise>
          <Rise i={8}>
            <Card theme={t} className="h-full px-3.5! py-2.5!">
              <Stat theme={t} label={`pesan Senin–Jumat (${comma(d.streak.weekdayShare)}%)`} value={fmt(weekdayTotal)} />
            </Card>
          </Rise>
        </div>

        <Rise i={9} className="mt-2.5">
          <Note t={t}>Bukti sah grup ini sering bikin orang terlihat serius menatap layar padahal lagi nyimak gosip.</Note>
        </Rise>
      </div>
    ),
  },

  /* Ranking */
  {
    id: "ranking",
    label: "Klasemen Bawel",
    chapter: "Ritme",
    theme: "peacock",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuCrown />}>
            Klasemen bawel
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-3">
            <span style={{ color: t.accent }}>{top1.name}</span> juara, <span style={{ color: t.ornament }}>{bottom.name}</span> paling irit
          </Title>
        </Rise>
        <Rise i={2}>
          <p className="mt-2 text-[0.94rem]" style={{ color: t.muted }}>
            {top1.name} &amp; {top2.name} menyumbang separuh isi grup ({comma(Math.round((top1.share + top2.share) * 10) / 10)}%), cuma selisih{" "}
            <b style={{ color: t.fg }}>{fmt(top1.messages - top2.messages)} pesan</b>!
          </p>
        </Rise>
        <div className="mt-5">
          <RankList
            theme={t}
            highlightLast
            startIndex={3}
            items={ranking.map((r) => ({ name: r.name, value: r.messages, label: `${fmt(r.messages)} · ${comma(r.share)}%` }))}
          />
        </div>
        <Rise i={10} className="mt-4 flex justify-between text-xs" style={{ color: t.muted }}>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: t.accent }} /> paling banyak
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: t.ornament }} /> paling dikit
          </span>
        </Rise>
      </div>
    ),
  },

  /* 5 — Pembuka hari */
  {
    id: "openers",
    label: "Pembuka Hari",
    chapter: "Interaksi",
    theme: "mauve",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuSunrise />}>
            Yang nyapa duluan
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-3">
            <span style={{ color: t.accent }}>{opener.name}</span> jadi orang pertama di{" "}
            <span className="font-mono">{opener.value}</span> hari
          </Title>
        </Rise>
        <Rise i={2}>
          <p className="mt-2 text-[0.94rem]" style={{ color: t.muted }}>
            Dari {d.openers.totalDays} hari aktif. Alarm pagi grup ini bukan jam weker, tapi notifikasi dari {opener.name}.
          </p>
        </Rise>
        <div className="mt-5">
          <RankList theme={t} startIndex={3} items={d.openers.ranking.map((r) => ({ name: r.name, value: r.value, label: `${r.value} hari` }))} />
        </div>
        <Rise i={10} className="mt-4">
          <Note t={t}>Hari baru dihitung mulai jam 04.00, biar chat begadang gak dihitung &ldquo;nyapa pagi&rdquo;.</Note>
        </Rise>
      </div>
    ),
  },

  /* 6 — Pemancing obrolan */
  {
    id: "starters",
    label: "Pemancing Obrolan",
    chapter: "Interaksi",
    theme: "olive",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuFish />}>
            Pemancing obrolan
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-3">
            Grup sepi? <span style={{ color: t.accent }}>{starter.name}</span> yang mancing lagi,{" "}
            <span className="font-mono">{starter.value}</span> kali
          </Title>
        </Rise>
        <Rise i={2}>
          <p className="mt-2 text-[0.94rem]" style={{ color: t.muted }}>
            Total grup ini {fmt(d.starters.total)} kali &ldquo;mati suri&rdquo; lalu hidup lagi. {Math.round((starter.value / d.starters.total) * 100)}% di antaranya
            dibangunin {starter.name}.
          </p>
        </Rise>
        <div className="mt-5">
          <RankList theme={t} startIndex={3} items={d.starters.ranking.map((r) => ({ name: r.name, value: r.value, label: `${r.value}x` }))} />
        </div>
        <Rise i={10} className="mt-4">
          <Note t={t}>Dihitung tiap ada yang ngechat setelah grup hening minimal {d.starters.gapHours} jam.</Note>
        </Rise>
      </div>
    ),
  },

  /* 7 — Duet & Radar @Tag */
  {
    id: "connections",
    label: "Duet & Radar @Tag",
    chapter: "Interaksi",
    theme: "peacock",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuRepeat />}>
            Duet &amp; radar @tag
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-3">
            Tektokan tercepat: <span style={{ color: t.accent }}>{topDuo.pair}</span>
          </Title>
        </Rise>
        <Rise i={2}>
          <p className="mt-1.5 text-[0.92rem]" style={{ color: t.muted }}>
            Mereka berdua saling sahut dalam ≤5 menit sebanyak <b style={{ color: t.fg }}>{fmt(topDuo.n)} kali</b> setahun!
          </p>
        </Rise>

        <div className="mt-4 space-y-2">
          {d.connections.duos.slice(0, 4).map((duo, i) => (
            <Rise key={duo.pair} i={3 + i * 0.6}>
              <div className="flex items-center justify-between rounded-xl border px-3.5 py-2" style={{ background: t.card, borderColor: t.line }}>
                <span className="flex items-center gap-2 text-[0.92rem]">
                  <span className="font-mono text-xs" style={{ color: t.muted }}>
                    #{i + 1}
                  </span>
                  <span className={i === 0 ? "font-bold" : ""} style={{ color: i === 0 ? t.accent : t.fg }}>
                    {duo.pair}
                  </span>
                </span>
                <span className="font-mono text-sm font-bold" style={{ color: i === 0 ? t.accent : t.ornament }}>
                  {fmt(duo.n)}x
                </span>
              </div>
            </Rise>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-[1.15fr_1fr] gap-3">
          <Rise i={7}>
            <Card theme={t} className="h-full">
              <div className="flex items-center gap-1.5 text-[0.72rem] uppercase tracking-wider" style={{ color: t.muted }}>
                <LuAtSign /> Paling dicariin
              </div>
              <div className="mt-1 text-lg font-bold" style={{ color: t.accent }}>
                {topTagReceived.name}
              </div>
              <div className="font-mono text-xs" style={{ color: t.muted }}>
                di-tag {topTagReceived.value}x setahun
              </div>
            </Card>
          </Rise>
          <Rise i={8}>
            <Card theme={t} className="h-full">
              <div className="flex items-center gap-1.5 text-[0.72rem] uppercase tracking-wider" style={{ color: t.muted }}>
                <LuAtSign /> Tukang manggil
              </div>
              <div className="mt-1 text-lg font-bold" style={{ color: t.accent }}>
                {topTagSent.name}
              </div>
              <div className="font-mono text-xs" style={{ color: t.muted }}>
                nge-tag {topTagSent.value}x (Helwa &amp; Riski 113x)
              </div>
            </Card>
          </Rise>
        </div>
      </div>
    ),
  },

  /* 8 — Paling malam */
  {
    id: "night",
    label: "Rekor Paling Malem",
    chapter: "Interaksi",
    theme: "night",
    render: (t) => (
      <div className="relative flex min-h-full flex-col justify-center py-3">
        <Stars className="pointer-events-none absolute inset-0 h-full w-full" />
        <Rise i={0}>
          <Kicker theme={t} icon={<LuMoonStar />}>
            Rekor chat paling malem
          </Kicker>
        </Rise>
        <Rise i={1} className="relative mt-3 flex items-center">
          <div className="font-mono text-[clamp(3.6rem,14vw,4.8rem)] font-bold leading-none tracking-tighter" style={{ color: t.accent }}>
            {night.time}
          </div>
        </Rise>
        <Rise i={2}>
          <p className="mt-2.5 text-[1.02rem] leading-snug sm:text-lg">
            Dini hari <b>{night.date}</b>, pesan penutup sebelum grup tidur dikirim <b style={{ color: t.accent }}>{night.by}</b>.
          </p>
        </Rise>
        <Rise i={3}>
          <p className="mt-1.5 text-[0.88rem]" style={{ color: t.muted }}>
            Obrolannya mulai jam {night.startedAt} dan nyambung terus {night.chainMessages} pesan tanpa jeda sejam.
          </p>
        </Rise>
        <Rise i={4}>
          <LilyDivider className="my-4 w-36 opacity-70" />
        </Rise>
        <Rise i={5}>
          <div className="mb-2 text-[0.82rem] font-bold" style={{ color: t.fg }}>
            Klasemen malam begadang (dari {d.night.lateNights} malam melek lewat 00.00)
          </div>
        </Rise>
        <RankList theme={t} compact startIndex={6} items={d.night.nightsRanking.map((r) => ({ name: r.name, value: r.value, label: `${r.value} malam` }))} />
      </div>
    ),
  },

  /* 9 — Gaya Ngetik & DNA Sirkel */
  {
    id: "dna",
    label: "DNA Chat Sirkel",
    chapter: "Budaya",
    theme: "burgundy",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuZap />}>
            DNA &amp; gaya ngetik
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-3">Beda orang, beda kelakuan jempolnya</Title>
        </Rise>

        <div className="mt-5 grid grid-cols-[1.25fr_1fr] gap-2.5">
          <Rise i={2}>
            <Card theme={t} className="h-full">
              <div className="flex items-center gap-1.5 text-[0.72rem] uppercase tracking-wider" style={{ color: t.muted }}>
                <LuFlame /> Raja berondong
              </div>
              <div className="mt-1 font-mono text-2xl font-bold" style={{ color: t.accent }}>
                {topBurst.value} chat
              </div>
              <div className="mt-0.5 text-[0.78rem] leading-snug" style={{ color: t.muted }}>
                <b style={{ color: t.fg }}>{topBurst.name}</b> kirim {topBurst.value} pesan beruntun sendirian!
              </div>
            </Card>
          </Rise>

          <Rise i={3}>
            <Card theme={t} className="h-full">
              <div className="flex items-center gap-1.5 text-[0.72rem] uppercase tracking-wider" style={{ color: t.muted }}>
                <LuLink /> Kurator link
              </div>
              <div className="mt-1 font-mono text-2xl font-bold" style={{ color: t.accent }}>
                {topCurator.value} link
              </div>
              <div className="mt-0.5 text-[0.78rem] leading-snug" style={{ color: t.muted }}>
                <b style={{ color: t.fg }}>{topCurator.name}</b> kirim {Math.round((topCurator.value / d.dna.linksTotal) * 100)}% dari {d.dna.linksTotal} link grup.
              </div>
            </Card>
          </Rise>

          <Rise i={4}>
            <Card theme={t} className="h-full">
              <div className="flex items-center gap-1.5 text-[0.72rem] uppercase tracking-wider" style={{ color: t.muted }}>
                <LuCircleHelp /> Paling kepo
              </div>
              <div className="mt-1 text-lg font-bold" style={{ color: t.accent }}>
                {topQuestions.name}
              </div>
              <div className="mt-0.5 text-[0.78rem] leading-snug" style={{ color: t.muted }}>
                {topQuestions.value} pertanyaan &amp; {member(topQuestions.name).caps}x CAPSLOCK.
              </div>
            </Card>
          </Rise>

          <Rise i={5}>
            <Card theme={t} className="h-full">
              <div className="flex items-center gap-1.5 text-[0.72rem] uppercase tracking-wider" style={{ color: t.muted }}>
                <LuFeather /> Penulis terpanjang
              </div>
              <div className="mt-1 text-lg font-bold" style={{ color: t.accent }}>
                {topWriter.name}
              </div>
              <div className="mt-0.5 text-[0.78rem] leading-snug" style={{ color: t.muted }}>
                Rata-rata {comma(topWriter.value)} kata/pesan (terpanjang se-sirkel).
              </div>
            </Card>
          </Rise>
        </div>

        <Rise i={6} className="mt-3">
          <Card theme={t}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[0.72rem] uppercase tracking-wider" style={{ color: t.muted }}>
                  Paling kalem &amp; anti ngegas
                </div>
                <div className="text-[0.9rem]" style={{ color: t.fg }}>
                  <b style={{ color: t.accent }}>{calmest.name}</b> cuma kirim <b>{calmest.value}x</b> capslock &amp; <b>{member(calmest.name).questions}</b> tanda tanya setahun.
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs" style={{ color: t.ornament }}>
                IG {d.dna.linkPlatforms[0].n} · TT {d.dna.linkPlatforms[1].n}
              </span>
            </div>
          </Card>
        </Rise>
      </div>
    ),
  },

  /* Ketik panjang vs wkwk / irit */
  {
    id: "ketik-vs-irit",
    label: "Skripsi vs 'Wkwk' & Irit",
    chapter: "Budaya",
    theme: "peacock",
    render: (t) => <KetikVsIritSlide t={t} />,
  },

  /* Kata khas */
  {
    id: "slang",
    label: "Kamus Sirkel",
    chapter: "Budaya",
    theme: "ivory",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuFeather />}>
            Kamus sirkel
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-3">Kata-kata khas yang paling sering keluar</Title>
        </Rise>
        <div className="mt-5 flex flex-wrap items-baseline gap-x-3.5 gap-y-2">
          {d.slang.slice(0, 12).map((w, i) => {
            const scale = 0.92 + (w.count / maxSlang) * 1.75;
            return (
              <Rise key={w.word} i={2 + i * 0.5} className="inline-block">
                <span
                  className="font-bold leading-none"
                  style={{ fontSize: `${scale}rem`, color: i === 0 ? t.accent : i % 3 === 1 ? t.ornament : t.fg }}
                >
                  {w.word}
                </span>
                <sup className="ml-0.5 font-mono text-[0.62rem]" style={{ color: t.muted }}>
                  {fmt(w.count)}
                </sup>
              </Rise>
            );
          })}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2">
          {d.slang.slice(0, 6).map((w, i) => (
            <Rise key={w.word} i={9 + i * 0.5}>
              <Card theme={t} className="px-3! py-2!">
                <div className="text-[0.72rem]" style={{ color: t.muted }}>
                  Raja &ldquo;{w.word}&rdquo;
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="font-bold">{w.topUser}</span>
                  <span className="font-mono text-xs" style={{ color: t.accent }}>
                    {fmt(w.topUserCount)}x
                  </span>
                </div>
              </Card>
            </Rise>
          ))}
        </div>
      </div>
    ),
  },

  /* 11 — Emoji */
  {
    id: "emoji",
    label: "Emoji Favorit",
    chapter: "Budaya",
    theme: "teal",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuSmile />}>
            Emoji favorit
          </Kicker>
        </Rise>
        <Rise i={1} className="mt-3 flex items-center gap-4">
          <Emoji className="text-[3.8rem] sm:text-[4.4rem]">{d.emojis.top[0].e}</Emoji>
          <div>
            <div className="font-mono text-2xl font-bold sm:text-3xl" style={{ color: t.accent }}>
              <CountUp value={d.emojis.top[0].n} />x
            </div>
            <div className="text-[0.88rem] leading-snug sm:text-[0.94rem]" style={{ color: t.muted }}>
              emoji nomor satu grup. Cuma <b>Riski</b> yang #1-nya bukan nangis (<Emoji>🗿</Emoji> 151x)!
            </div>
          </div>
        </Rise>
        <Rise i={2} className="mt-3 flex flex-wrap gap-3">
          {d.emojis.top.slice(1, 7).map((e) => (
            <div key={e.e} className="flex flex-col items-center rounded-lg border px-2.5 py-1.5" style={{ borderColor: t.line, background: t.card }}>
              <Emoji className="text-xl sm:text-2xl">{e.e}</Emoji>
              <span className="mt-0.5 font-mono text-[0.65rem]" style={{ color: t.muted }}>
                {fmt(e.n)}
              </span>
            </div>
          ))}
        </Rise>
        <Rise i={3}>
          <LilyDivider className="my-4 w-36 opacity-70" />
        </Rise>
        <ul className="space-y-1.5">
          {d.emojis.perMember.map((m, i) => (
            <Rise key={m.name} i={4 + i * 0.6}>
              <li className="flex items-center justify-between rounded-lg border px-3 py-1.5" style={{ background: t.card, borderColor: t.line }}>
                <span className="text-[0.92rem] font-bold">{m.name}</span>
                <span className="flex items-center gap-3">
                  {m.top.map((e) => (
                    <span key={e.e} className="flex items-baseline gap-1">
                      <Emoji className="text-lg sm:text-xl">{e.e}</Emoji>
                      <span className="font-mono text-[0.65rem]" style={{ color: t.muted }}>
                        {fmt(e.n)}
                      </span>
                    </span>
                  ))}
                </span>
              </li>
            </Rise>
          ))}
        </ul>
      </div>
    ),
  },

  /* 12 — Slowrespon */
  {
    id: "slow",
    label: "Slowrespon Meter",
    chapter: "Respons",
    theme: "burgundy",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuSnail />}>
            Slowrespon meter
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-3">
            Di-tag <span style={{ color: t.accent }}>{slowest.name}</span>? Siap-siap nunggu ±{slowest.label}
          </Title>
        </Rise>
        <Rise i={2}>
          <p className="mt-2 text-[0.94rem]" style={{ color: t.muted }}>
            Paling kilat: <b style={{ color: t.fg }}>{fastest.name}</b>, cuma ±{fastest.label} langsung nongol nyaut.
          </p>
        </Rise>
        <div className="mt-5">
          <RankList theme={t} startIndex={3} items={d.slow.ranking.map((r) => ({ name: r.name, value: r.medianMin, label: r.label }))} />
        </div>
        <Rise i={10} className="mt-4">
          <Note t={t}>Median waktu dari di-@tag sampai orangnya ngirim pesan berikutnya.</Note>
        </Rise>
      </div>
    ),
  },

  /* 13 — Ngilang */
  {
    id: "ghost",
    label: "Hobi Ngilang",
    chapter: "Respons",
    theme: "peacock",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuGhost />}>
            Hobi ngilang
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-3">
            <span style={{ color: t.accent }}>{ghost.name}</span> pernah ngilang <span className="whitespace-nowrap">{ghost.label}</span>
          </Title>
        </Rise>
        <Rise i={2}>
          <p className="mt-2 text-[0.94rem]" style={{ color: t.muted }}>
            Plus kabur {ghost.episodes}x (absen ≥3 hari). Sinyal di goa lagi susah?
          </p>
        </Rise>
        <div className="mt-5">
          <RankList
            theme={t}
            startIndex={3}
            items={d.slow.ghostRanking.map((r) => ({ name: r.name, value: r.days, label: `${r.label}${r.episodes ? ` · ${r.episodes}x` : ""}` }))}
          />
        </div>
        <Rise i={10} className="mt-4">
          <Note t={t}>Jeda terpanjang antara dua pesan dari orang yang sama sepanjang 2026.</Note>
        </Rise>
      </div>
    ),
  },

  /* 14 — Rekor jeda terlama */
  {
    id: "record-gap",
    label: "Rekor Jeda Terlama",
    chapter: "Respons",
    theme: "night",
    render: (t) => (
      <div className="relative flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuHourglass />}>
            Rekor jeda balasan terlama
          </Kicker>
        </Rise>
        <Rise i={1}>
          <div className="mt-4 font-mono text-[clamp(2.8rem,10vw,3.8rem)] font-bold leading-[0.98] tracking-tighter" style={{ color: t.accent }}>
            {d.slow.recordReply.label}
          </div>
        </Rise>
        <Rise i={2}>
          <p className="mt-4 text-[1.02rem] leading-snug sm:text-lg">
            Waktu yang dibutuhkan <b style={{ color: t.accent }}>{d.slow.recordReply.who}</b> buat akhirnya nongol setelah di-tag{" "}
            <b>{d.slow.recordReply.taggedBy}</b> pada {d.slow.recordReply.date}.
          </p>
        </Rise>
        <Rise i={3}>
          <p className="mt-1.5 text-[0.9rem]" style={{ color: t.muted }}>
            Mungkin pesannya dibalas lewat telepati.
          </p>
        </Rise>
        <Rise i={4} className="mt-7">
          <Card theme={t}>
            <div className="flex items-start gap-3">
              <LuCalendarDays className="mt-1 shrink-0 text-xl" style={{ color: t.accent }} />
              <div>
                <div className="font-mono text-xl font-bold" style={{ color: t.accent }}>
                  {d.slow.groupSilence.label}
                </div>
                <div className="mt-0.5 text-[0.84rem] leading-snug" style={{ color: t.muted }}>
                  Rekor grup hening total, mulai {d.slow.groupSilence.from}. Yang akhirnya mecah sunyi: <b style={{ color: t.fg }}>{d.slow.groupSilence.brokenBy}</b>.
                </div>
              </div>
            </div>
          </Card>
        </Rise>
      </div>
    ),
  },

  /* 15 — Jomblo */
  {
    id: "jomblo",
    label: "Indeks Jomblo",
    chapter: "Asmara",
    theme: "mauve",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<LuHeartCrack />}>
            Indeks jomblo
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-3">
            Gelar paling jomblo 2026 jatuh ke <span style={{ color: t.accent }}>{jomblo.name}</span>
          </Title>
        </Rise>
        <Rise i={2}>
          <p className="mt-2 text-[0.92rem]" style={{ color: t.muted }}>
            {jomblo.satNight} pesan dikirim pas malam Minggu ({comma(jomblo.satNightShare)}% dari semua chatnya
            {topSatShare.name === jomblo.name ? ", tertinggi se-grup" : ""}). Malmingan-nya di grup ini, plus {jombloM.teased}x dicengin soal jodoh.
          </p>
        </Rise>
        <div className="mt-5">
          <RankList theme={t} startIndex={3} items={d.love.jomblo.map((r) => ({ name: r.name, value: r.score, label: `${comma(r.score)}/100` }))} />
        </div>
        <Rise i={10} className="mt-4">
          <Note t={t}>
            Skor gabungan: 50% porsi chat malam Minggu (Sabtu 19.00–23.59), 30% sering ditag di obrolan jodoh, 20% sering bahas pacar/mantan/gebetan.
          </Note>
        </Rise>
      </div>
    ),
  },

  /* 16 — Ngebet nikah */
  {
    id: "ngebet",
    label: "Paling Ngebet Zuad",
    chapter: "Asmara",
    theme: "burgundy",
    render: (t) => (
      <div className="flex min-h-full flex-col justify-center py-3">
        <Rise i={0}>
          <Kicker theme={t} icon={<GiDiamondRing />}>
            Paling ngebet zuad
          </Kicker>
        </Rise>
        <Rise i={1}>
          <Title className="mt-3">
            Grupnya &ldquo;bismillah zuad&rdquo;, yang paling serius ngamalin: <span style={{ color: t.accent }}>{ngebet.name}</span>
          </Title>
        </Rise>
        <Rise i={2}>
          <p className="mt-2 text-[0.92rem]" style={{ color: t.muted }}>
            {ngebet.words}x nyebut nikah, zuad, jodoh, lamaran &amp; halal ({comma(ngebet.score)}‰ tiap 1.000 pesan).
            {ngebetMostWords.name !== ngebet.name && ` (${ngebetMostWords.name} totalnya paling banyak, ${ngebetMostWords.words}x, tapi kalah rasio.)`}
          </p>
        </Rise>
        <div className="mt-5">
          <RankList theme={t} startIndex={3} items={d.love.ngebet.map((r) => ({ name: r.name, value: r.score, label: `${r.words}x · ${comma(r.score)}‰` }))} />
        </div>
        <Rise i={10} className="mt-4">
          <Note t={t}>Total kata nikah-nikahan di grup sepanjang 2026: {d.love.totalNikahWords}x. Undangannya ditunggu.</Note>
        </Rise>
      </div>
    ),
  },

  /* Wacana vs Realisasi */
  {
    id: "wacana",
    label: "Wacana vs Realisasi",
    chapter: "Asmara",
    theme: "olive",
    render: (t) => <WacanaSlide t={t} />,
  },

  /* Awards intro */
  {
    id: "awards-intro",
    label: "Malam Penghargaan",
    chapter: "Awards",
    theme: "teal",
    render: (t) => (
      <div className="flex min-h-full flex-col items-center justify-center py-4 text-center">
        <div className="relative flex items-center justify-center py-6">
          <Halo className="spin-slow pointer-events-none absolute h-62.5 w-62.5 opacity-50 sm:h-72.5 sm:w-72.5" />
          <Rise i={0} className="relative">
            <LuTrophy className="text-[4.5rem] sm:text-[5.2rem]" style={{ color: t.accent }} />
          </Rise>
        </div>
        <Rise i={1} className="mt-10 sm:mt-14">
          <Kicker theme={t} icon={<LuSparkles />}>
            Malam penganugerahan
          </Kicker>
        </Rise>
        <Rise i={2}>
          <Title className="mt-3 max-w-76">Saatnya bagi-bagi julukan buat tiap anggota</Title>
        </Rise>
        <Rise i={3}>
          <p className="mt-3 max-w-[18rem] text-[0.95rem]" style={{ color: t.muted }}>
            Semua murni berdasarkan angka. Protes silakan ke data, bukan ke panitia.
          </p>
        </Rise>
      </div>
    ),
  },

  /* 18..24 — Satu award per anggota */
  ...d.awards.map<SlideDef>((a, idx) => {
    const m = member(a.member);
    const Icon = AWARD_ICONS[a.icon] ?? LuTrophy;
    const themes: ThemeName[] = ["burgundy", "night", "peacock", "olive", "mauve", "teal", "ivory"];
    return {
      id: `award-${a.key}`,
      label: `Award · ${a.member}`,
      chapter: "Awards",
      theme: themes[idx % themes.length],
      render: (t) => (
        <div className="flex min-h-full flex-col justify-center py-3">
          <Rise i={0}>
            <Kicker theme={t} icon={<LuTrophy />}>
              Award {idx + 1} dari {d.awards.length}
            </Kicker>
          </Rise>
          <Rise i={1} className="relative mt-5 flex items-center gap-4 sm:gap-5">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center sm:h-24 sm:w-24">
              <Halo className="spin-slow absolute inset-0 h-full w-full opacity-60" />
              <Icon className="relative text-[2.2rem] sm:text-[2.6rem]" style={{ color: t.accent }} />
            </div>
            <div>
              <div className="text-xs uppercase tracking-widest" style={{ color: t.muted }}>
                Diberikan kepada
              </div>
              <div className="mt-0.5 text-[2.2rem] font-bold leading-none sm:text-[2.6rem]">{a.member}</div>
            </div>
          </Rise>
          <Rise i={2}>
            <div className="mt-5 text-[1.6rem] font-bold italic leading-tight sm:text-[1.85rem]" style={{ color: t.accent }}>
              &ldquo;{a.title}&rdquo;
            </div>
          </Rise>
          <Rise i={3}>
            <LilyDivider className="my-4 w-40 opacity-80" />
          </Rise>
          <Rise i={4}>
            <p className="text-[0.98rem] leading-relaxed sm:text-[1.04rem]">{a.reason}</p>
          </Rise>
          {/* Asymmetric grid per DESIGN.md (no 3-equal-columns) */}
          <div className="mt-6 grid grid-cols-[1.3fr_1fr] gap-2.5">
            <Rise i={5}>
              <Card theme={t} className="h-full px-3.5!">
                <Stat theme={t} label={`total pesan (${comma(m.share)}% grup)`} value={fmt(m.messages)} />
              </Card>
            </Rise>
            <Rise i={6}>
              <Card theme={t} className="h-full px-3.5!">
                <Stat theme={t} label="emoji andalan" value={<Emoji>{m.topEmojis[0]?.e ?? "—"}</Emoji>} />
              </Card>
            </Rise>
            <Rise i={7} className="col-span-2">
              <Card theme={t} className="px-3.5! py-2.5!">
                <div className="flex items-center justify-between text-[0.82rem]">
                  <span style={{ color: t.muted }}>
                    Chat dini hari: <b className="font-mono" style={{ color: t.fg }}>{fmt(m.night)}</b> · Media: <b className="font-mono" style={{ color: t.fg }}>{fmt(m.media)}</b>
                  </span>
                  <span className="font-mono font-bold" style={{ color: t.accent }}>
                    ±{m.medianReplyMin ?? "-"}m balas
                  </span>
                </div>
              </Card>
            </Rise>
          </div>
        </div>
      ),
    };
  }),
];

/* Outro dibuat terpisah karena punya Rapor interaktif + tombol */
export function Outro({ t, onRestart }: { t: Theme; onRestart: () => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const text = `WhatsApp Wrapped 2026 · bismillah zuad — ${fmt(d.totals.messages)} pesan setahun!`;
    try {
      if (navigator.share) await navigator.share({ title: "WhatsApp Wrapped 2026", text, url: location.href });
      else {
        await navigator.clipboard.writeText(`${text} ${location.href}`);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* dibatalkan */
    }
  };

  const activeAward = selected ? d.awards.find((a) => a.member === selected) : null;
  const activeMember = selected ? member(selected) : null;

  return (
    <div className="relative flex min-h-full flex-col justify-center py-3">
      <Rise i={0}>
        <Kicker theme={t} icon={<LuUsers />}>
          Hall of fame 2026
        </Kicker>
      </Rise>
      <Rise i={1}>
        <Title className="mt-2.5">Paguyuban bismillah zuad</Title>
        <p className="mt-1 text-[0.82rem]" style={{ color: t.muted }}>
          Ketuk nama anggota untuk melihat rapor lengkapnya.
        </p>
      </Rise>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {d.awards.map((a, i) => {
          const Icon = AWARD_ICONS[a.icon] ?? LuTrophy;
          return (
            <Rise key={a.key} i={2 + i * 0.45} className={i === 0 ? "col-span-2" : ""}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelected(a.member);
                }}
                className="w-full rounded-xl border px-3 py-2 text-left transition-transform hover:scale-[1.02] active:translate-y-px"
                style={{ background: t.card, borderColor: t.line, boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <Icon className="shrink-0 text-base sm:text-lg" style={{ color: t.accent }} />
                    <span className="font-bold">{a.member}</span>
                  </span>
                  <span className="font-mono text-[0.68rem]" style={{ color: t.muted }}>
                    {fmt(member(a.member).messages)}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-[0.76rem] italic leading-snug" style={{ color: t.muted }}>
                  {a.title}
                </div>
              </button>
            </Rise>
          );
        })}
      </div>

      <Rise i={7} className="mt-5 flex gap-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRestart();
          }}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.02] active:translate-y-px"
          style={{ background: THEMES.teal.bg, color: "#FFFFF0" }}
        >
          <LuRotateCcw /> Ulangi
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            share();
          }}
          className="flex items-center justify-center gap-2 rounded-xl border-[1.5px] px-4 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.02] active:translate-y-px"
          style={{ borderColor: t.line, color: t.ornament }}
        >
          <LuShare2 /> {copied ? "Disalin!" : "Bagikan"}
        </button>
      </Rise>

      <Rise i={8} className="mt-4 flex items-center gap-2 text-[0.78rem]" style={{ color: t.muted }}>
        <LuFlame className="shrink-0" style={{ color: t.accent }} />
        <span>Sampai ketemu di Wrapped 2027. Semoga udah ada yang zuad.</span>
      </Rise>

      {/* Rapor Anggota Overlay */}
      {activeMember && activeAward && (
        <div
          data-no-tap
          className="fixed inset-0 z-400 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ background: "rgba(23,19,17,0.78)" }}
          onClick={(e) => {
            e.stopPropagation();
            setSelected(null);
          }}
        >
          <div
            className="w-full max-w-105 rounded-2xl border p-5 shadow-2xl"
            style={{ background: THEMES.ivory.bg, color: THEMES.ivory.fg, borderColor: THEMES.ivory.line }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[0.72rem] font-bold uppercase tracking-[0.18em]" style={{ color: THEMES.ivory.accent }}>
                  Rapor Anggota 2026
                </div>
                <div className="mt-1 text-2xl font-bold">{activeMember.name}</div>
                <div className="text-sm italic" style={{ color: THEMES.ivory.ornament }}>
                  &ldquo;{activeAward.title}&rdquo;
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup rapor"
                onClick={() => setSelected(null)}
                className="rounded-full border p-1.5"
                style={{ borderColor: THEMES.ivory.line }}
              >
                <LuX size={16} />
              </button>
            </div>

            <LilyDivider className="my-3.5 w-32 opacity-70" />

            <div className="grid grid-cols-2 gap-2.5 text-sm">
              <div className="rounded-lg border px-3 py-2" style={{ borderColor: THEMES.ivory.line, background: THEMES.ivory.card }}>
                <div className="font-mono text-lg font-bold" style={{ color: THEMES.ivory.accent }}>
                  {fmt(activeMember.messages)}
                </div>
                <div className="text-[0.72rem]" style={{ color: THEMES.ivory.muted }}>
                  pesan ({comma(activeMember.share)}% grup)
                </div>
              </div>
              <div className="rounded-lg border px-3 py-2" style={{ borderColor: THEMES.ivory.line, background: THEMES.ivory.card }}>
                <div className="font-mono text-lg font-bold" style={{ color: THEMES.ivory.accent }}>
                  {activeMember.medianReplyMin ?? "-"} menit
                </div>
                <div className="text-[0.72rem]" style={{ color: THEMES.ivory.muted }}>
                  median balas @tag
                </div>
              </div>
              <div className="rounded-lg border px-3 py-2" style={{ borderColor: THEMES.ivory.line, background: THEMES.ivory.card }}>
                <div className="font-mono text-base font-bold" style={{ color: THEMES.ivory.accent }}>
                  {activeMember.longestAbsence}
                </div>
                <div className="text-[0.72rem]" style={{ color: THEMES.ivory.muted }}>
                  rekor ngilang ({activeMember.ghostEpisodes}x ≥3h)
                </div>
              </div>
              <div className="rounded-lg border px-3 py-2" style={{ borderColor: THEMES.ivory.line, background: THEMES.ivory.card }}>
                <div className="font-mono text-base font-bold" style={{ color: THEMES.ivory.accent }}>
                  {activeMember.begadangNights} malam
                </div>
                <div className="text-[0.72rem]" style={{ color: THEMES.ivory.muted }}>
                  begadang ({fmt(activeMember.night)} chat)
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs" style={{ borderColor: THEMES.ivory.line, background: THEMES.ivory.card }}>
              <span>
                Burst max: <b>{activeMember.burstMax}</b> · Link: <b>{activeMember.links}</b> · Kata/pesan: <b>{comma(activeMember.wordsPerMsg)}</b>
              </span>
              <span className="flex items-center gap-1.5">
                {activeMember.topEmojis.map((em) => (
                  <Emoji key={em.e} className="text-base">
                    {em.e}
                  </Emoji>
                ))}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
