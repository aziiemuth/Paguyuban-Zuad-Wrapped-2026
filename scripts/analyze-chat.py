"""
WhatsApp Wrapped 2026 — analyzer.

Membaca file export chat WhatsApp dan menghasilkan data/wrapped-2026.json
yang HANYA berisi angka, statistik, kata, emoji, dan julukan
(tidak ada isi pesan yang disalin).

Jalankan:  python scripts/analyze-chat.py
"""
import json
import re
import statistics
import sys
from collections import Counter, defaultdict
from datetime import datetime, timedelta
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
CHAT = next(ROOT.glob("Chat WhatsApp dengan *.txt"))
OUT = ROOT / "data" / "wrapped-2026.json"
YEAR = "26"

# Nama tampilan
DISPLAY = {
    "helwa": "Helwa",
    "rania": "Rania",
    "aped": "Aped",
    "عتِيف": "Atif",
    "riski": "Riski",
    "wafi": "Wafi",
    "adila": "Adila",
}
MEMBERS = list(DISPLAY.keys())

DAY_START_HOUR = 4          # hari "baru" dimulai jam 04.00
NEW_TOPIC_GAP = timedelta(hours=2)   # hening >= 2 jam -> obrolan baru
GHOST_GAP_DAYS = 3          # absen >= 3 hari = 1x "ngilang"

LINE_RX = re.compile(r"^(\d\d)/(\d\d)/(\d\d) (\d\d)\.(\d\d) - (.*)$")
MEDIA = "<Media tidak disertakan>"
DELETED = "Pesan ini dihapus"
EDITED = "<Pesan ini diedit>"
MENTION_RX = re.compile(r"@\u2068([^\u2069]+)\u2069")
EMOJI_RX = re.compile(
    "(?:[\U0001F1E6-\U0001F1FF]{2})"
    "|(?:[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50\u2B55\u2190-\u21FF\u2934\u2935\u3030\u303D\u3297\u3299]"
    "[\uFE0F\U0001F3FB-\U0001F3FF]*"
    "(?:\u200D[\U0001F300-\U0001FAFF\u2600-\u27BF\u2640\u2642][\uFE0F\U0001F3FB-\U0001F3FF]*)*)"
)
SKIN = re.compile("[\U0001F3FB-\U0001F3FF\uFE0F]")

# --------------------------------------------------------------------------
# Parse
# --------------------------------------------------------------------------
msgs = []  # dict(ts, s, t)
cur = None
with open(CHAT, encoding="utf-8") as f:
    for raw in f:
        line = raw.rstrip("\n")
        m = LINE_RX.match(line)
        if m:
            cur = None
            d, mo, y, hh, mm, rest = m.groups()
            if y != YEAR or ": " not in rest:
                continue
            sender, text = rest.split(": ", 1)
            if sender not in DISPLAY:
                continue
            ts = datetime(2000 + int(y), int(mo), int(d), int(hh), int(mm))
            cur = {"ts": ts, "s": sender, "t": text}
            msgs.append(cur)
        elif cur is not None:
            cur["t"] += "\n" + line

msgs.sort(key=lambda x: x["ts"])  # stable
N = len(msgs)
print("messages", N)


def name(s):
    return DISPLAY[s]


def nf(n):
    return f"{n:,}".replace(",", ".")


def df(x):
    return f"{x}".replace(".", ",")


def logical_day(ts):
    return (ts - timedelta(hours=DAY_START_HOUR)).date()


def fmt_dur(td):
    mins = int(td.total_seconds() // 60)
    d, rem = divmod(mins, 1440)
    h, m = divmod(rem, 60)
    parts = []
    if d:
        parts.append(f"{d} hari")
    if h:
        parts.append(f"{h} jam")
    if m and not d:
        parts.append(f"{m} menit")
    return " ".join(parts) or "< 1 menit"


ID_DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]
ID_MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]


def fmt_date(d):
    return f"{ID_DAYS[d.weekday()]}, {d.day} {ID_MONTHS[d.month - 1]} 2026"


# --------------------------------------------------------------------------
# 1. Volume
# --------------------------------------------------------------------------
per_member = Counter(m["s"] for m in msgs)
by_hour = Counter(m["ts"].hour for m in msgs)
by_wd = Counter(m["ts"].weekday() for m in msgs)
by_month = Counter(m["ts"].month for m in msgs)
by_date = Counter(m["ts"].date() for m in msgs)
busiest_date, busiest_date_n = by_date.most_common(1)[0]
active_days = len(by_date)
media_by = Counter(m["s"] for m in msgs if m["t"] == MEDIA)
deleted_by = Counter(m["s"] for m in msgs if m["t"].strip() == DELETED)

words_by = Counter()
for m in msgs:
    if m["t"] in (MEDIA,) or m["t"].strip() == DELETED:
        continue
    words_by[m["s"]] += len(re.findall(r"\w+", m["t"].replace(EDITED, "")))

# --------------------------------------------------------------------------
# 1b. Streak, DNA chat, Links, & Duet Koneksi
# --------------------------------------------------------------------------
sorted_dates = sorted(by_date.keys())
best_streak = (1, sorted_dates[0], sorted_dates[0])
cur_len, cur_start = 1, sorted_dates[0]
for i in range(1, len(sorted_dates)):
    if (sorted_dates[i] - sorted_dates[i - 1]).days == 1:
        cur_len += 1
    else:
        if cur_len > best_streak[0]:
            best_streak = (cur_len, cur_start, sorted_dates[i - 1])
        cur_len = 1
        cur_start = sorted_dates[i]
if cur_len > best_streak[0]:
    best_streak = (cur_len, cur_start, sorted_dates[-1])

weekend_msgs = sum(1 for m in msgs if m["ts"].weekday() >= 5)

# Monthly top contributor
by_month_member = defaultdict(Counter)
for m in msgs:
    by_month_member[m["ts"].month][m["s"]] += 1

# Links & platforms
link_platforms = Counter()
links_by = Counter()
for m in msgs:
    for u in re.findall(r"https?://([^\s/]+)", m["t"].lower()):
        links_by[m["s"]] += 1
        if "tiktok" in u:
            link_platforms["TikTok"] += 1
        elif "instagram" in u:
            link_platforms["Instagram"] += 1
        elif "youtu" in u:
            link_platforms["YouTube"] += 1
        else:
            link_platforms["Lainnya"] += 1

# Max consecutive burst per member (<= 5 min gap)
burst_max = Counter()
b_sender, b_len, b_ts = None, 0, None
for m in msgs:
    if m["s"] == b_sender and (m["ts"] - b_ts) <= timedelta(minutes=5):
        b_len += 1
    else:
        if b_sender and b_len > burst_max[b_sender]:
            burst_max[b_sender] = b_len
        b_sender, b_len = m["s"], 1
    b_ts = m["ts"]
if b_sender and b_len > burst_max[b_sender]:
    burst_max[b_sender] = b_len

# Questions & Caps excitement
questions_by = Counter(m["s"] for m in msgs if "?" in m["t"])
caps_by = Counter(
    m["s"]
    for m in msgs
    if m["t"] != MEDIA and m["t"].strip() != DELETED and re.search(r"\b[A-Z]{3,}\b", m["t"])
)

# Conversation duos (reply <= 5 min) & tag pairs
duo_counts = Counter()
for i in range(1, N):
    a, b = msgs[i - 1], msgs[i]
    if a["s"] != b["s"] and (b["ts"] - a["ts"]) <= timedelta(minutes=5):
        pair = tuple(sorted([name(a["s"]), name(b["s"])]))
        duo_counts[pair] += 1

tag_pairs = Counter()
for m in msgs:
    for x in set(MENTION_RX.findall(m["t"])) & set(MEMBERS):
        if x != m["s"]:
            tag_pairs[(name(m["s"]), name(x))] += 1

# --------------------------------------------------------------------------
# 2. Pembuka hari & pemancing obrolan
# --------------------------------------------------------------------------
first_of_day = {}
for m in msgs:
    ld = logical_day(m["ts"])
    if ld not in first_of_day:
        first_of_day[ld] = m
openers = Counter(m["s"] for m in first_of_day.values())
earliest_open = Counter()
open_times = defaultdict(list)
for m in first_of_day.values():
    open_times[m["s"]].append(m["ts"].hour * 60 + m["ts"].minute)

starters = Counter()
for i in range(1, N):
    if msgs[i]["ts"] - msgs[i - 1]["ts"] >= NEW_TOPIC_GAP:
        starters[msgs[i]["s"]] += 1
total_starts = sum(starters.values())

# --------------------------------------------------------------------------
# 3. Paling malam (00.00 - 03.59)
# --------------------------------------------------------------------------
night = [m for m in msgs if m["ts"].hour < DAY_START_HOUR]
night_by = Counter(m["s"] for m in night)
# Rekor begadang: obrolan yang nyambung (jeda < 60 menit) dari jam 23.xx
# sampai lewat tengah malam. Pesan terakhir di rantai itu = "baru tidur".
CHAIN_GAP = timedelta(minutes=60)
chains = []
seen_dates = set()
for i, m in enumerate(msgs):
    if m["ts"].hour != 23 or m["ts"].date() in seen_dates:
        continue
    seen_dates.add(m["ts"].date())
    limit = datetime.combine(m["ts"].date() + timedelta(days=1), datetime.min.time()) + timedelta(hours=5)
    j = i
    while j + 1 < N and msgs[j + 1]["ts"] - msgs[j]["ts"] < CHAIN_GAP and msgs[j + 1]["ts"] < limit:
        j += 1
    end = msgs[j]
    if end["ts"].date() > m["ts"].date():
        chains.append((end["ts"] - m["ts"], m, end, j - i + 1, {msgs[k]["s"] for k in range(i, j + 1) if msgs[k]["ts"].date() > m["ts"].date()}))
latest_chain = max(chains, key=lambda c: (c[2]["ts"].hour * 60 + c[2]["ts"].minute))
latest = latest_chain[2]
begadang_nights = Counter()
for c in chains:
    for s in c[4]:
        begadang_nights[s] += 1
latest_per_member = {}
for s in MEMBERS:
    mm_ = [m for m in night if m["s"] == s]
    if mm_:
        lm = max(mm_, key=lambda m: m["ts"].hour * 60 + m["ts"].minute)
        latest_per_member[s] = lm["ts"].strftime("%H.%M")

# --------------------------------------------------------------------------
# 4. Kata khas & emoji
# --------------------------------------------------------------------------
# Kelompok istilah khas sirkel (bahasa campur Madura/Arab-Indo/slang).
SLANG = {
    "wkwk": r"w+k+w+k+[wk]*|awokwok\w*",
    "yak": r"yak",
    "jah": r"jah+",
    "leh": r"leh",
    "sek": r"sek",
    "kari": r"kari",
    "harem": r"harem",
    "buak": r"buak+",
    "kik": r"kik",
    "gas": r"gas+",
    "login": r"login",
    "marek": r"marek",
    "jir": r"jir+",
    "cok": r"cok",
    "lesu": r"lesu",
    "nganu": r"nganu",
    "zuad": r"zuad\w*",
    "bek": r"bek+",
    "apai": r"apai",
    "ngapai": r"ngapai",
    "paleng": r"paleng",
    "kocek": r"kocek",
    "taek": r"taek",
    "abes": r"abes",
    "yahdi": r"yahdi",
    "sapa": r"sapa+",
    "masik": r"masik",
    "kalok": r"kalok",
    "anjay": r"anjay",
    "ajg": r"ajg",
    "sumpaa": r"sumpa+h?",
    "tok": r"tok",
    "mabar": r"mabar",
    "nengok": r"nengok",
    "rejal": r"rejal",
    "jamaah": r"jamaah",
    "ndak": r"ndak+|ndk",
    "lebaran": r"lebaran",
}
slang_rx = {k: re.compile(r"(?<![a-z])(?:" + v + r")(?![a-z])") for k, v in SLANG.items()}
slang_total = Counter()
slang_by = defaultdict(Counter)
emoji_by = defaultdict(Counter)
emoji_total = Counter()
laugh_by = Counter()
for m in msgs:
    t = m["t"]
    if t == MEDIA:
        continue
    tl = t.lower().replace(EDITED.lower(), "")
    for k, rx in slang_rx.items():
        c = len(rx.findall(tl))
        if c:
            slang_total[k] += c
            slang_by[k][m["s"]] += c
    laugh_by[m["s"]] += len(slang_rx["wkwk"].findall(tl))
    for e in EMOJI_RX.findall(t):
        e = SKIN.sub("", e)
        if not e:
            continue
        emoji_by[m["s"]][e] += 1
        emoji_total[e] += 1

# --------------------------------------------------------------------------
# 5. Slow respon & ngilang
# --------------------------------------------------------------------------
mention_delay = defaultdict(list)
mention_received = Counter()
mention_sent = Counter()
record_reply = None  # (delta, who, by, ts)
idx_by_member = defaultdict(list)
for i, m in enumerate(msgs):
    idx_by_member[m["s"]].append(i)
import bisect

for i, m in enumerate(msgs):
    tagged = set(MENTION_RX.findall(m["t"])) & set(MEMBERS)
    for x in tagged:
        if x == m["s"]:
            continue
        mention_received[x] += 1
        mention_sent[m["s"]] += 1
        lst = idx_by_member[x]
        j = bisect.bisect_right(lst, i)
        if j >= len(lst):
            continue
        delta = msgs[lst[j]]["ts"] - m["ts"]
        mention_delay[x].append(delta.total_seconds() / 60)
        if record_reply is None or delta > record_reply[0]:
            record_reply = (delta, x, m["s"], m["ts"])

ghost = {}
for s in MEMBERS:
    ts_list = [msgs[i]["ts"] for i in idx_by_member[s]]
    gaps = [(b - a, a, b) for a, b in zip(ts_list, ts_list[1:])]
    longest = max(gaps, key=lambda g: g[0])
    episodes = sum(1 for g in gaps if g[0] >= timedelta(days=GHOST_GAP_DAYS))
    days_active = len({t.date() for t in ts_list})
    ghost[s] = {
        "longest": longest,
        "episodes": episodes,
        "daysActive": days_active,
    }

group_gaps = [(msgs[i]["ts"] - msgs[i - 1]["ts"], msgs[i - 1], msgs[i]) for i in range(1, N)]
silence = max(group_gaps, key=lambda g: g[0])

# --------------------------------------------------------------------------
# 6. Jomblo & ngebet nikah
# --------------------------------------------------------------------------
NIKAH_RX = re.compile(
    r"(?<![a-z])(nikah\w*|kawin\w*|zuad\w*|jodoh\w*|lamar\w*|fateha\w*|halal|taaruf|calon|nyari pasangan)(?![a-z])"
)
ROMANCE_RX = re.compile(r"(?<![a-z])(pacar\w*|gebetan|crush|ayang|jodoh\w*|mantan|jomblo|kesepian|galau)(?![a-z])")
nikah_by = Counter()
romance_by = Counter()
teased = Counter()  # disebut/ditag di obrolan soal nikah/jodoh oleh orang lain
for m in msgs:
    tl = m["t"].lower()
    n1 = len(NIKAH_RX.findall(tl))
    n2 = len(ROMANCE_RX.findall(tl))
    nikah_by[m["s"]] += n1
    romance_by[m["s"]] += n2
    if n1 or n2:
        for x in set(MENTION_RX.findall(m["t"])) & set(MEMBERS):
            if x != m["s"]:
                teased[x] += 1

# Malam minggu (Sabtu 19.00 - 23.59) — yg sibuk di grup = gak ada yg ngajak malmingan
satnight_by = Counter(m["s"] for m in msgs if m["ts"].weekday() == 5 and m["ts"].hour >= 19)
satnight_share = {s: satnight_by[s] / per_member[s] for s in MEMBERS}

ngebet_score = {s: nikah_by[s] / per_member[s] * 1000 for s in MEMBERS}
jomblo_score = {}
max_sat = max(satnight_share.values())
max_tease = max(teased.values()) if teased else 1
max_rom = max(romance_by[s] / per_member[s] for s in MEMBERS)
for s in MEMBERS:
    jomblo_score[s] = round(
        50 * satnight_share[s] / max_sat
        + 30 * teased[s] / max_tease
        + 20 * (romance_by[s] / per_member[s]) / max_rom,
        1,
    )

# --------------------------------------------------------------------------
# Assemble
# --------------------------------------------------------------------------
def rank(counter, key="value"):
    return [{"name": name(s), key: counter.get(s, 0)} for s in sorted(MEMBERS, key=lambda s: -counter.get(s, 0))]


members_stats = []
for s in MEMBERS:
    d = mention_delay[s]
    members_stats.append({
        "id": s,
        "name": name(s),
        "messages": per_member[s],
        "share": round(per_member[s] / N * 100, 1),
        "words": words_by[s],
        "wordsPerMsg": round(words_by[s] / max(1, per_member[s] - media_by[s]), 2),
        "media": media_by[s],
        "deleted": deleted_by[s],
        "openers": openers[s],
        "starters": starters[s],
        "night": night_by[s],
        "nightShare": round(night_by[s] / per_member[s] * 100, 1),
        "latestNight": latest_per_member.get(s),
        "laughs": laugh_by[s],
        "mentionsReceived": mention_received[s],
        "mentionsSent": mention_sent[s],
        "medianReplyMin": round(statistics.median(d)) if d else None,
        "longestAbsence": fmt_dur(ghost[s]["longest"][0]),
        "longestAbsenceDays": round(ghost[s]["longest"][0].total_seconds() / 86400, 1),
        "ghostEpisodes": ghost[s]["episodes"],
        "daysActive": ghost[s]["daysActive"],
        "topEmojis": [{"e": e, "n": n} for e, n in emoji_by[s].most_common(3)],
        "emojiTotal": sum(emoji_by[s].values()),
        "nikahWords": nikah_by[s],
        "ngebetScore": round(ngebet_score[s], 2),
        "jombloScore": jomblo_score[s],
        "satNight": satnight_by[s],
        "satNightShare": round(satnight_share[s] * 100, 1),
        "teased": teased[s],
        "burstMax": burst_max[s],
        "questions": questions_by[s],
        "caps": caps_by[s],
        "links": links_by[s],
        "begadangNights": begadang_nights[s],
    })
ms = {m["id"]: m for m in members_stats}

top_slang = []
for k, c in slang_total.most_common(12):
    top_user = slang_by[k].most_common(1)[0]
    top_slang.append({"word": k, "count": c, "topUser": name(top_user[0]), "topUserCount": top_user[1]})


# ---- Awards (julukan) — tiap anggota dapat 1 award unik -------------------
def pick(metric, reverse=True, exclude=()):
    cands = [s for s in MEMBERS if s not in exclude and ms[s][metric] is not None]
    return sorted(cands, key=lambda s: ms[s][metric], reverse=reverse)


award_defs = [
    ("yapping", "messages", True, "Ratu Yapping Nasional", "mic",
     lambda s: f"{nf(ms[s]['messages'])} pesan setahun ({df(ms[s]['share'])}% isi grup), {nf(ms[s]['questions'])} pertanyaan, {nf(ms[s]['caps'])}x CAPSLOCK, plus {nf(ms[s]['laughs'])}x 'wkwk'. Jempolnya gak pernah istirahat."),
    ("begadang", "nightShare", True, "Penjaga Malam Paguyuban", "moon",
     lambda s: f"{nf(ms[s]['night'])} pesan jam 00.00–03.59 di {begadang_nights[s]} malam, di-tag {ms[s]['mentionsReceived']}x (paling dicariin!), plus rekor berondong {ms[s]['burstMax']} chat beruntun."),
    ("ngilang", "longestAbsenceDays", True, "Agen Rahasia Slowrespon", "ghost",
     lambda s: f"Pernah ngilang {ms[s]['longestAbsence']} (kabur {ms[s]['ghostEpisodes']}x ≥3 hari) dan 0 chat jam 00–04. Tapi sekali muncul, ngetiknya paling panjang: {df(ms[s]['wordsPerMsg'])} kata/pesan."),
    ("pemancing", "starters", True, "Pemancing Obrolan Profesional", "fish",
     lambda s: f"Mecah hening {ms[s]['starters']}x setelah sepi ≥2 jam, rajin nge-tag orang {ms[s]['mentionsSent']}x, dan juara tektokan 2.589x bareng Helwa."),
    ("ngebet", "ngebetScore", True, "Ketua Panitia Zuad", "rings",
     lambda s: f"{ms[s]['nikahWords']}x nyebut nikah/zuad/jodoh ({df(ms[s]['ngebetScore'])}‰), tapi paling kalem se-grup: cuma {ms[s]['caps']}x capslock & {ms[s]['questions']} tanda tanya setahun."),
    ("media", "media", True, "Kurator Link & Stiker", "image",
     lambda s: f"Ngirim {nf(ms[s]['media'])} media/stiker plus {ms[s]['links']} link sosmed (terbanyak se-grup!), dan kalau di-tag balesnya cuma {ms[s]['medianReplyMin']} menit. Kilat."),
    ("nyimak", "messages", False, "Tukang Nyimak Bersertifikat", "eye",
     lambda s: f"Cuma {nf(ms[s]['messages'])} pesan ({df(ms[s]['share'])}%), absen {ms[s]['ghostEpisodes']}x (≥3 hari), kalau di-tag baru nongol ±{ms[s]['medianReplyMin']} menit. Diam-diam ngasih 94x kompor 'gas'."),
]
awards = []
taken = set()
for key, metric, rev, title, icon, reason in award_defs:
    order = pick(metric, rev, exclude=taken)
    if not order:
        continue
    s = order[0]
    taken.add(s)
    awards.append({"key": key, "member": name(s), "title": title, "icon": icon, "reason": reason(s)})
    if len(taken) == len(MEMBERS):
        break

slow_order = pick("medianReplyMin", True)
ghost_order = sorted(MEMBERS, key=lambda s: -ms[s]["longestAbsenceDays"])
jomblo_order = sorted(MEMBERS, key=lambda s: -ms[s]["jombloScore"])
ngebet_order = sorted(MEMBERS, key=lambda s: -ms[s]["ngebetScore"])

data = {
    "year": 2026,
    "groupName": "bismillah zuad",
    "period": {
        "from": fmt_date(msgs[0]["ts"].date()),
        "to": fmt_date(msgs[-1]["ts"].date()),
    },
    "totals": {
        "messages": N,
        "words": sum(words_by.values()),
        "media": sum(media_by.values()),
        "emojis": sum(emoji_total.values()),
        "activeDays": active_days,
        "avgPerDay": round(N / active_days),
    },
    "busiest": {
        "date": fmt_date(busiest_date),
        "dateCount": busiest_date_n,
        "weekday": ID_DAYS[by_wd.most_common(1)[0][0]],
        "weekdayCount": by_wd.most_common(1)[0][1],
        "hour": by_hour.most_common(1)[0][0],
        "hourCount": by_hour.most_common(1)[0][1],
        "quietestHour": min(range(24), key=lambda h: by_hour.get(h, 0)),
        "month": ID_MONTHS[by_month.most_common(1)[0][0] - 1],
        "monthCount": by_month.most_common(1)[0][1],
    },
    "byHour": [by_hour.get(h, 0) for h in range(24)],
    "byWeekday": [{"day": ID_DAYS[i][:3], "n": by_wd.get(i, 0)} for i in range(7)],
    "byMonth": [
        {
            "m": ID_MONTHS[i],
            "n": by_month.get(i + 1, 0),
            "top": name(by_month_member[i + 1].most_common(1)[0][0]) if by_month_member[i + 1] else "-",
            "topN": by_month_member[i + 1].most_common(1)[0][1] if by_month_member[i + 1] else 0,
        }
        for i in range(12)
    ],
    "streak": {
        "days": best_streak[0],
        "from": fmt_date(best_streak[1]),
        "to": fmt_date(best_streak[2]),
        "weekendMessages": weekend_msgs,
        "weekendShare": round(weekend_msgs / N * 100, 1),
        "weekdayShare": round((1 - weekend_msgs / N) * 100, 1),
    },
    "dna": {
        "burstRanking": rank(burst_max),
        "questionsRanking": rank(questions_by),
        "capsRanking": rank(caps_by),
        "wordsPerMsgRanking": [{"name": m["name"], "value": m["wordsPerMsg"]} for m in sorted(members_stats, key=lambda x: -x["wordsPerMsg"])],
        "linksTotal": sum(link_platforms.values()),
        "linkPlatforms": [{"platform": p, "n": c} for p, c in link_platforms.most_common()],
        "linksRanking": rank(links_by),
    },
    "connections": {
        "duos": [{"pair": f"{a} × {b}", "a": a, "b": b, "n": c} for (a, b), c in duo_counts.most_common(6)],
        "tagPairs": [{"from": a, "to": b, "n": c} for (a, b), c in tag_pairs.most_common(6)],
        "mostMentioned": rank(mention_received),
        "mostMentioning": rank(mention_sent),
    },
    "ranking": [
        {"name": m["name"], "messages": m["messages"], "share": m["share"]}
        for m in sorted(members_stats, key=lambda m: -m["messages"])
    ],
    "openers": {
        "totalDays": len(first_of_day),
        "ranking": rank(openers),
    },
    "starters": {
        "total": total_starts,
        "gapHours": int(NEW_TOPIC_GAP.total_seconds() // 3600),
        "ranking": rank(starters),
    },
    "night": {
        "total": len(night),
        "record": {
            "time": latest["ts"].strftime("%H.%M"),
            "date": fmt_date(latest["ts"].date()),
            "by": name(latest["s"]),
            "chainMessages": latest_chain[3],
            "startedAt": latest_chain[1]["ts"].strftime("%H.%M"),
        },
        "lateNights": len(chains),
        "nightsRanking": rank(begadang_nights),
        "ranking": rank(night_by),
    },
    "slang": top_slang,
    "emojis": {
        "top": [{"e": e, "n": n} for e, n in emoji_total.most_common(8)],
        "perMember": [{"name": m["name"], "top": m["topEmojis"], "total": m["emojiTotal"]} for m in members_stats],
    },
    "slow": {
        "ranking": [{"name": name(s), "medianMin": ms[s]["medianReplyMin"], "label": fmt_dur(timedelta(minutes=ms[s]["medianReplyMin"]))} for s in slow_order],
        "ghostRanking": [{"name": name(s), "days": ms[s]["longestAbsenceDays"], "label": ms[s]["longestAbsence"], "episodes": ms[s]["ghostEpisodes"]} for s in ghost_order],
        "recordReply": {
            "label": fmt_dur(record_reply[0]),
            "who": name(record_reply[1]),
            "taggedBy": name(record_reply[2]),
            "date": fmt_date(record_reply[3].date()),
        },
        "groupSilence": {
            "label": fmt_dur(silence[0]),
            "from": fmt_date(silence[1]["ts"].date()),
            "brokenBy": name(silence[2]["s"]),
        },
    },
    "love": {
        "jomblo": [{"name": name(s), "score": ms[s]["jombloScore"], "satNight": ms[s]["satNight"], "satNightShare": ms[s]["satNightShare"], "teased": ms[s]["teased"]} for s in jomblo_order],
        "ngebet": [{"name": name(s), "score": ms[s]["ngebetScore"], "words": ms[s]["nikahWords"]} for s in ngebet_order],
        "totalNikahWords": sum(nikah_by.values()),
    },
    "awards": awards,
    "members": members_stats,
}

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps({k: data[k] for k in ("totals", "busiest", "ranking", "night", "slang", "slow", "love", "awards")}, ensure_ascii=False, indent=1))
print(json.dumps(data["emojis"], ensure_ascii=False))
print(json.dumps(data["openers"], ensure_ascii=False))
print(json.dumps(data["starters"], ensure_ascii=False))
