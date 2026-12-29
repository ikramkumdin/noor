import { useState } from "react";
import { deleteItem, itemsOf, putItem, useNoor } from "../store";
import { Empty, Ic, PageHead, t, getLang } from "../ui";
import { PRAYERS, fromKey, gregText, hijri, hijriText, todayKey, uid } from "../lib";
import type { ItemOf } from "../types";

type J = ItemOf<"journal">;
const MOODS = ["Peaceful", "Grateful", "Hopeful", "Tired", "Struggling"];
const PROMPTS = [
  "What blessing did I notice today?",
  "Where did I feel close to Allah today?",
  "What would I do differently tomorrow?",
  "Who can I make dua for tonight?",
  "What did an ayah or hadith teach me today?",
];

export default function Journal() {
  const { state } = useNoor();
  const lang = getLang();
  const all = itemsOf(state, "journal").sort((a, b) => b.date.localeCompare(a.date));
  const [date, setDate] = useState(todayKey());
  const cur = all.find((j) => j.date === date);
  const [draft, setDraft] = useState<Partial<J>>(cur ?? {});
  const [openFor, setOpenFor] = useState(date);
  if (openFor !== date) { setOpenFor(date); setDraft(all.find((j) => j.date === date) ?? {}); }
  const day = state.days[date];
  const d = fromKey(date);
  const prompt = PROMPTS[d.getDate() % PROMPTS.length];
  const save = () => {
    const has = ["grateful", "reflection", "lesson", "dua"].some((k) => (draft as Record<string, string | undefined>)[k]?.trim());
    if (!has && !draft.mood) { if (cur) deleteItem(cur.id); return; }
    putItem({ ...draft, id: cur?.id ?? uid("j_"), kind: "journal", date } as J);
  };
  const field = (k: "grateful" | "reflection" | "lesson" | "dua", label: string, ph: string, rows = 3) => (
    <label className="field"><span>{t(label)}</span>
      <textarea className="input" rows={rows} value={draft[k] ?? ""} placeholder={t(ph)} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} onBlur={save} />
    </label>
  );

  return (
    <div className="fade">
      <PageHead eyebrow={t("Journal")} title={t("My day in Islam")} sub={t("Private notes for you and your future self. Only you can see them.")} />
      <div className="two wide-left">
        <section className="card journal-edit">
          <div className="card-head">
            <div><h2>{date === todayKey() ? t("Today") : gregText(d, lang)}</h2><small className="muted">{hijriText(hijri(d, state.settings.hijriAdjust), lang)}</small></div>
            <input type="date" className="input date-in" value={date} max={todayKey()} onChange={(e) => e.target.value && setDate(e.target.value)} />
          </div>
          {day && (
            <div className="day-summary">
              <span><Ic n="mosque" size={16} /> {t("{n} prayers", { n: PRAYERS.filter((p) => day.prayers?.[p] && day.prayers[p] !== "missed").length })}</span>
              <span><Ic n="book" size={16} /> {t("{n} pages", { n: day.quranPages ?? 0 })}</span>
              <span><Ic n="beads" size={16} /> {Object.values(day.tasbih ?? {}).reduce((a, b) => a + b, 0)} {t("dhikr")}</span>
              {day.fast && <span><Ic n="bowl" size={16} /> {t("Fasting")}</span>}
            </div>
          )}
          <div className="chips">
            {MOODS.map((m) => <button key={m} className={`chip ${draft.mood === m ? "on" : ""}`} onClick={() => { const nd = { ...draft, mood: draft.mood === m ? undefined : m }; setDraft(nd); putItem({ ...nd, id: cur?.id ?? uid("j_"), kind: "journal", date } as J); }}>{t(m)}</button>)}
          </div>
          {field("grateful", "Alhamdulillah for…", "Three things I'm grateful for today")}
          {field("reflection", "Today's reflection", prompt, 5)}
          {field("lesson", "A lesson I learned", "From the Quran, a hadith, a book or a person")}
          {field("dua", "My dua tonight", "What I'm asking Allah for")}
          <p className="muted small">{t("Saved as you write.")}</p>
        </section>
        <section className="card">
          <div className="card-head"><h2>{t("Earlier days")}</h2></div>
          {all.length ? (
            <ul className="journal-list">
              {all.map((j) => (
                <li key={j.id}><button className={j.date === date ? "on" : ""} onClick={() => setDate(j.date)}>
                  <b>{gregText(fromKey(j.date), lang, { day: "numeric", month: "short", year: "numeric" })}</b>
                  {j.mood && <span className="pill tiny">{t(j.mood)}</span>}
                  <small className="muted">{(j.reflection || j.grateful || j.lesson || j.dua || "").slice(0, 90)}</small>
                </button></li>
              ))}
            </ul>
          ) : <Empty icon="feather">{t("Your first entry will show here.")}</Empty>}
        </section>
      </div>
    </div>
  );
}
