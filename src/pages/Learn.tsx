import { useEffect, useState } from "react";
import { itemsOf, putItem, setDay, setSettings, useNoor } from "../store";
import { Arabic, Empty, Ic, PageHead, Ring, t, getLang } from "../ui";
import { dayNumber, nawawi, todayKey, uid, type Hadith } from "../lib";
import { HADITH_LANGS, hadithCategories, hadithLink, hadithList, hadithOfTheDay, hadithOne, hadithRoots, hadithSearch, type HCategory, type HPage, type Hadeeth } from "../sources";
import { short } from "./Today";

/** #/learn, #/learn/topic/{id}/{page}, #/learn/h/{id}, #/learn/nawawi, #/learn/nawawi/{n} */
export default function Learn({ path }: { path: string[] }) {
  const [a, b, c] = path;
  if (a === "h" && b) return <HadeethView id={b} />;
  if (a === "topic" && b) return <Topic id={b} page={Number(c) || 1} />;
  if (a === "nawawi") return <Nawawi n={Number(b) || undefined} />;
  if (a && /^\d+$/.test(a)) return <Nawawi n={Number(a)} />; // older links
  return <Library />;
}

const langClass = (l: string) => (l === "am" ? "amharic" : l === "ar" ? "arabic-ui" : "");
const dirOf = (l: string) => (l === "ar" ? "rtl" : "ltr");

function Tabs({ on }: { on: "he" | "nawawi" }) {
  return (
    <div className="tabs-row">
      <a href="#/learn" className={on === "he" ? "on" : ""}><Ic n="scroll" size={18} /> HadeethEnc</a>
      <a href="#/learn/nawawi" className={on === "nawawi" ? "on" : ""}><Ic n="book" size={18} /> {t("An-Nawawi's Forty")}</a>
    </div>
  );
}

function LangPick() {
  const { state } = useNoor();
  const l = state.settings.hadithLang || "en";
  return (
    <div className="chips">
      {HADITH_LANGS.map((x) => <button key={x.code} className={`chip ${l === x.code ? "on" : ""}`} onClick={() => setSettings({ hadithLang: x.code })}>{x.label}</button>)}
    </div>
  );
}

/** The source line HadeethEnc asks for: grade and attribution beside the text, and the site. */
export function HCredit({ h, lang, plain }: { h: Hadeeth; lang: string; plain?: boolean }) {
  return (
    <p className="h-credit">
      {[h.grade, h.attribution].filter(Boolean).join(" · ")} · {t("Source:")} {plain ? <b className="src">HadeethEnc.com</b> : <a href={hadithLink(lang, h.id)} target="_blank" rel="noreferrer">HadeethEnc.com</a>}
    </p>
  );
}

function Credits() {
  return (
    <p className="muted small source credit-line">
      <a href="https://hadeethenc.com" target="_blank" rel="noreferrer"><img src="/badges/hadeethenc.svg" alt="Hadith: HadeethEnc.com" height="26" /></a>
      <span>{t("Hadiths, their translations and explanations: HadeethEnc.com, by the IslamHouse.com team. Shown exactly as published.")}</span>
    </p>
  );
}

function Library() {
  const { state } = useNoor();
  const lang = state.settings.hadithLang || "en";
  const [roots, setRoots] = useState<HCategory[]>();
  const [daily, setDaily] = useState<Hadeeth>();
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ id: string; title: string; hadith_text: string }[] | null>(null);
  const [searching, setSearching] = useState(false);
  const learned = itemsOf(state, "hadithNote").filter((x) => x.src === "hadeethenc" && x.learned);
  useEffect(() => {
    setRoots(undefined); setFailed(false); setFound(null);
    hadithRoots(lang).then(setRoots).catch(() => setFailed(true));
    hadithOfTheDay(lang).then(setDaily).catch(() => setDaily(undefined));
  }, [lang]);
  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim().length < 3) return;
    setSearching(true);
    try { setFound(await hadithSearch(lang, q.trim())); } catch { setFound([]); }
    setSearching(false);
  };
  const offline = t("HadeethEnc needs an internet connection the first time. What you open is then kept on this device.");
  return (
    <div className="fade">
      <PageHead eyebrow={t("Hadith")} title={t("Learn the Sunnah")} sub={t("Authentic hadiths, each with its grade, who reported it, a simple explanation and the lessons in it.")} />
      <Tabs on="he" />
      <LangPick />
      <div className="two">
        {daily ? (
          <a className="card hadith-card" href={`#/learn/h/${daily.id}`}>
            <div className="eyebrow">{t("Hadith of the day")}</div>
            <p className={`hadith-en ${langClass(lang)}`} dir={dirOf(lang)}>{short(daily.hadeeth, 320)}</p>
            <HCredit h={daily} lang={lang} plain />
          </a>
        ) : <div className="card"><p className="muted">{failed ? offline : t("Opening…")}</p></div>}
        <section className="card quran-progress">
          <Ring value={learned.length} max={Math.max(10, learned.length)} size={96} stroke={8}><b>{learned.length}</b></Ring>
          <div><div className="eyebrow">{t("Your progress")}</div><h2>{t("{n} hadiths learned", { n: learned.length })}</h2><p className="muted">{t("One hadith a day, understood and acted on, adds up to a lot in a year.")}</p></div>
        </section>
      </div>
      <section className="card">
        <form className="card-head" onSubmit={search}>
          <h2>{t("Search")}</h2>
          <label className="search"><Ic n="search" size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("e.g. mercy, prayer, parents")} dir="auto" /></label>
        </form>
        {searching && <p className="muted">{t("Searching…")}</p>}
        {found && (found.length ? (
          <div className="hadith-list one">{found.slice(0, 30).map((h) => <a key={h.id} className="hadith-item" href={`#/learn/h/${h.id}`}><span className={langClass(lang)} dir={dirOf(lang)}><b>{h.title}</b><br /><small className="muted">{short(h.hadith_text, 140)}</small></span></a>)}</div>
        ) : <p className="muted">{t("Nothing found. Try another word.")}</p>)}
      </section>
      <section className="card">
        <div className="card-head"><h2>{t("Topics")}</h2></div>
        {roots ? (
          <div className="topic-grid">
            {roots.map((c) => (
              <a key={c.id} className="topic" href={`#/learn/topic/${c.id}`} dir={dirOf(lang)}>
                <b className={langClass(lang)}>{c.title}</b><small>{t("{n} hadiths", { n: c.hadeeths_count })}</small>
              </a>
            ))}
          </div>
        ) : failed ? <Empty icon="scroll">{offline}</Empty> : <p className="muted">{t("Opening…")}</p>}
      </section>
      <Credits />
    </div>
  );
}

function Topic({ id, page }: { id: string; page: number }) {
  const { state } = useNoor();
  const lang = state.settings.hadithLang || "en";
  const [data, setData] = useState<HPage>();
  const [cat, setCat] = useState<HCategory>();
  const [failed, setFailed] = useState(false);
  const done = new Set(itemsOf(state, "hadithNote").filter((x) => x.src === "hadeethenc" && x.learned).map((x) => String(x.n)));
  useEffect(() => {
    setData(undefined); setFailed(false);
    hadithList(lang, id, page).then(setData).catch(() => setFailed(true));
    hadithCategories(lang).then((cs) => setCat(cs.find((c) => c.id === id))).catch(() => {});
  }, [lang, id, page]);
  const last = data?.meta.last_page ?? 1;
  return (
    <div className="fade reading">
      <div className="reader-bar"><a className="btn" href="#/learn"><Ic n="back" className="flip" size={17} /> {t("Topics")}</a><LangPick /></div>
      <PageHead eyebrow="HadeethEnc" title={cat?.title ?? t("Topic")} sub={data ? t("{n} hadiths", { n: data.meta.total_items }) : undefined} />
      {failed ? <Empty icon="scroll">{t("This topic has no hadiths in this language yet, or there is no internet connection.")}</Empty> : !data ? <p className="muted">{t("Opening…")}</p> : (
        <section className="card">
          <div className="hadith-list one">
            {data.data.map((h) => (
              <a key={h.id} className={`hadith-item ${done.has(h.id) ? "learned" : ""}`} href={`#/learn/h/${h.id}`}>
                <span className={langClass(lang)} dir={dirOf(lang)}>{h.title}</span>
                {done.has(h.id) && <Ic n="check" size={16} />}
              </a>
            ))}
          </div>
          {last > 1 && (
            <div className="row center">
              {page > 1 && <a className="btn" href={`#/learn/topic/${id}/${page - 1}`}><Ic n="back" className="flip" size={16} /> {t("Previous")}</a>}
              <span className="muted">{t("Page {p} of {n}", { p: page, n: last })}</span>
              {page < last && <a className="btn" href={`#/learn/topic/${id}/${page + 1}`}>{t("Next")} <Ic n="arrow" className="flip" size={16} /></a>}
            </div>
          )}
        </section>
      )}
      <Credits />
    </div>
  );
}

function HadeethView({ id }: { id: string }) {
  const { state } = useNoor();
  const lang = state.settings.hadithLang || "en";
  const [h, setH] = useState<Hadeeth>();
  const [failed, setFailed] = useState(false);
  const [ar, setAr] = useState(true);
  const note = itemsOf(state, "hadithNote").find((x) => x.src === "hadeethenc" && String(x.n) === id);
  const [text, setText] = useState(note?.note ?? "");
  useEffect(() => { setH(undefined); setFailed(false); hadithOne(lang, id).then(setH).catch(() => setFailed(true)); }, [lang, id]);
  const save = (p: { learned?: boolean; note?: string }) => putItem({ id: note?.id ?? uid("hn_"), kind: "hadithNote", src: "hadeethenc", n: Number(id), title: h?.title, learned: note?.learned, note: note?.note, ...p });
  const cls = langClass(lang);
  return (
    <div className="fade reading">
      <div className="reader-bar">
        <a className="btn" href="#/learn"><Ic n="back" className="flip" size={17} /> {t("Hadith")}</a>
        <LangPick />
      </div>
      {failed ? <Empty icon="scroll">{t("This hadith is not translated into this language yet, or there is no internet connection.")}</Empty> : !h ? <p className="muted">{t("Opening…")}</p> : (
        <>
          <article className="card hadith-full" dir={dirOf(lang)}>
            <div className={`eyebrow ${cls}`}>{h.title}</div>
            <p className={`hadith-big ${cls}`}>{h.hadeeth}</p>
            <HCredit h={h} lang={lang} />
            {lang !== "ar" && h.hadeeth_ar && (
              <>
                <button className={`chip ${ar ? "on" : ""}`} onClick={() => setAr(!ar)}>{t("Arabic")}</button>
                {ar && <Arabic>{h.hadeeth_ar}</Arabic>}
              </>
            )}
          </article>
          {h.explanation && (
            <section className="card" dir={dirOf(lang)}>
              <div className="card-head"><h2>{t("Explanation")}</h2></div>
              <p className={`pre ${cls}`}>{h.explanation}</p>
            </section>
          )}
          {h.hints?.length > 0 && (
            <section className="card" dir={dirOf(lang)}>
              <div className="card-head"><h2>{t("Lessons from the hadith")}</h2></div>
              <ul className={`plain-list ticks ${cls}`}>{h.hints.map((x, i) => <li key={i}>{x}</li>)}</ul>
            </section>
          )}
          {lang === "ar" && h.words_meanings && h.words_meanings.length > 0 && (
            <section className="card" dir="rtl">
              <div className="card-head"><h2>معاني الكلمات</h2></div>
              <ul className="plain-list arabic-ui">{h.words_meanings.map((w, i) => <li key={i}><span><b>{w.word}</b>{w.meaning}</span></li>)}</ul>
            </section>
          )}
          {lang === "ar" && h.reference && <p className="muted small pre" dir="rtl">{h.reference}</p>}
          <section className="card">
            <label className="field"><span>{t("What it teaches me / how I will act on it")}</span>
              <textarea className="input" rows={3} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => text !== (note?.note ?? "") && save({ note: text.trim() || undefined })} />
            </label>
            <div className="row">
              <button className={`btn ${note?.learned ? "" : "primary"}`} onClick={() => { save({ learned: !note?.learned, note: text.trim() || undefined }); if (!note?.learned) setDay(todayKey(), { hadith: Number(id) }); }}>
                <Ic n="check" size={16} /> {note?.learned ? t("Learned. Tap to undo") : t("I learned this today")}
              </button>
            </div>
          </section>
          <Credits />
        </>
      )}
    </div>
  );
}

/* ── An-Nawawi's Forty (built in, works offline) ── */
function Nawawi({ n }: { n?: number }) {
  const { state } = useNoor();
  const [all, setAll] = useState<Hadith[]>([]);
  useEffect(() => { nawawi().then(setAll).catch(() => {}); }, []);
  const notes = new Map(itemsOf(state, "hadithNote").filter((x) => !x.src).map((x) => [x.n, x]));
  const learned = [...notes.values()].filter((x) => x.learned).length;
  const daily = all.length ? all[dayNumber() % all.length] : undefined;
  if (n && all[n - 1]) return <NawawiView h={all[n - 1]} total={all.length} />;
  return (
    <div className="fade">
      <PageHead eyebrow={t("Hadith")} title={t("An-Nawawi's Forty Hadith")} sub={t("Forty-two short hadith that Imam an-Nawawi gathered as the foundations of the religion.")} />
      <Tabs on="nawawi" />
      <div className="two">
        {daily && (
          <a className="card hadith-card" href={`#/learn/nawawi/${daily.n}`}>
            <div className="eyebrow">{t("Today")} · {daily.n}</div>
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
            <a key={h.n} href={`#/learn/nawawi/${h.n}`} className={`hadith-item ${notes.get(h.n)?.learned ? "learned" : ""}`}>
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

function NawawiView({ h, total }: { h: Hadith; total: number }) {
  const { state } = useNoor();
  const note = itemsOf(state, "hadithNote").find((x) => !x.src && x.n === h.n);
  const [text, setText] = useState(note?.note ?? "");
  const [ar, setAr] = useState(true);
  const save = (p: { learned?: boolean; note?: string }) => putItem({ id: note?.id ?? uid("hn_"), kind: "hadithNote", n: h.n, learned: note?.learned, note: note?.note, ...p });
  return (
    <div className="fade reading">
      <div className="reader-bar">
        <a className="btn" href="#/learn/nawawi"><Ic n="back" className="flip" size={17} /> {t("All hadith")}</a>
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
          {h.n > 1 && <a className="icon-btn" href={`#/learn/nawawi/${h.n - 1}`} aria-label={t("Previous")}><Ic n="back" className="flip" /></a>}
          {h.n < total && <a className="icon-btn" href={`#/learn/nawawi/${h.n + 1}`} aria-label={t("Next")}><Ic n="arrow" className="flip" /></a>}
        </div>
      </section>
    </div>
  );
}
