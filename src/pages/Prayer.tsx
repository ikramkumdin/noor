import { useState } from "react";
import { setDay, useNoor } from "../store";
import { Ic, PageHead, t, getLang } from "../ui";
import { PRAYERS, addDays, fromKey, gregText, hijri, hijriText, keyOf, nextPrayer, prayerTimes, qibla, timeText, todayKey } from "../lib";
import { SUNNAH, type PrayerMark, type Sunnah } from "../types";
import { PRAYER_NAMES, useClock } from "./Today";

const MARKS: { id: PrayerMark; label: string }[] = [
  { id: "prayed", label: "Prayed" },
  { id: "jamaah", label: "In jamaah" },
  { id: "late", label: "Late" },
  { id: "missed", label: "Missed" },
];
const SUNNAH_LABEL: Record<Sunnah, string> = {
  fajr2: "2 before Fajr", dhuhrBefore: "4 before Dhuhr", dhuhrAfter: "2 after Dhuhr", maghrib2: "2 after Maghrib",
  isha2: "2 after Isha", witr: "Witr", duha: "Duha", tahajjud: "Tahajjud",
};

export default function PrayerPage() {
  const { state } = useNoor();
  const s = state.settings;
  const lang = getLang();
  const now = useClock();
  const [id, setId] = useState(todayKey());
  const date = fromKey(id);
  const day = state.days[id] ?? { id };
  const times = prayerTimes(s, date);
  const next = id === todayKey() ? nextPrayer(s, now).name : undefined;
  const isToday = id === todayKey();

  // the last 30 days
  const last = Array.from({ length: 30 }, (_, i) => state.days[keyOf(addDays(now, -i))]);
  const all = last.flatMap((d) => PRAYERS.map((p) => d?.prayers?.[p]));
  const prayed = all.filter((m) => m && m !== "missed").length;
  const jamaah = all.filter((m) => m === "jamaah").length;
  const onTime = all.filter((m) => m === "prayed" || m === "jamaah").length;
  const sunnahDone = last.reduce((n, d) => n + Object.values(d?.sunnah ?? {}).filter(Boolean).length, 0);
  const deg = Math.round(qibla(s));

  return (
    <div className="fade">
      <PageHead eyebrow={t("Prayer")} title={t("Your salah")} sub={t("Prayer times for {city}, worked out on this device.", { city: s.city })}>
        <a className="btn" href="#/settings"><Ic n="gear" size={17} /> {t("Location and method")}</a>
      </PageHead>

      <div className="date-nav">
        <button className="icon-btn" onClick={() => setId(keyOf(addDays(date, -1)))} aria-label={t("Day before")}><Ic n="back" className="flip" /></button>
        <div><b>{isToday ? t("Today") : gregText(date, lang)}</b><small>{hijriText(hijri(date, s.hijriAdjust), lang)}</small></div>
        <button className="icon-btn" disabled={isToday} onClick={() => setId(keyOf(addDays(date, 1)))} aria-label={t("Next day")}><Ic n="arrow" className="flip" /></button>
      </div>

      <section className="card prayers">
        {(["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"] as const).map((p) => {
          if (p === "sunrise") return <div key={p} className="prayer-row sunrise"><Ic n="sun" size={18} /><span>{t("Sunrise")}</span><span className="p-time">{timeText(times.sunrise, lang)}</span></div>;
          const m = day.prayers?.[p];
          return (
            <div key={p} className={`prayer-row ${next === p ? "next" : ""} ${m ? "marked" : ""}`}>
              <span className={`p-dot ${m ?? ""}`}>{m && m !== "missed" ? <Ic n="check" size={14} /> : null}</span>
              <div className="p-name"><b>{t(PRAYER_NAMES[p])}</b>{next === p && <small>{t("Next")}</small>}</div>
              <span className="p-time">{timeText(times[p], lang)}</span>
              <div className="seg">
                {MARKS.map((x) => (
                  <button key={x.id} className={m === x.id ? `on ${x.id}` : ""} onClick={() => setDay(id, (d) => ({ prayers: { ...d.prayers, [p]: d.prayers?.[p] === x.id ? undefined : x.id } }))}>{t(x.label)}</button>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <div className="two">
        <section className="card">
          <div className="card-head"><h2>{t("Sunnah and night prayers")}</h2></div>
          <div className="chips">
            {SUNNAH.map((k) => (
              <button key={k} className={`chip ${day.sunnah?.[k] ? "on" : ""}`} onClick={() => setDay(id, (d) => ({ sunnah: { ...d.sunnah, [k]: !d.sunnah?.[k] } }))}>
                {day.sunnah?.[k] && <Ic n="check" size={14} />} {t(SUNNAH_LABEL[k])}
              </button>
            ))}
          </div>
          <p className="muted small">{t("The Prophet ﷺ said: whoever prays twelve rakʿahs in a day and night, a house is built for him in Paradise. (Muslim 728)")}</p>
        </section>
        <section className="card">
          <div className="card-head"><h2>{t("Last 30 days")}</h2></div>
          <div className="mini-stats">
            <div><b>{prayed}</b><small>{t("of {n} prayers", { n: 150 })}</small></div>
            <div><b>{onTime}</b><small>{t("on time")}</small></div>
            <div><b>{jamaah}</b><small>{t("in jamaah")}</small></div>
            <div><b>{sunnahDone}</b><small>{t("sunnah prayers")}</small></div>
          </div>
          <div className="qibla">
            <span className="qibla-dial" aria-hidden="true"><span style={{ transform: `rotate(${deg}deg)` }}><Ic n="kaaba" size={16} /></span></span>
            <div><b>{t("Qibla")}: {deg}°</b><small>{t("from north, turning clockwise")}</small></div>
          </div>
        </section>
      </div>
    </div>
  );
}
