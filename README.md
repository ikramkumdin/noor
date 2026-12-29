# NOOR · نور

[![Quran translations: QuranEnc.com](https://islamhouse-api.github.io/multilingual-quran-hadith-islamic-content-database-api-hub/assets/badges/quranenc.svg)](https://quranenc.com) [![Hadith: HadeethEnc.com](https://islamhouse-api.github.io/multilingual-quran-hadith-islamic-content-database-api-hub/assets/badges/hadeethenc.svg)](https://hadeethenc.com) [![Content: IslamHouse.com](https://islamhouse-api.github.io/multilingual-quran-hadith-islamic-content-database-api-hub/assets/badges/islamhouse.svg)](https://islamhouse.com)

*Come closer to the light.* A personal companion for Islamic growth: prayer, Quran, dhikr, fasting, hifz, hadith, books, journal, duas, Ramadan and Umrah. English and Arabic.

- Prayer times are worked out on the device (adhan library; method and Asr setting in Settings).
## Sources and credits

- **Translations of the meanings of the Quran: [QuranEnc.com](https://quranenc.com)** (The Noble Qur'an Encyclopedia), English, Amharic and Arabic tafsir, read from the QuranEnc API. Each one is shown with its title and version number, unchanged.
- **Hadiths, their translations and explanations: [HadeethEnc.com](https://hadeethenc.com)** (Encyclopedia of Translated Prophetic Hadiths), in English, Amharic and Arabic, read from the HadeethEnc API. Each hadith is shown with its grade and who reported it, unchanged.
- QuranEnc.com, HadeethEnc.com and [IslamHouse.com](https://islamhouse.com) are by the IslamHouse.com team (Islamic Content Service Association in Languages), who share them free of charge ([usage policy](https://github.com/IslamHouse-API/multilingual-quran-hadith-islamic-content-database-api-hub)). They did not review or produce NOOR. Scholarly or language notes about their texts go to them, not here.
- Built-in, offline: the Uthmani Quran text from The Noble Qur'an Encyclopedia and the Saheeh International English (tanzil.net), via `quran-json` (CC BY 4.0); an-Nawawi's Forty, Arabic and English, via `@kazishariar/nawawi-40-hadith-data` (CC BY 4.0).
- Adhkar: each one shows where it is narrated (src/content/adhkar.ts).
- Everything is kept on the device; with Google sign-in it syncs to Firestore (same Firebase project as MIZAN and Lifolio): `users/{uid}/noor_days`, `noor_items`, `noor_meta`. The Umrah savings goal goes into the shared wishlist (`users/{uid}/wishes`).

## Run
```
npm install
npm run dev
```
`npm run build` copies the Quran and hadith texts into `public/` first.

## Vercel
Add the same `VITE_FIREBASE_*` environment variables as MIZAN, and add the NOOR domain to Firebase Authentication → Authorized domains.
