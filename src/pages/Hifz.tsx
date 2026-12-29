import { useEffect, useState } from "react";
import { deleteItem, itemsOf, putItem, useNoor } from "../store";
import { Empty, Ic, PageHead, Ring, Sheet, of, t, getLang } from "../ui";
import { AYAH_COUNTS, TOTAL_AYAHS, fromKey, surahs, todayKey, uid, type Surah } from "../lib";
import type { HifzStatus, ItemOf } from "../types";

type H = ItemOf<"hifz">;
const STATUS: { id: HifzStatus; label: string }[] = [
  { id: "learning", label: "Learning" },
  { id: "memorized", label: "Memorized" },
  { id: "revise", label: "Needs revision" },
];
const daysSince = (k?: string) => (k ? Math.floor((Date.now() - fromKey(k).getTime()) / 86400000) : 999);
const size = (h: H) => h.to - h.from + 1;

export default function Hifz() {
  const { state } = useNoor();
  const [list, setList] = useState<Surah[]>([]);
  const [edit, setEdit] = useState<Partial<H> | null>(null);
  const [rev, setRev] = useState<H | null>(null);
  const all = itemsOf(state, "hifz").sort((a, b) => a.surah - b.surah || a.from - b.from);
  useEffect(() => {
    surahs().then(setList).catch(() => {});
    const pre = sessionStorage.getItem("noor:hifz");
    if (pre) { sessionStorage.removeItem("noor:hifz"); const [s, a] = pre.split(":").map(Number); setEdit({ surah: s, from: a, to: a, status: "learning" }); }
  }, []);
  const kept = all.filter((h) => h.status !== "learning");
  const ayahs = kept.reduce((n, h) => n + size(h), 0);
  const learning = all.filter((h) => h.status === "learning");
  // revise first what is weak or has waited longest
  const due = kept.slice().sort((a, b) => (b.status === "revise" ? 1 : 0) - (a.status === "revise" ? 1 : 0) || daysSince(b.revisedOn) * (6 - b.strength) - daysSince(a.revisedOn) * (6 - a.strength)).slice(0, 3);
  const nm = (n: number) => (getLang() === "ar" ? list[n - 1]?.name : list[n - 1]?.en) ?? `${n}`;
  const juz30 = all.filter((h) => h.surah >= 78 && h.status !== "learning").reduce((n, h) => n + size(h), 0);
  const juz30Total = AYAH_COUNTS.slice(77).reduce((a, b) => a + b, 0);

  return (
    <div className="fade">
      <PageHead eyebrow={t("Hifz")} title={t("Memorize the Quran")} sub={t("Learn a little new, and keep revising what you know.")}>
        <button className="btn primary" onClick={() => setEdit({ status: "learning" })}><Ic n="plus" size={17} /> {t("Add a portion")}</button>
      </PageHead>

      <section className="stats three">
        <div className="stat"><Ring value={ayahs} max={TOTAL_AYAHS}><Ic n="brain" /></Ring><div><span className="stat-label">{t("Memorized")}</span><b>{ayahs}</b><small>{t("ayahs of {n}", { n: TOTAL_AYAHS })}</small></div></div>
        <div className="stat"><Ring value={juz30} max={juz30Total}><b>30</b></Ring><div><span className="stat-label">{t("Juz ʿAmma")}</span><b>{Math.round((juz30 / juz30Total) * 100)}%</b><small>{t("the last juz")}</small></div></div>
        <div className="stat"><Ring value={kept.filter((h) => daysSince(h.revisedOn) <= 7).length} max={Math.max(1, kept.length)}><Ic n="reset" /></Ring><div><span className="stat-label">{t("Revised this week")}</span><b>{of(kept.filter((h) => daysSince(h.revisedOn) <= 7).length, kept.length)}</b><small>{t("portions")}</small></div></div>
      </section>

      {!all.length ? (
        <Empty icon="brain">{t("Add the surahs you already know and the one you are learning now. NOOR then tells you what to revise each day.")}</Empty>
      ) : (
        <div className="two">
          <section className="card">
            <div className="card-head"><h2>{t("Revise today")}</h2></div>
            {due.length ? due.map((h) => (
              <div key={h.id} className="hifz-row">
                <div><b>{nm(h.surah)}</b><small className="muted">{h.from === 1 && h.to === AYAH_COUNTS[h.surah - 1] ? t("Whole surah") : t("Ayahs {a}–{b}", { a: h.from, b: h.to })} · {!h.revisedOn ? t("not revised yet") : daysSince(h.revisedOn) === 0 ? t("revised today") : daysSince(h.revisedOn) === 1 ? t("revised yesterday") : t("revised {d} days ago", { d: daysSince(h.revisedOn) })}</small></div>
                <a className="icon-btn" href={`#/quran/${h.surah}/${h.from}`} aria-label={t("Open")}><Ic n="book" size={18} /></a>
                <button className="btn small" onClick={() => setRev(h)}>{t("Revised")}</button>
              </div>
            )) : <p className="muted">{t("Nothing memorized yet. Keep going with what you are learning.")}</p>}
          </section>
          <section className="card">
            <div className="card-head"><h2>{t("Learning now")}</h2></div>
            {learning.length ? learning.map((h) => (
              <div key={h.id} className="hifz-row">
                <div><b>{nm(h.surah)}</b><small className="muted">{t("Ayahs {a}–{b}", { a: h.from, b: h.to })} · {(daysSince(h.startedOn) < 1 ? t("started today") : t("started {d} days ago", { d: daysSince(h.startedOn) }))}</small></div>
                <a className="icon-btn" href={`#/quran/${h.surah}/${h.from}`} aria-label={t("Open")}><Ic n="book" size={18} /></a>
                <button className="btn small primary" onClick={() => putItem({ ...h, status: "memorized", strength: 3, revisedOn: todayKey() })}>{t("I know it")}</button>
              </div>
            )) : <p className="muted">{t("Pick your next portion with “Add a portion”.")}</p>}
          </section>
        </div>
      )}

      {all.length > 0 && (
        <section className="card">
          <div className="card-head"><h2>{t("All portions")}</h2></div>
          <div className="hifz-grid">
            {all.map((h) => (
              <button key={h.id} className={`hifz-tile s-${h.status}`} onClick={() => setEdit(h)}>
                <b>{nm(h.surah)}</b>
                <small>{h.from}–{h.to}</small>
                <span className="strength">{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= h.strength ? "on" : ""} />)}</span>
                <small>{t(STATUS.find((s) => s.id === h.status)!.label)}</small>
              </button>
            ))}
          </div>
        </section>
      )}

      {edit && <EditHifz h={edit} list={list} onClose={() => setEdit(null)} />}
      {rev && (
        <Sheet title={t("How did it go?")} onClose={() => setRev(null)}>
          <p className="muted">{nm(rev.surah)} · {rev.from}–{rev.to}</p>
          <div className="chips">
            {[[5, "Strong, no mistakes"], [3, "Good, a few mistakes"], [1, "Weak, needs more work"]].map(([n, l]) => (
              <button key={n} className="chip" onClick={() => { putItem({ ...rev, strength: n as number, revisedOn: todayKey(), status: n === 1 ? "revise" : "memorized" }); setRev(null); }}>{t(l as string)}</button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}

function EditHifz({ h, list, onClose }: { h: Partial<H>; list: Surah[]; onClose: () => void }) {
  const [s, setS] = useState(h.surah ?? 114);
  const max = AYAH_COUNTS[s - 1];
  const [from, setFrom] = useState(h.from ?? 1);
  const [to, setTo] = useState(h.to ?? max);
  const [status, setStatus] = useState<HifzStatus>(h.status ?? "learning");
  const pickSurah = (n: number) => { setS(n); setFrom(1); setTo(AYAH_COUNTS[n - 1]); };
  const save = () => {
    const a = Math.max(1, Math.min(from, max)), b = Math.max(a, Math.min(to, max));
    putItem({ id: h.id ?? uid("h_"), kind: "hifz", surah: s, from: a, to: b, status, strength: h.strength ?? (status === "learning" ? 1 : 3), startedOn: h.startedOn ?? todayKey(), revisedOn: h.revisedOn ?? (status !== "learning" ? todayKey() : undefined) });
    onClose();
  };
  return (
    <Sheet title={h.id ? t("Edit portion") : t("Add a portion")} onClose={onClose}>
      <label className="field"><span>{t("Surah")}</span>
        <select className="input" value={s} onChange={(e) => pickSurah(Number(e.target.value))}>
          {list.map((x) => <option key={x.id} value={x.id}>{x.id}. {x.en} · {x.name}</option>)}
        </select>
      </label>
      <div className="grid2">
        <label className="field"><span>{t("From ayah")}</span><input className="input" type="number" min={1} max={max} value={from} onChange={(e) => setFrom(Number(e.target.value))} /></label>
        <label className="field"><span>{t("To ayah")}</span><input className="input" type="number" min={1} max={max} value={to} onChange={(e) => setTo(Number(e.target.value))} /></label>
      </div>
      <div className="chips">
        {STATUS.map((x) => <button key={x.id} className={`chip ${status === x.id ? "on" : ""}`} onClick={() => setStatus(x.id)}>{t(x.label)}</button>)}
      </div>
      <div className="row end">
        {h.id && <button className="btn danger" onClick={() => { deleteItem(h.id!); onClose(); }}>{t("Remove")}</button>}
        <button className="btn primary" onClick={save}>{t("Save")}</button>
      </div>
    </Sheet>
  );
}
