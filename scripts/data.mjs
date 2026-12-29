// Copies the Quran and hadith texts into public/ so the app can read them offline.
// Quran: Uthmani text (The Noble Qur'an Encyclopedia) + Saheeh International English (tanzil.net), via quran-json (CC BY 4.0).
// Hadith: an-Nawawi's Forty Hadith, Arabic + English, via @kazishariar/nawawi-40-hadith-data (CC BY 4.0).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const q = (p) => JSON.parse(readFileSync(new URL(`../node_modules/quran-json/dist/${p}`, import.meta.url)));
mkdirSync(new URL("../public/quran", import.meta.url), { recursive: true });
mkdirSync(new URL("../public/hadith", import.meta.url), { recursive: true });
const index = [];
for (let n = 1; n <= 114; n++) {
  const c = q(`chapters/en/${n}.json`);
  index.push({ id: c.id, name: c.name, en: c.transliteration, meaning: c.translation, type: c.type, ayahs: c.total_verses });
  writeFileSync(new URL(`../public/quran/${n}.json`, import.meta.url), JSON.stringify(c.verses.map((v) => [v.text, v.translation, v.transliteration])));
}
writeFileSync(new URL("../public/quran/index.json", import.meta.url), JSON.stringify(index));
const h = JSON.parse(readFileSync(new URL("../node_modules/@kazishariar/nawawi-40-hadith-data/data.json", import.meta.url)));
writeFileSync(new URL("../public/hadith/nawawi.json", import.meta.url), JSON.stringify(h.data.map((x, i) => ({ n: i + 1, ar: x.arabic.trim(), en: x.english.trim(), by: x.narrator.trim() }))));
console.log("quran 114 surahs, hadith", h.data.length);
