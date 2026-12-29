import { useEffect, useState } from "react";
import { setDay, useNoor } from "../store";
import { Arabic, Ic, PageHead, Ring, getLang, of, t } from "../ui";
import { ADHKAR, AFTER_PRAYER_REF, TASBIH, type Dhikr as DhikrT } from "../content/adhkar";
import { surah, todayKey } from "../lib";
import type { Day } from "../types";

const SURAH_NAMES: Record<number, string> = { 112: "Al-Ikhlas · الإخلاص", 113: "Al-Falaq · الفلق", 114: "An-Nas · الناس" };
type When = "morning" | "evening";
const forWhen = (w: When) => ADHKAR.filter((d) => d.when === "both" || d.when === w);
const key = (w: When, id: string) => `${w[0]}:${id}`;
export const adhkarDone = (day: Day, w: When) => forWhen(w).every((d) => (day.adhkar?.[key(w, d.id)] ?? 0) >= d.times);

export default function Dhikr({ tab }: { tab?: string }) {
  const now = new Date().getHours();
  const t0 = tab === "morning" || tab === "evening" || tab === "tasbih" ? tab : "tasbih";
  return (
    <div className="fade">
      <PageHead eyebrow={t("Dhikr")} title={t("Remember Allah")} sub={t("“Verily, in the remembrance of Allah do hearts find rest.” (Quran 13:28)")} />
      <div className="tabs-row">
        <a href="#/dhikr/tasbih" className={t0 === "tasbih" ? "on" : ""}><Ic n="beads" size={18} /> {t("Tasbih")}</a>
        <a href="#/dhikr/morning" className={t0 === "morning" ? "on" : ""}><Ic n="sun" size={18} /> {t("Morning adhkar")}{now < 12 && <i className="dot" />}</a>
        <a href="#/dhikr/evening" className={t0 === "evening" ? "on" : ""}><Ic n="moon" size={18} /> {t("Evening adhkar")}{now >= 15 && <i className="dot" />}</a>
      </div>
      {t0 === "tasbih" ? <Tasbih /> : <Adhkar when={t0} />}
    </div>
  );
}

function Tasbih() {
  const { state } = useNoor();
  const id = todayKey();
  const day = state.days[id] ?? { id };
  const [pick, setPick] = useState(TASBIH[0].id);
  const p = TASBIH.find((x) => x.id === pick)!;
  const count = day.tasbih?.[pick] ?? 0;
  const total = Object.values(day.tasbih ?? {}).reduce((a, b) => a + b, 0);
  const tap = () => {
    setDay(id, (d) => ({ tasbih: { ...d.tasbih, [pick]: (d.tasbih?.[pick] ?? 0) + 1 } }));
    if ((count + 1) % p.goal === 0) navigator.vibrate?.(120); else navigator.vibrate?.(8);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.code === "Space" && (e.target as HTMLElement).tagName !== "INPUT") { e.preventDefault(); tap(); } };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });
  const round = count % p.goal === 0 && count ? p.goal : count % p.goal;
  return (
    <div className="tasbih-wrap">
      <div className="chips center">
        {TASBIH.map((x) => (
          <button key={x.id} className={`chip ${pick === x.id ? "on" : ""}`} onClick={() => setPick(x.id)}>{x.en} <small>{day.tasbih?.[x.id] ?? 0}</small></button>
        ))}
      </div>
      <button className="tasbih" onClick={tap} aria-label={t("Count one")}>
        <Ring value={round} max={p.goal} size={260} stroke={10}>
          <span className="t-ar" lang="ar">{p.ar}</span>
          <b className="t-count">{count}</b>
          <small>{t(p.meaning)}</small>
        </Ring>
      </button>
      <p className="muted center small">{t("Tap the circle (or press the space bar). Round of {g}.", { g: p.goal })}</p>
      <div className="row center">
        <button className="btn" onClick={() => setDay(id, (d) => ({ tasbih: { ...d.tasbih, [pick]: 0 } }))}><Ic n="reset" size={16} /> {t("Reset {name}", { name: p.en })}</button>
        <span className="pill">{t("Today: {n} of {g}", { n: total, g: state.settings.dhikrGoal })}</span>
      </div>
      <p className="muted center small source">{t("After each prayer: ")}{t(AFTER_PRAYER_REF)}</p>
    </div>
  );
}

function Adhkar({ when }: { when: When }) {
  const { state } = useNoor();
  const id = todayKey();
  const day = state.days[id] ?? { id };
  const list = forWhen(when);
  const done = list.filter((d) => (day.adhkar?.[key(when, d.id)] ?? 0) >= d.times).length;
  return (
    <>
      <div className="adhkar-head">
        <Ring value={done} max={list.length}><b>{done}</b></Ring>
        <div><b>{t(when === "morning" ? "After Fajr until sunrise is best" : "After Asr until Maghrib is best")}</b><small className="muted">{t("{d} of {n} read today", { d: done, n: list.length })}</small></div>
        {done > 0 && <button className="link-btn" onClick={() => setDay(id, (d) => ({ adhkar: Object.fromEntries(Object.entries(d.adhkar ?? {}).filter(([k]) => !k.startsWith(when[0] + ":"))) }))}>{t("Start again")}</button>}
      </div>
      <div className="adhkar">
        {list.map((d) => <DhikrCard key={d.id} d={d} when={when} count={day.adhkar?.[key(when, d.id)] ?? 0} onCount={(c) => setDay(id, (x) => ({ adhkar: { ...x.adhkar, [key(when, d.id)]: c } }))} />)}
      </div>
      <p className="muted small source">{t("Each dhikr shows where it is narrated. The English is a plain meaning, not a word-for-word translation.")}</p>
    </>
  );
}

function DhikrCard({ d, when, count, onCount }: { d: DhikrT; when: When; count: number; onCount: (c: number) => void }) {
  const [quran, setQuran] = useState<string[]>();
  useEffect(() => {
    if (!d.quran) return;
    Promise.all(d.quran.map(async ([s, a, b]) => { const v = await surah(s); return v.slice(a - 1, b).map((x, i) => `${x[0]} ﴿${(a + i).toLocaleString("ar-EG")}﴾`).join(" "); })).then(setQuran).catch(() => {});
  }, [d]);
  const full = count >= d.times;
  const ar = when === "evening" && d.arEvening ? d.arEvening : d.ar;
  const en = when === "evening" && d.enEvening ? d.enEvening : d.en;
  return (
    <article className={`card dhikr ${full ? "done" : ""}`}>
      {ar && <Arabic>{ar}</Arabic>}
      {quran?.map((q, i) => <div key={i}>{d.quran!.length > 1 && <div className="eyebrow">{SURAH_NAMES[d.quran![i][0]]}</div>}<Arabic>{q}</Arabic></div>)}
      {getLang() !== "ar" && <p className="d-en">{en}</p>}
      {d.why && getLang() !== "ar" && <p className="muted small">{d.why}</p>}
      <div className="d-foot">
        <span className="ref">{d.ref}</span>
        <button className={`count-btn ${full ? "on" : ""}`} onClick={() => onCount(full ? 0 : count + 1)}>
          {full ? <><Ic n="check" size={16} /> {t("Done")}</> : <>{of(count, d.times)}</>}
        </button>
      </div>
    </article>
  );
}
