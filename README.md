# NOOR · نور

*Come closer to the light.* A personal companion for Islamic growth: prayer, Quran, dhikr, fasting, hifz, hadith, books, journal, duas, Ramadan and Umrah. English and Arabic.

- Prayer times are worked out on the device (adhan library; method and Asr setting in Settings).
- Quran: Uthmani text (The Noble Qur'an Encyclopedia) and Saheeh International English (tanzil.net), via `quran-json` (CC BY 4.0).
- Hadith: an-Nawawi's Forty, Arabic and English, via `@kazishariar/nawawi-40-hadith-data` (CC BY 4.0).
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
