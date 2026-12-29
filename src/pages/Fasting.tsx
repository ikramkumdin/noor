import { useState } from "react";
import { setDay, useNoor } from "../store";
import { Ic, PageHead, Sheet, t, getLang } from "../ui";
import { addDays, fastingDay, fromKey, gregText, hijri, hijriMonth, hijriText, keyOf, todayKey } from "../lib";

export const FASTS: { id: string; label: string }[] = [
  { id: "ramadan", label: "Ramadan" },
  { id: "monthu", label: "Monday / Thursday" },
  { id: "white", label: "White days" },
  { id: "arafah", label: "Day of ʿArafah" },
  { id: "ashura", label: "ʿAshura" },
  { id: "shawwal", label: "Shawwal" },
  { id: "qada", label: "Making up a missed fast" },
  { id: "nafl", label: "Voluntary" },
];
const label = (id?: string) => FASTS.find((f) => f.id === id)?.label ?? "Voluntary";

export default function Fasting() {
  const { state } = useNoor();
  const s = state.settings;
  const lang = getLang();
  const today = new Date();
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1, 12));
  const [open, setOpen] = useState<string | null>(null);
  const first = month;
  const start = addDays(first, -((first.getDay() + 6) % 7)); // weeks start on Monday
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i)).filter((d, i) => i < 35 || d.getMonth() === first.getMonth());
  const fasted = Object.values(state.days).filter((d) => d.fast);
  const hy = hijri(today, s.hijriAdjust).y;
  const thisYear = fasted.filter((d) => hijri(fromKey(d.id), s.hijriAdjust).y === hy);
  const coming = Array.from({ length: 30 }, (_, i) => addDays(today, i + 1)).map((d) => ({ d, k: fastingDay(d, s.hijriAdjust) })).filter((x) => x.k && x.k.kind !== "eid" && x.k.kind !== "tashriq" && x.k.kind !== "shawwal").slice(0, 6);
  const wk = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en", { weekday: "short" }).format(addDays(start, i)));
  const hm = [...new Set(cells.filter((d) => d.getMonth() === first.getMonth()).map((d) => hijri(d, s.hijriAdjust).m))];

  return (
    <div className="fade">
      <PageHead eyebrow={t("Fasting")} title={t("Your fasts")} sub={t("Sunnah fasting days are marked for you. Tap a day to record a fast.")} />
      <div className="two wide-left">
        <section className="card">
          <div className="cal-head">
            <button className="icon-btn" onClick={() => setMonth(new Date(first.getFullYear(), first.getMonth() - 1, 1, 12))} aria-label={t("Previous month")}><Ic n="back" className="flip" /></button>
            <div><b>{new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en-GB", { month: "long", year: "numeric" }).format(first)}</b><small>{hm.map((m) => hijriMonth(m, lang)).join(" – ")}</small></div>
            <button className="icon-btn" onClick={() => setMonth(new Date(first.getFullYear(), first.getMonth() + 1, 1, 12))} aria-label={t("Next month")}><Ic n="arrow" className="flip" /></button>
          </div>
          <div className="cal">
            {wk.map((w) => <span key={w} className="cal-wd">{w}</span>)}
            {cells.map((d) => {
              const k = keyOf(d);
              const kind = fastingDay(d, s.hijriAdjust);
              const f = state.days[k]?.fast;
              const out = d.getMonth() !== first.getMonth();
              return (
                <button key={k} className={`cal-day ${out ? "out" : ""} ${k === todayKey() ? "today" : ""} ${f ? "fasted" : ""} ${kind ? `k-${kind.kind}` : ""}`} onClick={() => setOpen(k)} title={kind ? t(kind.label) : undefined}>
                  <span>{d.getDate()}</span>
                  <small>{hijri(d, s.hijriAdjust).d}</small>
                  {f && <Ic n="check" size={13} />}
                </button>
              );
            })}
          </div>
          <div className="legend">
            <span><i className="k-monthu" /> {t("Monday / Thursday")}</span>
            <span><i className="k-white" /> {t("White days")}</span>
            <span><i className="k-ramadan" /> {t("Ramadan")}</span>
            <span><i className="k-eid" /> {t("No fasting")}</span>
            <span><i className="fasted" /> {t("You fasted")}</span>
          </div>
        </section>
        <div className="stack">
          <section className="card">
            <div className="card-head"><h2>{t("This Hijri year")}</h2></div>
            <div className="mini-stats">
              <div><b>{thisYear.length}</b><small>{t("days fasted")}</small></div>
              <div><b>{thisYear.filter((d) => d.fast === "ramadan").length}</b><small>{t("in Ramadan")}</small></div>
              <div><b>{thisYear.filter((d) => d.fast !== "ramadan" && d.fast !== "qada").length}</b><small>{t("sunnah fasts")}</small></div>
              <div><b>{thisYear.filter((d) => d.fast === "qada").length}</b><small>{t("made up")}</small></div>
            </div>
          </section>
          <section className="card">
            <div className="card-head"><h2>{t("Coming up")}</h2></div>
            <ul className="plain-list">
              {coming.map(({ d, k }) => (
                <li key={keyOf(d)}><span><b>{t(k!.label)}</b><small className="muted">{gregText(d, lang, { weekday: "short", day: "numeric", month: "short" })} · {hijriText(hijri(d, s.hijriAdjust), lang)}</small></span></li>
              ))}
            </ul>
            <p className="muted small">{t("Fasting Mondays and Thursdays (at-Tirmidhi 747), the white days (at-Tirmidhi 761), ʿArafah and ʿAshura (Muslim 1162).")}</p>
          </section>
        </div>
      </div>
      {open && <FastSheet id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function FastSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { state } = useNoor();
  const s = state.settings;
  const d = fromKey(id);
  const kind = fastingDay(d, s.hijriAdjust);
  const cur = state.days[id]?.fast;
  const banned = kind?.kind === "eid" || kind?.kind === "tashriq";
  const suggest = kind && !banned ? (kind.kind === "monthu" ? "monthu" : kind.kind) : "nafl";
  return (
    <Sheet title={gregText(d, getLang())} onClose={onClose}>
      <p className="muted">{hijriText(hijri(d, s.hijriAdjust), getLang())}{kind && ` · ${t(kind.label)}`}</p>
      {banned ? <p className="note warn">{t("Fasting is not allowed on the days of Eid and Tashriq. (Muslim 1137, 1141)")}</p> : (
        <div className="chips">
          {FASTS.map((f) => (
            <button key={f.id} className={`chip ${cur === f.id ? "on" : ""} ${!cur && f.id === suggest ? "hint" : ""}`} onClick={() => { setDay(id, { fast: cur === f.id ? "" : f.id }); onClose(); }}>{cur === f.id && <Ic n="check" size={14} />} {t(f.label)}</button>
          ))}
        </div>
      )}
      {cur && <div className="row end"><span className="muted">{t("Recorded: {k}", { k: t(label(cur)) })}</span><button className="btn" onClick={() => { setDay(id, { fast: "" }); onClose(); }}>{t("I didn't fast")}</button></div>}
    </Sheet>
  );
}
