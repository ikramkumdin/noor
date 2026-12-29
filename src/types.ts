import type { Prayer } from "./lib";

export type Lang = "en" | "ar";
export type Settings = {
  name: string;
  lang: Lang;
  city: string;
  lat: number;
  lng: number;
  method: string;
  madhab: "shafi" | "hanafi";
  hijriAdjust: number;
  quranGoal: number; // pages a day
  khatmDays: number; // finish the Quran in this many days
  dhikrGoal: number;
  quranTr: string; // translation shown in the reader (a QuranEnc key, or the bundled one)
  hadithLang: string; // HadeethEnc language: en, am or ar
  updatedAt?: string;
};
export const DEFAULT_SETTINGS: Settings = {
  name: "", lang: "en", city: "Addis Ababa", lat: 9.0301, lng: 38.74, method: "MuslimWorldLeague", madhab: "shafi",
  hijriAdjust: 0, quranGoal: 4, khatmDays: 150, dhikrGoal: 100, quranTr: "saheeh_bundled", hadithLang: "en",
};

export type PrayerMark = "prayed" | "jamaah" | "late" | "missed";
export const SUNNAH = ["fajr2", "dhuhrBefore", "dhuhrAfter", "maghrib2", "isha2", "witr", "duha", "tahajjud"] as const;
export type Sunnah = (typeof SUNNAH)[number];

/** One day of worship: users/{uid}/noor_days/{YYYY-MM-DD} */
export type Day = {
  id: string; // the date
  prayers?: Partial<Record<Prayer, PrayerMark>>;
  sunnah?: Partial<Record<Sunnah, boolean>>;
  adhkar?: Record<string, number>; // "m:kursi" → count read
  tasbih?: Record<string, number>;
  quranPages?: number;
  quranFrom?: string; // "2:142"
  hadith?: number; // a hadith studied today
  fast?: string; // the kind of fast, or "" for none
  taraweeh?: boolean;
  charity?: boolean;
  juz?: number; // Ramadan: the juz read today
  checks?: Record<string, boolean>; // the custom list on Today
  updatedAt?: string;
};

export type HifzStatus = "learning" | "memorized" | "revise";
export type Item =
  | { id: string; kind: "hifz"; surah: number; from: number; to: number; status: HifzStatus; strength: number; revisedOn?: string; startedOn: string; note?: string; updatedAt?: string }
  | { id: string; kind: "book"; title: string; author?: string; topic?: string; pages?: number; page?: number; status: "want" | "reading" | "done"; notes?: string; finishedOn?: string; updatedAt?: string }
  | { id: string; kind: "journal"; date: string; grateful?: string; reflection?: string; lesson?: string; dua?: string; mood?: string; updatedAt?: string }
  | { id: string; kind: "dua"; title: string; text: string; topic?: string; answered?: boolean; updatedAt?: string }
  | { id: string; kind: "ayah"; surah: number; ayah: number; note?: string; updatedAt?: string }
  | { id: string; kind: "hadithNote"; n: number; src?: "hadeethenc"; learned?: boolean; note?: string; title?: string; updatedAt?: string };
export type ItemOf<K extends Item["kind"]> = Extract<Item, { kind: K }>;

/** Quran reading position and the Umrah plan: users/{uid}/noor_meta/{quran|umrah|ramadan} */
export type QuranMeta = { last?: { s: number; a: number }; khatmStart?: string; khatms?: number; updatedAt?: string };
export type UmrahMeta = {
  checked?: Record<string, boolean>;
  extra?: { id: string; group: string; text: string }[];
  when?: string;
  cost?: number;
  currency?: string;
  wishId?: string; // the savings goal shared with MIZAN and Lifolio
  intentions?: string;
  updatedAt?: string;
};
export type Meta = { quran: QuranMeta; umrah: UmrahMeta; checklist: { items?: { id: string; text: string }[]; updatedAt?: string } };
