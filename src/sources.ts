// Content from QuranEnc.com (translations of the meanings of the Quran) and HadeethEnc.com (translated and explained hadiths),
// by the IslamHouse.com team (Islamic Content Service Association in Languages). Free to use with the source named,
// the text unchanged, and the grade, attribution and translation version shown with it.
// Answers are kept on the device, so what you have opened also works without internet.

const QURANENC = "https://quranenc.com/api/v1";
const HADEETHENC = "https://hadeethenc.com/api/v1";
const CACHE = "noor-islamhouse-v1";
const DAY = 86400000;

/** Fetch JSON, keep it on the device, and use the kept copy when it is fresh or when there is no connection. */
async function ask<T>(url: string, maxAge = DAY): Promise<T> {
  let box: Cache | undefined;
  try { box = await caches.open(CACHE); } catch { /* no Cache API */ }
  const kept = await box?.match(url);
  const at = Number(kept?.headers.get("x-noor-at") ?? 0);
  if (kept && Date.now() - at < maxAge) return kept.clone().json();
  try {
    const r = await fetch(url);
    if (r.status === 204) return [] as unknown as T;
    if (!r.ok) throw new Error(`${r.status}`);
    const body = await r.text();
    if (!body.trim()) return [] as unknown as T;
    box?.put(url, new Response(body, { headers: { "content-type": "application/json", "x-noor-at": String(Date.now()) } })).catch(() => {});
    return JSON.parse(body);
  } catch (e) {
    if (kept) return kept.json();
    throw e;
  }
}

/* ── QuranEnc ── */
export type QTranslation = { key: string; title: string; language_iso_code: string; version: string; direction: "ltr" | "rtl"; description?: string; last_update?: number };
export type QAya = { sura: string; aya: string; translation: string; footnotes: string | null };
/** The languages offered in NOOR: English, Amharic, and Arabic (tafsir). */
export const QURAN_LANGS = [
  { code: "en", label: "English" },
  { code: "am", label: "አማርኛ · Amharic" },
  { code: "ar", label: "العربية · Tafsir" },
];
export async function quranTranslations(): Promise<QTranslation[]> {
  const lists = await Promise.all(QURAN_LANGS.map((l) => ask<{ translations: QTranslation[] }>(`${QURANENC}/translations/list/${l.code}?localization=en`, 7 * DAY).then((x) => x.translations ?? []).catch(() => [])));
  return lists.flat();
}
export const quranSura = (key: string, sura: number) => ask<{ result: QAya[] }>(`${QURANENC}/translation/sura/${encodeURIComponent(key)}/${sura}`).then((x) => x.result);
/** The bundled translation (works offline). */
export const BUNDLED = "saheeh_bundled";

/* ── HadeethEnc ── */
export type HCategory = { id: string; title: string; hadeeths_count: string; parent_id: string | null };
export type HSummary = { id: string; title: string; translations: string[] };
export type HPage = { data: HSummary[]; meta: { current_page: string | number; last_page: number; total_items: number } };
export type Hadeeth = {
  id: string; title: string; hadeeth: string; hadeeth_intro?: string; attribution: string; grade: string; explanation: string; hints: string[];
  categories: string[]; translations: string[]; words_meanings?: { word: string; meaning: string }[]; reference?: string;
  hadeeth_ar?: string; explanation_ar?: string; hints_ar?: string[]; attribution_ar?: string; grade_ar?: string;
};
export const HADITH_LANGS = [
  { code: "en", label: "English" },
  { code: "am", label: "አማርኛ" },
  { code: "ar", label: "العربية" },
];
export const hadithRoots = (lang: string) => ask<HCategory[]>(`${HADEETHENC}/categories/roots?language=${lang}`, 7 * DAY);
export const hadithCategories = (lang: string) => ask<HCategory[]>(`${HADEETHENC}/categories/list?language=${lang}`, 7 * DAY);
export const hadithList = (lang: string, cat: string, page = 1, per = 20) => ask<HPage>(`${HADEETHENC}/hadeeths/list?language=${lang}&category_id=${cat}&page=${page}&per_page=${per}`);
export const hadithOne = (lang: string, id: string) => ask<Hadeeth>(`${HADEETHENC}/hadeeths/one?language=${lang}&id=${id}`, 7 * DAY);
export const hadithSearch = (lang: string, phrase: string) => ask<{ id: string; title: string; hadith_text: string }[]>(`${HADEETHENC}/hadeeths/search?language=${lang}&phrase=${encodeURIComponent(phrase)}`);
export const hadithLink = (lang: string, id: string) => `https://hadeethenc.com/${lang}/browse/hadith/${id}`;

/** One hadith a day from HadeethEnc ("Virtues and Manners", topic 5), the same all day. */
export async function hadithOfTheDay(lang: string): Promise<Hadeeth> {
  const day = Math.floor(Date.now() / DAY);
  const key = `noor:hotd:${lang}`;
  try { const s = JSON.parse(localStorage.getItem(key) ?? "null"); if (s?.day === day) return s.h; } catch { /* none */ }
  const first = await hadithList(lang, "5", 1, 1);
  const total = Number(first.meta.total_items) || 1;
  const page = await hadithList(lang, "5", (day % total) + 1, 1);
  const h = await hadithOne(lang, page.data[0].id);
  try { localStorage.setItem(key, JSON.stringify({ day, h })); } catch { /* full */ }
  return h;
}

export const RTL_LANGS = new Set(["ar"]);
