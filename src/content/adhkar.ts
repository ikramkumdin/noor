// Morning and evening adhkar. Each has its source; Quran passages are read from the Quran text itself.
// The English lines are plain meanings, not word-for-word translations.

export type Dhikr = {
  id: string;
  when: "morning" | "evening" | "both";
  times: number;
  /** Arabic text. For the evening, `arEvening` replaces it when the wording changes. */
  ar?: string;
  arEvening?: string;
  /** Quran passages, read from the Quran text: [surah, fromAyah, toAyah] */
  quran?: [number, number, number][];
  en: string;
  enEvening?: string;
  ref: string;
  why?: string;
};

export const ADHKAR: Dhikr[] = [
  {
    id: "kursi", when: "both", times: 1, quran: [[2, 255, 255]],
    en: "Ayat al-Kursi, the Verse of the Throne.",
    ref: "Quran 2:255",
  },
  {
    id: "quls", when: "both", times: 3, quran: [[112, 1, 4], [113, 1, 5], [114, 1, 6]],
    en: "Surahs al-Ikhlas, al-Falaq and an-Nas, three times each.",
    ref: "Abu Dawud 5082 · at-Tirmidhi 3575",
    why: "They will suffice you against everything.",
  },
  {
    id: "asbahna", when: "both", times: 1,
    ar: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
    arEvening: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
    en: "We have reached the morning and the dominion belongs to Allah. Praise be to Allah; none is worthy of worship but Allah alone. My Lord, I ask You for the good of this day and what follows it, and I seek refuge in You from its evil, from laziness, from the misery of old age, and from punishment in the Fire and in the grave.",
    enEvening: "We have reached the evening and the dominion belongs to Allah. Praise be to Allah; none is worthy of worship but Allah alone. My Lord, I ask You for the good of this night and what follows it, and I seek refuge in You from its evil, from laziness, from the misery of old age, and from punishment in the Fire and in the grave.",
    ref: "Muslim 2723",
  },
  {
    id: "bika", when: "both", times: 1,
    ar: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
    arEvening: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
    en: "O Allah, by You we enter the morning and by You the evening, by You we live and die, and to You is the resurrection.",
    enEvening: "O Allah, by You we enter the evening and by You the morning, by You we live and die, and to You is the final return.",
    ref: "at-Tirmidhi 3391 · Abu Dawud 5068",
  },
  {
    id: "sayyid", when: "both", times: 1,
    ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    en: "The best way of asking forgiveness (Sayyid al-Istighfar): O Allah, You are my Lord, none is worthy of worship but You. You created me and I am Your servant, and I keep Your covenant as best I can. I seek refuge in You from the evil I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.",
    ref: "al-Bukhari 6306",
    why: "Whoever says it with certainty and dies that day or night is among the people of Paradise.",
  },
  {
    id: "bismillah", when: "both", times: 3,
    ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    en: "In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, the All-Knowing.",
    ref: "Abu Dawud 5088 · at-Tirmidhi 3388",
  },
  {
    id: "radeetu", when: "both", times: 3,
    ar: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    en: "I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad ﷺ as my Prophet.",
    ref: "Abu Dawud 5072",
  },
  {
    id: "hasbi", when: "both", times: 7,
    ar: "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
    en: "Allah is sufficient for me; none is worthy of worship but Him. In Him I put my trust, and He is the Lord of the Mighty Throne.",
    ref: "Abu Dawud 5081 · Quran 9:129",
  },
  {
    id: "kalimat", when: "evening", times: 3,
    ar: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    en: "I seek refuge in the perfect words of Allah from the evil of what He has created.",
    ref: "Muslim 2709",
  },
  {
    id: "subhan100", when: "both", times: 100,
    ar: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    en: "Glory be to Allah and praise be to Him.",
    ref: "Muslim 2692",
    why: "No one brings anything better on the Day of Resurrection, except someone who said the same or more.",
  },
  {
    id: "tahlil", when: "morning", times: 100,
    ar: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    en: "None is worthy of worship but Allah alone, with no partner. His is the dominion and His is the praise, and He is able to do all things. (100 times in the day)",
    ref: "al-Bukhari 6403 · Muslim 2691",
  },
  {
    id: "istighfar", when: "morning", times: 100,
    ar: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
    en: "I seek Allah's forgiveness and turn to Him in repentance. (100 times in the day)",
    ref: "Muslim 2702 · al-Bukhari 6307",
  },
];

/** Presets for the tasbih counter. */
export const TASBIH = [
  { id: "subhanallah", ar: "سُبْحَانَ اللَّهِ", en: "SubhanAllah", meaning: "Glory be to Allah", goal: 33 },
  { id: "alhamdulillah", ar: "الْحَمْدُ لِلَّهِ", en: "Alhamdulillah", meaning: "Praise be to Allah", goal: 33 },
  { id: "allahuakbar", ar: "اللَّهُ أَكْبَرُ", en: "Allahu Akbar", meaning: "Allah is the Greatest", goal: 34 },
  { id: "tahlil", ar: "لَا إِلَهَ إِلَّا اللَّهُ", en: "La ilaha illallah", meaning: "None is worthy of worship but Allah", goal: 100 },
  { id: "istighfar", ar: "أَسْتَغْفِرُ اللَّهَ", en: "Astaghfirullah", meaning: "I seek Allah's forgiveness", goal: 100 },
  { id: "salawat", ar: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ", en: "Salawat", meaning: "O Allah, send blessings upon Muhammad ﷺ", goal: 100 },
];
export const AFTER_PRAYER_REF = "Muslim 597: SubhanAllah 33, Alhamdulillah 33, Allahu Akbar 33, then la ilaha illallah… once to make 100.";

/** Duas from the Quran: the text is read from the Quran itself. */
export const QURAN_DUAS: { s: number; from: number; to: number; topic: string }[] = [
  { s: 1, from: 1, to: 7, topic: "Al-Fatihah" },
  { s: 2, from: 201, to: 201, topic: "Good in this world and the next" },
  { s: 2, from: 286, to: 286, topic: "Do not burden us" },
  { s: 3, from: 8, to: 8, topic: "Keep our hearts firm" },
  { s: 7, from: 23, to: 23, topic: "Forgiveness" },
  { s: 14, from: 40, to: 41, topic: "Prayer, family and parents" },
  { s: 17, from: 24, to: 24, topic: "For parents" },
  { s: 18, from: 10, to: 10, topic: "Mercy and right guidance" },
  { s: 20, from: 25, to: 28, topic: "Ease and clear speech" },
  { s: 20, from: 114, to: 114, topic: "Increase in knowledge" },
  { s: 21, from: 87, to: 87, topic: "In distress (Yunus)" },
  { s: 25, from: 74, to: 74, topic: "Spouses and children" },
  { s: 28, from: 24, to: 24, topic: "In need of good" },
  { s: 59, from: 10, to: 10, topic: "For believers before us" },
  { s: 66, from: 8, to: 8, topic: "Complete our light" },
];

/** Where each juz starts: [surah, ayah] (standard division). */
export const JUZ: [number, number][] = [
  [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41],
  [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
  [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
];

/** Steps of Umrah, for learning before the journey. */
export const UMRAH_STEPS: { t: string; d?: string; ar?: string; ref?: string }[] = [
  { t: "Ihram at the miqat", d: "Make ghusl, wear the ihram, and make the intention for Umrah before passing the miqat. Then say the talbiyah often." },
  { t: "Talbiyah", ar: "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ", ref: "al-Bukhari 1549 · Muslim 1184" },
  { t: "Tawaf", d: "Seven rounds around the Kaʿbah, starting from the Black Stone, with the Kaʿbah on your left." },
  { t: "Two rakʿahs", d: "Pray two rakʿahs behind Maqam Ibrahim if you can, or anywhere in the Haram. Then drink Zamzam." },
  { t: "Saʿi", d: "Seven laps between Safa and Marwah, starting at Safa and ending at Marwah." },
  { t: "Halq or taqsir", d: "Men shave or shorten their hair; women cut a fingertip's length. Your Umrah is complete." },
];
