import { setDay, useNoor } from "../store";
import { Ic, PageHead, Ring, of, t, getLang } from "../ui";
import { addDays, gregText, hijri, keyOf, nextHijri, prayerTimes, timeText, todayKey } from "../lib";

export default function Ramadan() {
  const { state } = useNoor();
  const s = state.settings;
  const lang = getLang();
  const today = new Date();
  const h = hijri(today, s.hijriAdjust);
  const inRamadan = h.m === 9;
  // the Ramadan shown: this one, or the next
  const start = inRamadan ? addDays(today, -(h.d - 1)) : nextHijri(9, 1, s.hijriAdjust, today);
  const days = Array.from({ length: 30 }, (_, i) => addDays(start, i)).filter((d) => hijri(d, s.hijriAdjust).m === 9);
  const ry = hijri(start, s.hijriAdjust).y;
  const left = Math.ceil((start.getTime() - today.getTime()) / 86400000);
  const recs = days.map((d) => state.days[keyOf(d)]);
  const fasted = recs.filter((r) => r?.fast).length;
  const taraweeh = recs.filter((r) => r?.taraweeh).length;
  const juz = recs.reduce((n, r) => n + (r?.juz ?? 0), 0);
  const charity = recs.filter((r) => r?.charity).length;
  const tk = todayKey();
  const tday = state.days[tk];
  const times = prayerTimes(s, today);

  return (
    <div className="fade">
      <PageHead eyebrow={t("Ramadan {y}", { y: ry })} title={inRamadan ? t("Day {d} of Ramadan", { d: h.d }) : t("Ramadan is coming")} sub={inRamadan ? t("May Allah accept your fasting and your prayers.") : t("About {n} days to go, starting around {date}. Begin preparing now.", { n: left, date: gregText(start, lang, { day: "numeric", month: "long", year: "numeric" }) })} />

      {inRamadan && (
        <section className="card ramadan-today">
          <div className="rt-times">
            <div><small>{t("Suhoor ends (Fajr)")}</small><b>{timeText(times.fajr, lang)}</b></div>
            <div><small>{t("Iftar (Maghrib)")}</small><b>{timeText(times.maghrib, lang)}</b></div>
          </div>
          <div className="chips">
            <button className={`chip ${tday?.fast ? "on" : ""}`} onClick={() => setDay(tk, { fast: tday?.fast ? "" : "ramadan" })}><Ic n="bowl" size={15} /> {t("Fasting today")}</button>
            <button className={`chip ${tday?.taraweeh ? "on" : ""}`} onClick={() => setDay(tk, { taraweeh: !tday?.taraweeh })}><Ic n="mosque" size={15} /> {t("Taraweeh")}</button>
            <button className={`chip ${tday?.charity ? "on" : ""}`} onClick={() => setDay(tk, { charity: !tday?.charity })}><Ic n="heart" size={15} /> {t("Gave charity")}</button>
            <span className="stepper labeled"><span>{t("Juz read: {n}", { n: tday?.juz ?? 0 })}</span>
              <button onClick={() => setDay(tk, { juz: Math.max(0, (tday?.juz ?? 0) - 1) })} aria-label={t("Less")}><Ic n="minus" size={15} /></button>
              <button onClick={() => setDay(tk, { juz: (tday?.juz ?? 0) + 1 })} aria-label={t("More")}><Ic n="plus" size={15} /></button>
            </span>
          </div>
        </section>
      )}

      <section className="stats">
        <div className="stat"><Ring value={fasted} max={days.length}><Ic n="bowl" /></Ring><div><span className="stat-label">{t("Fasts")}</span><b>{of(fasted, days.length)}</b></div></div>
        <div className="stat"><Ring value={taraweeh} max={days.length}><Ic n="mosque" /></Ring><div><span className="stat-label">{t("Taraweeh")}</span><b>{of(taraweeh, days.length)}</b></div></div>
        <div className="stat"><Ring value={juz} max={30}><Ic n="book" /></Ring><div><span className="stat-label">{t("Quran")}</span><b>{t("{n} of 30 juz", { n: juz })}</b></div></div>
        <div className="stat"><Ring value={charity} max={days.length}><Ic n="heart" /></Ring><div><span className="stat-label">{t("Charity")}</span><b>{t("{n} days", { n: charity })}</b></div></div>
      </section>

      <section className="card">
        <div className="card-head"><h2>{t("Thirty days")}</h2><small className="muted">{t("Seek Laylat al-Qadr in the odd nights of the last ten. (al-Bukhari 2017)")}</small></div>
        <div className="ram-grid">
          {days.map((d, i) => {
            const k = keyOf(d);
            const r = state.days[k];
            const future = k > tk;
            const odd = i >= 20 && (i + 1) % 2 === 1;
            return (
              <div key={k} className={`ram-day ${k === tk ? "today" : ""} ${future ? "future" : ""} ${i >= 20 ? "last10" : ""}`}>
                <b>{i + 1}</b>
                <small>{gregText(d, lang, { day: "numeric", month: "short" })}</small>
                <span className="ram-marks">
                  <button disabled={future} className={r?.fast ? "on" : ""} onClick={() => setDay(k, { fast: r?.fast ? "" : "ramadan" })} title={t("Fasted")}><Ic n="bowl" size={14} /></button>
                  <button disabled={future} className={r?.taraweeh ? "on" : ""} onClick={() => setDay(k, { taraweeh: !r?.taraweeh })} title={t("Taraweeh")}><Ic n="mosque" size={14} /></button>
                </span>
                {odd && <i className="qadr" title={t("An odd night of the last ten")}><Ic n="star" size={12} /></i>}
              </div>
            );
          })}
        </div>
      </section>

      {!inRamadan && (
        <section className="card">
          <div className="card-head"><h2>{t("Get ready")}</h2></div>
          <ul className="plain-list ticks">
            <li>{t("Make up any fasts you owe from last Ramadan.")}</li>
            <li>{t("Build the Quran habit now: set a daily goal on the Quran page.")}</li>
            <li>{t("Fast some Mondays and Thursdays in Shaʿban to prepare your body.")}</li>
            <li>{t("Write the duas you want to make in Ramadan on the Duas page.")}</li>
            <li>{t("Plan your charity and your Zakat al-Fitr.")}</li>
          </ul>
        </section>
      )}
    </div>
  );
}
