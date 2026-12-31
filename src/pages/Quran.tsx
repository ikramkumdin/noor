import { useEffect, useMemo, useRef, useState } from "react";
import { deleteItem, itemsOf, putItem, setDay, setMeta, setSettings, useNoor } from "../store";
import { BUNDLED, QURAN_LANGS, quranSura, quranTranslations, type QAya, type QTranslation } from "../sources";
import { Arabic, Empty, Ic, PageHead, Ring, Sheet, t, getLang } from "../ui";
import { TOTAL_AYAHS, ayahIndex, juzOf, surah, surahs, todayKey, uid, type Ayah, type Surah } from "../lib";
import type { ItemOf } from "../types";

const PAGES = 604;

export function QuranHome() {
  const { state } = useNoor();
  const s = state.settings;
  const q = state.meta.quran;
  const [list, setList] = useState<Surah[]>([]);
  const [find, setFind] = useState("");
  const [plan, setPlan] = useState(false);
  const favs = itemsOf(state, "ayah").sort((a, b) => ayahIndex(a.surah, a.ayah) - ayahIndex(b.surah, b.ayah));
  useEffect(() => { surahs().then(setList).catch(() => {}); }, []);
  const last = q.last;
  const done = last ? ayahIndex(last.s, last.a) + 1 : 0;
  const pct = Math.round((done / TOTAL_AYAHS) * 100);
  const pages = state.days[todayKey()]?.quranPages ?? 0;
  const shown = list.filter((x) => !find.trim() || `${x.id} ${x.en} ${x.meaning} ${x.name}`.toLowerCase().includes(find.trim().toLowerCase()));
  const lastSurah = last && list[last.s - 1];

  return (
    <div className="fade">
      <PageHead eyebrow={t("Quran")} title={t("Your Quran journey")} sub={t("Read a little every day. Your place is kept on all your devices.")} />

      <div className="two">
        <section className="card quran-progress">
          <Ring value={done} max={TOTAL_AYAHS} size={96} stroke={8}><b>{pct}%</b></Ring>
          <div>
            <div className="eyebrow">{q.khatms ? t("Khatm {n} in progress", { n: q.khatms + 1 }) : t("Your khatm")}</div>
            {last && lastSurah ? (
              <>
                <h2>{t("Surah {name}, ayah {a}", { name: getLang() === "ar" ? lastSurah.name : lastSurah.en, a: last.a })}</h2>
                <p className="muted">{t("Juz {j} of 30", { j: juzOf(last.s, last.a) })}</p>
                <a className="btn primary" href={`#/quran/${last.s}/${last.a}`}><Ic n="play" size={14} /> {t("Continue reading")}</a>
              </>
            ) : (
              <>
                <h2>{t("Start from Al-Fatihah")}</h2>
                <p className="muted">{t("Open a surah and tap the bookmark on the ayah where you stop.")}</p>
                <a className="btn primary" href="#/quran/1"><Ic n="play" size={14} /> {t("Start reading")}</a>
              </>
            )}
          </div>
        </section>
        <section className="card">
          <div className="card-head"><h2>{t("Daily goal")}</h2><button className="link-btn" onClick={() => setPlan(true)}>{t("Change")}</button></div>
          <div className="goal-row">
            <b className="big-num">{pages}<small> / {s.quranGoal}</small></b>
            <span className="muted">{t("pages today")}</span>
            <div className="stepper">
              <button onClick={() => setDay(todayKey(), { quranPages: Math.max(0, pages - 1) })} aria-label={t("One page less")}><Ic n="minus" size={16} /></button>
              <button onClick={() => setDay(todayKey(), { quranPages: pages + 1 })} aria-label={t("One page more")}><Ic n="plus" size={16} /></button>
            </div>
          </div>
          <p className="muted small">{t("At {n} pages a day you finish the whole Quran in about {d} days.", { n: s.quranGoal, d: Math.ceil(PAGES / Math.max(1, s.quranGoal)) })}</p>
        </section>
      </div>

      {favs.length > 0 && (
        <section className="card">
          <div className="card-head"><h2>{t("Ayahs you saved")}</h2></div>
          <div className="fav-list">
            {favs.map((f) => (
              <a key={f.id} href={`#/quran/${f.surah}/${f.ayah}`} className="fav">
                <b>{list[f.surah - 1]?.en ?? ""} {f.surah}:{f.ayah}</b>
                {f.note && <span>{f.note}</span>}
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="card">
        <div className="card-head">
          <h2>{t("Surahs")}</h2>
          <label className="search"><Ic n="search" size={17} /><input value={find} onChange={(e) => setFind(e.target.value)} placeholder={t("Find a surah")} /></label>
        </div>
        <div className="surah-grid">
          {shown.map((x) => (
            <a key={x.id} href={`#/quran/${x.id}`} className={`surah ${last?.s === x.id ? "on" : ""}`}>
              <span className="s-num">{x.id}</span>
              <span className="s-names"><b>{x.en}</b><small>{t(x.meaning)} · {t("{n} ayahs", { n: x.ayahs })}</small></span>
              <span className="s-ar" lang="ar">{x.name}</span>
            </a>
          ))}
        </div>
        <p className="muted small source">{t("Quran text: Uthmani script from QuranEnc.com (The Noble Qur'an Encyclopedia). Built-in English: Saheeh International (tanzil.net). More translations, in English, Amharic and Arabic tafsir, from QuranEnc.com: choose one in the reader.")}</p>
      </section>

      {plan && <GoalSheet onClose={() => setPlan(false)} />}
    </div>
  );
}

function GoalSheet({ onClose }: { onClose: () => void }) {
  const { state } = useNoor();
  const [pages, setPages] = useState(state.settings.quranGoal);
  return (
    <Sheet title={t("Daily goal")} onClose={onClose}>
      <div className="chips">
        {[[1, "1 page"], [2, "2 pages"], [4, "4 pages"], [10, "Half a juz"], [20, "One juz"]].map(([n, l]) => (
          <button key={n} className={`chip ${pages === n ? "on" : ""}`} onClick={() => setPages(n as number)}>{t(l as string)}</button>
        ))}
      </div>
      <label className="field"><span>{t("Pages a day")}</span><input className="input" type="number" min={1} max={60} value={pages} onChange={(e) => setPages(Math.max(1, Number(e.target.value) || 1))} /></label>
      <p className="muted">{t("You finish the Quran in about {d} days.", { d: Math.ceil(PAGES / pages) })} {pages >= 20 && t("That is one khatm a month, like many do in Ramadan.")}</p>
      <div className="row end"><button className="btn primary" onClick={() => { setSettings({ quranGoal: pages }); onClose(); }}>{t("Save")}</button></div>
    </Sheet>
  );
}

export function Reader({ n, focus }: { n: number; focus?: number }) {
  const { state } = useNoor();
  const [info, setInfo] = useState<Surah>();
  const [ayahs, setAyahs] = useState<Ayah[]>();
  const [failed, setFailed] = useState(false);
  const [show, setShow] = useState<{ en: boolean; tr: boolean; size: number }>(() => { try { return JSON.parse(localStorage.getItem("noor:reader") ?? "") } catch { return { en: true, tr: false, size: 30 }; } });
  const [note, setNote] = useState<{ a: number; fav?: ItemOf<"ayah"> } | null>(null);
  const last = state.meta.quran.last;
  const trKey = state.settings.quranTr || BUNDLED;
  const [trs, setTrs] = useState<QTranslation[]>([]);
  const [trn, setTrn] = useState<{ key: string; ayahs?: QAya[]; failed?: boolean }>({ key: BUNDLED });
  const [picking, setPicking] = useState(false);
  useEffect(() => { quranTranslations().then(setTrs).catch(() => {}); }, []);
  useEffect(() => {
    if (trKey === BUNDLED) { setTrn({ key: BUNDLED }); return; }
    let live = true;
    setTrn({ key: trKey });
    quranSura(trKey, n).then((ayahs) => live && setTrn({ key: trKey, ayahs })).catch(() => live && setTrn({ key: trKey, failed: true }));
    return () => { live = false; };
  }, [trKey, n]);
  const trInfo = trs.find((x) => x.key === trKey);
  const external = trKey !== BUNDLED && !!trn.ayahs && !trn.failed;
  const favs = useMemo(() => new Map(itemsOf(state, "ayah").filter((f) => f.surah === n).map((f) => [f.ayah, f])), [state, n]);
  const scrolled = useRef(false);
  useEffect(() => { localStorage.setItem("noor:reader", JSON.stringify(show)); }, [show]);
  useEffect(() => {
    surahs().then((l) => setInfo(l[n - 1])).catch(() => {});
    surah(n).then(setAyahs).catch(() => setFailed(true));
  }, [n]);
  useEffect(() => {
    if (!ayahs || !focus || scrolled.current) return;
    scrolled.current = true;
    setTimeout(() => document.getElementById(`a${focus}`)?.scrollIntoView({ block: "center" }), 60);
  }, [ayahs, focus]);

  const markHere = (a: number) => {
    const q = state.meta.quran;
    const finished = n === 114 && a === 6;
    setMeta("quran", finished ? { last: undefined, khatms: (q.khatms ?? 0) + 1 } : { last: { s: n, a }, khatmStart: q.khatmStart ?? todayKey() });
    setDay(todayKey(), (d) => ({ quranFrom: d.quranFrom ?? (q.last ? `${q.last.s}:${q.last.a}` : "1:1") }));
  };

  if (failed) return <Empty icon="book">{t("This surah could not be opened. Check your internet and try again.")}</Empty>;
  return (
    <div className="reader fade">
      <div className="reader-bar">
        <a className="btn" href="#/quran"><Ic n="back" className="flip" size={17} /> {t("Surahs")}</a>
        <div className="reader-tools">
          <button className={`chip ${show.en ? "on" : ""}`} onClick={() => setShow({ ...show, en: !show.en })}>{t("Translation")}</button>
          <button className="chip" onClick={() => setPicking(true)}><Ic n="book" size={14} /> {trKey === BUNDLED ? "Saheeh International" : trInfo?.title ?? t("Translation")}</button>
          <button className={`chip ${show.tr ? "on" : ""}`} onClick={() => setShow({ ...show, tr: !show.tr })}>{t("Transliteration")}</button>
          <button className="icon-btn" onClick={() => setShow({ ...show, size: Math.max(22, show.size - 3) })} aria-label={t("Smaller text")}>A−</button>
          <button className="icon-btn" onClick={() => setShow({ ...show, size: Math.min(48, show.size + 3) })} aria-label={t("Bigger text")}>A+</button>
        </div>
      </div>

      {info && (
        <header className="surah-head">
          <span className="s-ar" lang="ar">سورة {info.name}</span>
          <h1>{info.en}</h1>
          <p className="muted">{t(info.meaning)} · {t(info.type === "meccan" ? "Makki" : "Madani")} · {t("{n} ayahs", { n: info.ayahs })}</p>
          {n !== 1 && n !== 9 && <Arabic big>بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</Arabic>}
          {show.en && <TrCredit trKey={trKey} info={trInfo} state={trn.failed ? "failed" : trKey !== BUNDLED && !trn.ayahs ? "loading" : "ok"} />}
        </header>
      )}

      {!ayahs ? <p className="muted center">{t("Opening…")}</p> : (
        <ol className="ayahs" style={{ ["--qsize" as string]: `${show.size}px` }}>
          {ayahs.map(([ar, en, tr], i) => {
            const a = i + 1;
            const here = last?.s === n && last.a === a;
            const fav = favs.get(a);
            return (
              <li key={a} id={`a${a}`} className={`ayah ${here ? "here" : ""} ${focus === a ? "focus" : ""}`}>
                <p className="q-ar" dir="rtl" lang="ar">{ar} <span className="q-num">﴿{a.toLocaleString("ar-EG")}﴾</span></p>
                {show.tr && <p className="q-tr">{tr}</p>}
                {show.en && (external ? <TrText a={a} x={trn.ayahs![i]} info={trInfo} /> : <p className="q-en"><span className="muted">{a}.</span> {en}</p>)}
                {fav?.note && <p className="q-note"><Ic n="pen" size={14} /> {fav.note}</p>}
                <div className="ayah-tools">
                  <button className={here ? "on" : ""} onClick={() => markHere(a)}><Ic n="bookmark" size={16} /> {here ? t("You stopped here") : t("I stopped here")}</button>
                  <button className={fav ? "on" : ""} onClick={() => setNote({ a, fav })}><Ic n="heart" size={16} /> {fav ? t("Saved") : t("Save")}</button>
                  <a href={`#/hifz`} onClick={() => sessionStorage.setItem("noor:hifz", `${n}:${a}`)}><Ic n="brain" size={16} /> {t("Memorize")}</a>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {info && (
        <div className="reader-next">
          {n > 1 && <a className="btn" href={`#/quran/${n - 1}`}><Ic n="back" className="flip" size={17} /> {t("Previous surah")}</a>}
          <span />
          {n < 114 && <a className="btn primary" href={`#/quran/${n + 1}`}>{t("Next surah")} <Ic n="arrow" className="flip" size={17} /></a>}
        </div>
      )}

      {picking && <TrPicker trs={trs} current={trKey} onClose={() => setPicking(false)} />}
      {note && <SaveAyah n={n} a={note.a} fav={note.fav} onClose={() => setNote(null)} />}
    </div>
  );
}

function SaveAyah({ n, a, fav, onClose }: { n: number; a: number; fav?: ItemOf<"ayah">; onClose: () => void }) {
  const [text, setText] = useState(fav?.note ?? "");
  return (
    <Sheet title={t("Save ayah {ref}", { ref: `${n}:${a}` })} onClose={onClose}>
      <label className="field"><span>{t("Your reflection (optional)")}</span>
        <textarea className="input" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("What does this ayah say to you?")} />
      </label>
      <div className="row end">
        {fav && <button className="btn danger" onClick={() => { deleteItem(fav.id); onClose(); }}>{t("Remove")}</button>}
        <button className="btn primary" onClick={() => { putItem({ id: fav?.id ?? uid("ay_"), kind: "ayah", surah: n, ayah: a, note: text.trim() || undefined }); onClose(); }}>{t("Save")}</button>
      </div>
    </Sheet>
  );
}

/** The source line for the translation shown, as QuranEnc asks: title, version and QuranEnc.com. */
function TrCredit({ trKey, info, state }: { trKey: string; info?: QTranslation; state: "ok" | "loading" | "failed" }) {
  if (trKey === BUNDLED) return <p className="tr-credit">{t("Translation")}: Saheeh International · tanzil.net</p>;
  return (
    <p className="tr-credit">
      {state === "loading" && <>{t("Opening the translation…")} · </>}
      {state === "failed" && <>{t("The translation could not be opened, so Saheeh International is shown.")} · </>}
      {info ? <>{info.title} · {t("version {v}", { v: info.version })} · </> : null}
      {t("Source:")} <a href="https://quranenc.com" target="_blank" rel="noreferrer">QuranEnc.com</a>
    </p>
  );
}

/** One ayah in a QuranEnc translation, with its footnotes, exactly as published. */
function TrText({ a, x, info }: { a: number; x?: QAya; info?: QTranslation }) {
  const [notes, setNotes] = useState(false);
  if (!x) return null;
  const lang = info?.language_iso_code;
  return (
    <div className={`q-en ${lang === "am" ? "amharic" : ""}`} dir={info?.direction ?? "auto"} lang={lang}>
      <p><span className="muted">{a}.</span> {x.translation}</p>
      {x.footnotes && (
        <>
          <button className="link-btn small" onClick={() => setNotes(!notes)}>{notes ? t("Hide notes") : t("Translator's notes")}</button>
          {notes && <p className="q-foot">{x.footnotes}</p>}
        </>
      )}
    </div>
  );
}

function TrPicker({ trs, current, onClose }: { trs: QTranslation[]; current: string; onClose: () => void }) {
  const pick = (key: string) => { setSettings({ quranTr: key }); onClose(); };
  return (
    <Sheet title={t("Choose a translation")} onClose={onClose}>
      <button className={`tr-opt ${current === BUNDLED ? "on" : ""}`} onClick={() => pick(BUNDLED)}>
        <b>Saheeh International</b><small>{t("English · works without internet")} · tanzil.net</small>
      </button>
      {!trs.length && <p className="muted">{t("The list of translations needs an internet connection.")}</p>}
      {QURAN_LANGS.map((l) => {
        const list = trs.filter((x) => x.language_iso_code === l.code);
        if (!list.length) return null;
        return (
          <div key={l.code}>
            <h3 className="tr-lang">{l.label}</h3>
            {list.map((x) => (
              <button key={x.key} className={`tr-opt ${current === x.key ? "on" : ""}`} onClick={() => pick(x.key)} dir="auto">
                <b>{x.title}</b><small>{t("version {v}", { v: x.version })} · {t("Source:")} QuranEnc.com</small>
              </button>
            ))}
          </div>
        );
      })}
      <p className="muted small source">{t("Translations of the meanings of the Quran from QuranEnc.com, by the IslamHouse.com team. Shown exactly as published.")}</p>
    </Sheet>
  );
}
