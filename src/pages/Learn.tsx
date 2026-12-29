import { useEffect, useState } from "react";
import { itemsOf, putItem, setDay, useNoor } from "../store";
import { Arabic, Ic, PageHead, Ring, getLang, t } from "../ui";
import { short } from "./Today";
import { dayNumber, nawawi, todayKey, uid, type Hadith } from "../lib";

export default function Learn({ n }: { n?: number }) {
  const { state } = useNoor();
  const [all, setAll] = useState<Hadith[]>([]);
  useEffect(() => { nawawi().then(setAll).catch(() => {}); }, []);
  const notes = new Map(itemsOf(state, "hadithNote").map((x) => [x.n, x]));
  const learned = [...notes.values()].filter((x) => x.learned).length;
  const daily = all.length ? all[dayNumber() % all.length] : undefined;
  if (n && all[n - 1]) return <HadithView h={all[n - 1]} total={all.length} />;
  return (
    <div className="fade">
      <PageHead eyebrow={t("Hadith")} title={t("An-Nawawi's Forty Hadith")} sub={t("Forty-two short hadith that Imam an-Nawawi gathered as the foundations of the religion.")} />
      <div className="two">
        {daily && (
          <a className="card hadith-card" href={`#/learn/${daily.n}`}>
            <div className="eyebrow">{t("Hadith of the day")} · {daily.n}</div>
            <p className={getLang() === "ar" ? "hadith-en arabic-ui" : "hadith-en"}>{short(getLang() === "ar" ? daily.ar : daily.en, 300)}</p>
            <span className="ref">{t("Read and learn it")} <Ic n="arrow" size={14} className="flip" /></span>
          </a>
        )}
        <section className="card quran-progress">
          <Ring value={learned} max={all.length || 42} size={96} stroke={8}><b>{learned}</b></Ring>
          <div><div className="eyebrow">{t("Your progress")}</div><h2>{t("{n} of {t} learned", { n: learned, t: all.length || 42 })}</h2><p className="muted">{t("Learn one a week and you finish in less than a year.")}</p></div>
        </section>
      </div>
      <section className="card">
        <div className="hadith-list">
          {all.map((h) => (
            <a key={h.n} href={`#/learn/${h.n}`} className={`hadith-item ${notes.get(h.n)?.learned ? "learned" : ""}`}>
              <span className="s-num">{h.n}</span>
              <span>{short((getLang() === "ar" ? h.ar : h.en).replace(/^["“]/, ""), 110)}</span>
              {notes.get(h.n)?.learned && <Ic n="check" size={16} />}
            </a>
          ))}
        </div>
        <p className="muted small source">{t("Text: Imam an-Nawawi's al-Arbaʿin, Arabic with English translation (dataset by Shariar Kazi, CC BY 4.0). Each hadith gives its narrator and where it was recorded.")}</p>
      </section>
    </div>
  );
}

function HadithView({ h, total }: { h: Hadith; total: number }) {
  const { state } = useNoor();
  const note = itemsOf(state, "hadithNote").find((x) => x.n === h.n);
  const [text, setText] = useState(note?.note ?? "");
  const [ar, setAr] = useState(true);
  const save = (p: { learned?: boolean; note?: string }) => putItem({ id: note?.id ?? uid("hn_"), kind: "hadithNote", n: h.n, learned: note?.learned, note: note?.note, ...p });
  return (
    <div className="fade reading">
      <div className="reader-bar">
        <a className="btn" href="#/learn"><Ic n="back" className="flip" size={17} /> {t("All hadith")}</a>
        <button className={`chip ${ar ? "on" : ""}`} onClick={() => setAr(!ar)}>{t("Arabic")}</button>
      </div>
      <article className="card hadith-full">
        <div className="eyebrow">{t("Hadith {n} of {t}", { n: h.n, t: total })}</div>
        {getLang() === "ar" ? <Arabic big>{h.ar}</Arabic> : <>
          <p className="narrator">{h.by}</p>
          <p className="hadith-big">{h.en}</p>
          {ar && <Arabic>{h.ar}</Arabic>}
        </>}
      </article>
      <section className="card">
        <label className="field"><span>{t("What it teaches me / how I will act on it")}</span>
          <textarea className="input" rows={3} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => text !== (note?.note ?? "") && save({ note: text.trim() || undefined })} />
        </label>
        <div className="row">
          <button className={`btn ${note?.learned ? "" : "primary"}`} onClick={() => { save({ learned: !note?.learned, note: text.trim() || undefined }); if (!note?.learned) setDay(todayKey(), { hadith: h.n }); }}>
            <Ic n="check" size={16} /> {note?.learned ? t("Learned. Tap to undo") : t("I learned this today")}
          </button>
          <span className="spacer" />
          {h.n > 1 && <a className="icon-btn" href={`#/learn/${h.n - 1}`} aria-label={t("Previous")}><Ic n="back" className="flip" /></a>}
          {h.n < total && <a className="icon-btn" href={`#/learn/${h.n + 1}`} aria-label={t("Next")}><Ic n="arrow" className="flip" /></a>}
        </div>
      </section>
    </div>
  );
}
