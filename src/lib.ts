import { CalculationMethod, Coordinates, Madhab, PrayerTimes, Qibla } from "adhan";
import type { Settings } from "./types";
import { JUZ } from "./content/adhkar";

/* ── dates ── */
export const pad = (n: number) => String(n).padStart(2, "0");
export const keyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayKey = () => keyOf(new Date());
export const fromKey = (k: string) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const uid = (p = "") => p + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/* ── Hijri (Umm al-Qura, moved by the day offset in settings, since local moon sighting can differ) ── */
const HIJRI_MONTHS_EN = ["Muharram", "Safar", "Rabiʿ al-Awwal", "Rabiʿ al-Thani", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Shaʿban", "Ramadan", "Shawwal", "Dhu al-Qaʿdah", "Dhu al-Hijjah"];
const HIJRI_MONTHS_AR = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
const hf = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric" });
export type Hijri = { d: number; m: number; y: number };
export function hijri(date: Date, adjust = 0): Hijri {
  const parts = hf.formatToParts(addDays(date, adjust));
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { d: g("day"), m: g("month"), y: g("year") || Number(parts.find((p) => (p.type as string) === "relatedYear")?.value) };
}
export const hijriMonth = (m: number, lang: string) => (lang === "ar" ? HIJRI_MONTHS_AR : HIJRI_MONTHS_EN)[m - 1];
export const hijriText = (h: Hijri, lang: string) => (lang === "ar" ? `${h.d} ${hijriMonth(h.m, lang)} ${h.y} هـ` : `${h.d} ${hijriMonth(h.m, lang)} ${h.y} AH`);
export const gregText = (d: Date, lang: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) =>
  new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn" : "en-GB", opts).format(d);

/** The next date (from `from`) when the Hijri month is `month` and day is `day`. */
export function nextHijri(month: number, day: number, adjust = 0, from = new Date()): Date {
  let d = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 12);
  for (let i = 0; i < 400; i++, d = addDays(d, 1)) { const h = hijri(d, adjust); if (h.m === month && h.d === day) return d; }
  return d;
}

/** What kind of fasting day it is in the Sunnah, or that fasting isn't allowed. */
export type DayKind = { kind: "ramadan" | "eid" | "arafah" | "ashura" | "white" | "monthu" | "shawwal" | "tashriq"; label: string };
export function fastingDay(date: Date, adjust = 0): DayKind | undefined {
  const h = hijri(date, adjust);
  const wd = date.getDay();
  if (h.m === 9) return { kind: "ramadan", label: "Ramadan" };
  if ((h.m === 10 && h.d === 1) || (h.m === 12 && h.d === 10)) return { kind: "eid", label: "Eid: no fasting" };
  if (h.m === 12 && h.d >= 11 && h.d <= 13) return { kind: "tashriq", label: "Days of Tashriq: no fasting" };
  if (h.m === 12 && h.d === 9) return { kind: "arafah", label: "Day of ʿArafah" };
  if (h.m === 1 && (h.d === 9 || h.d === 10)) return { kind: "ashura", label: h.d === 10 ? "ʿAshura" : "Tasuʿa (9 Muharram)" };
  if (h.d >= 13 && h.d <= 15) return { kind: "white", label: "White days (13–15)" };
  if (wd === 1 || wd === 4) return { kind: "monthu", label: wd === 1 ? "Monday" : "Thursday" };
  if (h.m === 10) return { kind: "shawwal", label: "Six days of Shawwal" };
  return undefined;
}

/* ── prayer times (calculated on this device) ── */
export const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
export type Prayer = (typeof PRAYERS)[number];
export const METHODS: Record<string, string> = {
  MuslimWorldLeague: "Muslim World League",
  UmmAlQura: "Umm al-Qura (Makkah)",
  Egyptian: "Egyptian General Authority",
  Karachi: "University of Karachi",
  NorthAmerica: "ISNA (North America)",
  Dubai: "Dubai",
  Qatar: "Qatar",
  Kuwait: "Kuwait",
  Turkey: "Diyanet (Turkey)",
  MoonsightingCommittee: "Moonsighting Committee",
};
export function prayerTimes(s: Settings, date = new Date()) {
  const fn = (CalculationMethod as unknown as Record<string, () => ReturnType<typeof CalculationMethod.MuslimWorldLeague>>)[s.method] ?? CalculationMethod.MuslimWorldLeague;
  const p = fn();
  p.madhab = s.madhab === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  const t = new PrayerTimes(new Coordinates(s.lat, s.lng), date, p);
  return { fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha };
}
export const qibla = (s: Settings) => Qibla(new Coordinates(s.lat, s.lng));
export const timeText = (d: Date, lang: string) => new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn" : "en-GB", { hour: "2-digit", minute: "2-digit" }).format(d);
/** The next prayer from now, looking into tomorrow after Isha. */
export function nextPrayer(s: Settings, now = new Date()): { name: Prayer; at: Date } {
  const t = prayerTimes(s, now);
  for (const p of PRAYERS) if (t[p] > now) return { name: p, at: t[p] };
  return { name: "fajr", at: prayerTimes(s, addDays(now, 1)).fajr };
}
export const until = (at: Date, now = new Date()) => {
  const m = Math.max(0, Math.round((at.getTime() - now.getTime()) / 60000));
  return { h: Math.floor(m / 60), m: m % 60 };
};

export const CITIES: { name: string; ar: string; lat: number; lng: number }[] = [
  { name: "Addis Ababa", ar: "أديس أبابا", lat: 9.0301, lng: 38.7400 },
  { name: "Dire Dawa", ar: "دير داوا", lat: 9.6009, lng: 41.8501 },
  { name: "Harar", ar: "هرر", lat: 9.3126, lng: 42.1227 },
  { name: "Jimma", ar: "جيما", lat: 7.6739, lng: 36.8344 },
  { name: "Dessie", ar: "ديسي", lat: 11.1333, lng: 39.6333 },
  { name: "Hawassa", ar: "هواسا", lat: 7.0621, lng: 38.4764 },
  { name: "Makkah", ar: "مكة المكرمة", lat: 21.4225, lng: 39.8262 },
  { name: "Madinah", ar: "المدينة المنورة", lat: 24.4672, lng: 39.6111 },
];

/* ── Quran text (in public/quran, from quran-json: Uthmani text + Saheeh International) ── */
export type Surah = { id: number; name: string; en: string; meaning: string; type: string; ayahs: number };
export type Ayah = [ar: string, en: string, tr: string];
let index: Promise<Surah[]> | undefined;
const chapters = new Map<number, Promise<Ayah[]>>();
export const surahs = () => (index ??= fetch("/quran/index.json").then((r) => r.json()));
export function surah(n: number) {
  if (!chapters.has(n)) chapters.set(n, fetch(`/quran/${n}.json`).then((r) => { if (!r.ok) throw new Error("not found"); return r.json(); }));
  return chapters.get(n)!;
}
/** Ayahs before surah s, ayah a (to place a reading position in the whole Quran). */
export const TOTAL_AYAHS = 6236;
export const AYAH_COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
export const ayahIndex = (s: number, a: number) => AYAH_COUNTS.slice(0, s - 1).reduce((x, y) => x + y, 0) + a - 1;
export const juzOf = (s: number, a: number) => { let j = 1; JUZ.forEach(([js, ja], i) => { if (s > js || (s === js && a >= ja)) j = i + 1; }); return j; };

/* ── hadith (an-Nawawi's Forty) ── */
export type Hadith = { n: number; ar: string; en: string; by: string };
let hadiths: Promise<Hadith[]> | undefined;
export const nawawi = () => (hadiths ??= fetch("/hadith/nawawi.json").then((r) => r.json()));
/** The same hadith all day, a new one each day. */
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
