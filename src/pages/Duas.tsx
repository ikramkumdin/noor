import { useEffect, useState } from "react";
import { deleteItem, itemsOf, putItem, useNoor } from "../store";
import { Arabic, Empty, Ic, PageHead, Sheet, t } from "../ui";
import { QURAN_DUAS } from "../content/adhkar";
import { surah, uid, type Ayah } from "../lib";
import type { ItemOf } from "../types";

type D = ItemOf<"dua">;
const TOPICS = ["Family", "Forgiveness", "Guidance", "Health", "Work and rizq", "For others", "This life and the next"];

export default function Duas() {
  const { state } = useNoor();
  const mine = itemsOf(state, "dua").sort((a, b) => Number(!!a.answered) - Number(!!b.answered) || (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
  const [edit, setEdit] = useState<Partial<D> | null>(null);
  const [quran, setQuran] = useState<{ topic: string; ref: string; ayahs: Ayah[] }[]>([]);
  useEffect(() => {
    Promise.all(QURAN_DUAS.map(async (d) => ({ topic: d.topic, ref: `${d.s}:${d.from}${d.to > d.from ? `–${d.to}` : ""}`, ayahs: (await surah(d.s)).slice(d.from - 1, d.to) }))).then(setQuran).catch(() => {});
  }, []);
  return (
    <div className="fade">
      <PageHead eyebrow={t("Duas")} title={t("Your duas")} sub={t("“Call upon Me; I will respond to you.” (Quran 40:60)")}>
        <button className="btn primary" onClick={() => setEdit({})}><Ic n="plus" size={17} /> {t("Add a dua")}</button>
      </PageHead>
      <section className="card">
        <div className="card-head"><h2>{t("My duas")}</h2></div>
        {mine.length ? (
          <div className="dua-list">
            {mine.map((d) => (
              <button key={d.id} className={`dua ${d.answered ? "answered" : ""}`} onClick={() => setEdit(d)}>
                <b>{d.title}</b>
                {d.topic && <span className="pill tiny">{t(d.topic)}</span>}
                <p>{d.text}</p>
                {d.answered && <small><Ic n="check" size={14} /> {t("Alhamdulillah, answered")}</small>}
              </button>
            ))}
          </div>
        ) : <Empty icon="hands">{t("Keep the things you ask Allah for in one place, so you remember to ask every day, and notice when they are answered.")}</Empty>}
      </section>
      <section className="card">
        <div className="card-head"><h2>{t("Duas from the Quran")}</h2></div>
        <div className="adhkar">
          {quran.map((d) => (
            <article key={d.ref} className="card dhikr">
              <div className="eyebrow">{t(d.topic)}</div>
              <Arabic>{d.ayahs.map((a) => a[0]).join(" ۝ ")}</Arabic>
              <p className="d-en">{d.ayahs.map((a) => a[1]).join(" ")}</p>
              <div className="d-foot"><a className="ref" href={`#/quran/${d.ref.split(":")[0]}/${parseInt(d.ref.split(":")[1])}`}>{t("Quran")} {d.ref}</a></div>
            </article>
          ))}
        </div>
      </section>
      {edit && <EditDua d={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function EditDua({ d, onClose }: { d: Partial<D>; onClose: () => void }) {
  const [x, setX] = useState<Partial<D>>(d);
  const ok = !!(x.title?.trim() || x.text?.trim());
  return (
    <Sheet title={d.id ? t("Edit dua") : t("Add a dua")} onClose={onClose}>
      <label className="field"><span>{t("For")}</span><input className="input" autoFocus value={x.title ?? ""} placeholder={t("e.g. My parents")} onChange={(e) => setX({ ...x, title: e.target.value })} /></label>
      <label className="field"><span>{t("My dua")}</span><textarea className="input" rows={4} value={x.text ?? ""} onChange={(e) => setX({ ...x, text: e.target.value })} /></label>
      <div className="chips">{TOPICS.map((tp) => <button key={tp} className={`chip ${x.topic === tp ? "on" : ""}`} onClick={() => setX({ ...x, topic: x.topic === tp ? undefined : tp })}>{t(tp)}</button>)}</div>
      <label className="toggle"><input type="checkbox" checked={!!x.answered} onChange={(e) => setX({ ...x, answered: e.target.checked })} /> {t("Alhamdulillah, answered")}</label>
      <div className="row end">
        {d.id && <button className="btn danger" onClick={() => { deleteItem(d.id!); onClose(); }}>{t("Remove")}</button>}
        <button className="btn primary" disabled={!ok} onClick={() => { putItem({ id: d.id ?? uid("d_"), kind: "dua", title: x.title?.trim() || x.text!.trim().slice(0, 40), text: x.text?.trim() ?? "", topic: x.topic, answered: x.answered }); onClose(); }}>{t("Save")}</button>
      </div>
    </Sheet>
  );
}
