import { useEffect, useState } from "react";
import { itemsOf, setDay, setMeta, useNoor } from "../store";
import { Arabic, Ic, Ring, Sheet, of, t, getLang } from "../ui";
import { PRAYERS, addDays, dayNumber, fastingDay, hijri, keyOf, nawawi, nextPrayer, prayerTimes, surah, timeText, todayKey, until, type Hadith, type Prayer } from "../lib";
import { adhkarDone } from "./Dhikr";
import { uid } from "../lib";
import type { Day } from "../types";
import { hadithOfTheDay, type Hadeeth } from "../sources";
import { HCredit } from "./Learn";

/** Short ayahs for the start of the day; the text is read from the Quran itself. */
const DAILY_AYAHS: [number, number][] = [[2, 152], [2, 186], [13, 28], [39, 53], [94, 5], [65, 3], [3, 139], [2, 286], [29, 69], [40, 60], [20, 114], [8, 2], [16, 128], [33, 41], [57, 4], [11, 88], [50, 16], [64, 11], [3, 200], [6, 162]];
export const short = (s: string, n: number) => (s.length > n ? s.slice(0, n).replace(/\s\S*$/, "") + "…" : s);
export const PRAYER_NAMES: Record<Prayer | "sunrise", string> = { fajr: "Fajr", sunrise: "Sunrise", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha" };

export function useClock(every = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setNow(new Date()), every); return () => clearInterval(i); }, [every]);
  return now;
}

export default function Today() {
  const { state } = useNoor();
  const s = state.settings;
  const lang = getLang();
  const now = useClock();
  const id = todayKey();
  const day: Day = state.days[id] ?? { id };
  const next = nextPrayer(s, now);
  const left = until(next.at, now);
  const times = prayerTimes(s, now);
  const prayed = PRAYERS.filter((p) => day.prayers?.[p] && day.prayers[p] !== "missed").length;
  const dhikr = Object.values(day.tasbih ?? {}).reduce((a, b) => a + b, 0);
  const pages = day.quranPages ?? 0;
  const fd = fastingDay(now, s.hijriAdjust);
  const [ayah, setAyah] = useState<{ ar: string; en: string; ref: string }>();
  const [hadith, setHadith] = useState<Hadith>();
  const [he, setHe] = useState<Hadeeth>();
  const hl = s.hadithLang || "en";
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState("");
  const hour = now.getHours();
  const greet = hour < 12 ? t("Good morning") : hour < 17 ? t("Good afternoon") : t("Good evening");
  const journalToday = itemsOf(state, "journal").some((j) => j.date === id);

  useEffect(() => {
    const [sn, an] = DAILY_AYAHS[dayNumber() % DAILY_AYAHS.length];
    surah(sn).then((v) => setAyah({ ar: v[an - 1][0], en: v[an - 1][1], ref: `${sn}:${an}` })).catch(() => {});
    nawawi().then((hs) => setHadith(hs[dayNumber() % hs.length])).catch(() => {});
  }, []);
  useEffect(() => { hadithOfTheDay(hl).then(setHe).catch(() => setHe(undefined)); }, [hl]);

  const mark = (p: Prayer) => setDay(id, (d) => ({ prayers: { ...d.prayers, [p]: d.prayers?.[p] ? undefined : "prayed" } }));
  const custom = state.meta.checklist.items ?? [];
  const list: { key: string; label: string; done: boolean; at?: string; onClick: () => void }[] = [
    ...PRAYERS.map((p) => ({ key: p, label: t("{p} prayer", { p: t(PRAYER_NAMES[p]) }), at: timeText(times[p], lang), done: !!day.prayers?.[p] && day.prayers[p] !== "missed", onClick: () => mark(p) })),
    { key: "morning", label: t("Morning adhkar"), done: adhkarDone(day, "morning"), onClick: () => (location.hash = "#/dhikr/morning") },
    { key: "quran", label: t("Read Quran"), done: pages > 0, onClick: () => setDay(id, { quranPages: pages ? 0 : 1 }) },
    { key: "hadith", label: t("Learn one hadith"), done: !!day.hadith, onClick: () => (location.hash = he ? `#/learn/h/${he.id}` : `#/learn/nawawi/${hadith?.n ?? ""}`) },
    { key: "evening", label: t("Evening adhkar"), done: adhkarDone(day, "evening"), onClick: () => (location.hash = "#/dhikr/evening") },
    { key: "reflect", label: t("Reflect and make dua"), done: journalToday || !!day.checks?.reflect, onClick: () => setDay(id, (d) => ({ checks: { ...d.checks, reflect: !d.checks?.reflect } })) },
    ...custom.map((c) => ({ key: c.id, label: c.text, done: !!day.checks?.[c.id], onClick: () => setDay(id, (d) => ({ checks: { ...d.checks, [c.id]: !d.checks?.[c.id] } })) })),
  ];
  // Sort prayers into the day by time; the other items keep their place between them
  const doneCount = list.filter((x) => x.done).length;

  const week = Array.from({ length: 7 }, (_, i) => addDays(now, i - 6));

  return (
    <div className="today fade">
      <section className="hero">
        <div className="hero-text">
          <div className="eyebrow">{greet}{s.name ? `, ${s.name}` : ""}</div>
          <h1>{t("A little every day.")}</h1>
          <p>{t("Every step towards Allah matters. Begin today with intention.")}</p>
          {fd && <span className={`pill ${fd.kind === "eid" || fd.kind === "tashriq" ? "warn" : ""}`}><Ic n="bowl" size={16} /> {t(fd.label)}</span>}
        </div>
        <a className="next-prayer" href="#/prayer">
          <span className="np-label">{t("Next prayer")}</span>
          <b>{t(PRAYER_NAMES[next.name])}</b>
          <span className="np-time">{timeText(next.at, lang)}</span>
          <span className="np-left">{left.h ? t("in {h} h {m} min", left) : t("in {m} min", left)}</span>
          <span className="np-arch" aria-hidden="true" />
        </a>
      </section>

      <section className="stats">
        <div className="stat">
          <Ring value={pages} max={s.quranGoal}><Ic n="book" /></Ring>
          <div><span className="stat-label">{t("Quran")}</span><b>{of(pages, s.quranGoal)}</b><small>{t("Pages today")}</small></div>
          <div className="stepper">
            <button onClick={() => setDay(id, { quranPages: Math.max(0, pages - 1) })} aria-label={t("One page less")}><Ic n="minus" size={16} /></button>
            <button onClick={() => setDay(id, { quranPages: pages + 1 })} aria-label={t("One page more")}><Ic n="plus" size={16} /></button>
          </div>
        </div>
        <a className="stat" href="#/prayer">
          <Ring value={prayed} max={5}><Ic n="mosque" /></Ring>
          <div><span className="stat-label">{t("Prayers")}</span><b>{of(prayed, 5)}</b><small>{t("Daily prayers")}</small></div>
        </a>
        <a className="stat" href="#/dhikr">
          <Ring value={dhikr} max={s.dhikrGoal}><Ic n="beads" /></Ring>
          <div><span className="stat-label">{t("Dhikr")}</span><b>{dhikr}</b><small>{t("Today's count")}</small></div>
        </a>
        <a className="stat" href="#/journal">
          <Ring value={journalToday ? 1 : 0} max={1}><Ic n="feather" /></Ring>
          <div><span className="stat-label">{t("Reflection")}</span><b>{journalToday ? t("Written") : t("Today")}</b><small>{journalToday ? t("Read it again") : t("Write your thoughts")}</small></div>
        </a>
      </section>

      <div className="today-grid">
        <section className="card checklist">
          <div className="card-head">
            <h2>{t("My daily checklist")}</h2>
            <span className="muted">{of(doneCount, list.length)}</span>
          </div>
          <ul>
            {list.map((x) => (
              <li key={x.key}>
                <button className={`check-row ${x.done ? "done" : ""}`} onClick={x.onClick}>
                  <span className="tick">{x.done && <Ic n="check" size={15} />}</span>
                  <span className="check-label">{x.label}</span>
                  {x.at && <span className="muted small">{x.at}</span>}
                </button>
              </li>
            ))}
          </ul>
          <button className="link-btn" onClick={() => setAdding(true)}><Ic n="plus" size={16} /> {t("Add your own")}</button>
        </section>

        <div className="today-side">
          {ayah && (
            <a className="card ayah-card" href={`#/quran/${ayah.ref.replace(":", "/")}`}>
              <div className="eyebrow">{t("Ayah of the day")}</div>
              <Arabic>{ayah.ar}</Arabic>
              {lang !== "ar" && <p className="ayah-en">“{ayah.en}”</p>}
              <span className="ref">{t("Quran")} {ayah.ref}</span>
            </a>
          )}
          {he ? (
            <a className="card hadith-card" href={`#/learn/h/${he.id}`}>
              <div className="eyebrow">{t("Hadith of the day")}</div>
              <p className={`hadith-en ${hl === "am" ? "amharic" : hl === "ar" ? "arabic-ui" : ""}`} dir={hl === "ar" ? "rtl" : "ltr"}>{short(he.hadeeth, 260)}</p>
              <HCredit h={he} lang={hl} plain />
            </a>
          ) : hadith && (
            <a className="card hadith-card" href={`#/learn/nawawi/${hadith.n}`}>
              <div className="eyebrow">{t("Hadith of the day")}</div>
              <p className={lang === "ar" ? "hadith-en arabic-ui" : "hadith-en"}>{short(lang === "ar" ? hadith.ar : hadith.en, 240)}</p>
              <span className="ref">{t("An-Nawawi's Forty, no. {n}", { n: hadith.n })} <Ic n="arrow" size={14} /></span>
            </a>
          )}
          <section className="card week">
            <div className="card-head"><h2>{t("This week")}</h2><a className="muted small" href="#/prayer">{t("Prayers")}</a></div>
            <div className="week-row">
              {week.map((d) => {
                const k = keyOf(d);
                const dd = state.days[k];
                const n = PRAYERS.filter((p) => dd?.prayers?.[p] && dd.prayers[p] !== "missed").length;
                return (
                  <div key={k} className={`week-day ${k === id ? "on" : ""}`}>
                    <small>{new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en", { weekday: "narrow" }).format(d)}</small>
                    <span className="dots">{PRAYERS.map((p, i) => <i key={p} className={i < n ? "on" : ""} />)}</span>
                    <small className="muted">{hijri(d, s.hijriAdjust).d}</small>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {adding && (
        <Sheet title={t("Add to your daily checklist")} onClose={() => setAdding(false)}>
          <p className="muted">{t("Something you want to do every day, like Duha prayer or giving a little charity.")}</p>
          <input className="input" autoFocus value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder={t("e.g. Read Surah al-Mulk before sleeping")} />
          {custom.length > 0 && (
            <ul className="plain-list">
              {custom.map((c) => (
                <li key={c.id}>{c.text}<button className="icon-btn" aria-label={t("Remove")} onClick={() => setMeta("checklist", { items: custom.filter((x) => x.id !== c.id) })}><Ic n="trash" size={17} /></button></li>
              ))}
            </ul>
          )}
          <div className="row end">
            <button className="btn" onClick={() => setAdding(false)}>{t("Done")}</button>
            <button className="btn primary" disabled={!newItem.trim()} onClick={() => { setMeta("checklist", { items: [...custom, { id: uid("c_"), text: newItem.trim() }] }); setNewItem(""); }}>{t("Add")}</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
