import { useState } from "react";
import { deleteItem, itemsOf, putItem, useNoor } from "../store";
import { Empty, Ic, PageHead, Sheet, t } from "../ui";
import { todayKey, uid } from "../lib";
import type { ItemOf } from "../types";

type B = ItemOf<"book">;
const TOPICS = ["Quran and tafsir", "Hadith", "Seerah", "Aqeedah", "Fiqh", "Purifying the heart", "History", "Other"];
const IDEAS: Partial<B>[] = [
  { title: "Riyad as-Salihin", author: "Imam an-Nawawi", topic: "Hadith" },
  { title: "The Sealed Nectar (ar-Raheeq al-Makhtum)", author: "Safiur Rahman al-Mubarakpuri", topic: "Seerah" },
  { title: "Fortress of the Muslim (Hisn al-Muslim)", author: "Saʿid bin Wahf al-Qahtani", topic: "Purifying the heart" },
  { title: "Tafsir Ibn Kathir", author: "Ibn Kathir", topic: "Quran and tafsir" },
  { title: "Stories of the Prophets", author: "Ibn Kathir", topic: "History" },
  { title: "Don't Be Sad (La Tahzan)", author: "ʿAʾid al-Qarni", topic: "Purifying the heart" },
];
const TABS: { id: B["status"]; label: string }[] = [{ id: "reading", label: "Reading" }, { id: "want", label: "Want to read" }, { id: "done", label: "Finished" }];

export default function Books() {
  const { state } = useNoor();
  const all = itemsOf(state, "book");
  const [tab, setTab] = useState<B["status"]>("reading");
  const [edit, setEdit] = useState<Partial<B> | null>(null);
  const shown = all.filter((b) => b.status === tab).sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
  const have = new Set(all.map((b) => b.title.toLowerCase()));
  return (
    <div className="fade">
      <PageHead eyebrow={t("Books")} title={t("Your Islamic library")} sub={t("What you are reading, what you want to read, and what you learned.")}>
        <button className="btn primary" onClick={() => setEdit({ status: "reading" })}><Ic n="plus" size={17} /> {t("Add a book")}</button>
      </PageHead>
      <div className="tabs-row">
        {TABS.map((x) => <button key={x.id} className={tab === x.id ? "on" : ""} onClick={() => setTab(x.id)}>{t(x.label)} <small>{all.filter((b) => b.status === x.id).length}</small></button>)}
      </div>
      {shown.length ? (
        <div className="book-grid">
          {shown.map((b) => (
            <button key={b.id} className="card book" onClick={() => setEdit(b)}>
              <span className="spine" aria-hidden="true"><Ic n="book" size={22} /></span>
              <div>
                <b>{b.title}</b>
                {b.author && <small className="muted">{b.author}</small>}
                {b.topic && <span className="pill tiny">{t(b.topic)}</span>}
                {b.status === "reading" && b.pages ? (
                  <span className="bar"><i style={{ width: `${Math.min(100, ((b.page ?? 0) / b.pages) * 100)}%` }} /><small>{t("Page {p} of {n}", { p: b.page ?? 0, n: b.pages })}</small></span>
                ) : null}
                {b.notes && <p className="small">{b.notes.slice(0, 120)}</p>}
              </div>
            </button>
          ))}
        </div>
      ) : <Empty icon="library">{tab === "reading" ? t("No book on the go. Add one, or start from the ideas below.") : t("Nothing here yet.")}</Empty>}
      <section className="card">
        <div className="card-head"><h2>{t("Ideas to start with")}</h2></div>
        <div className="chips">
          {IDEAS.filter((i) => !have.has(i.title!.toLowerCase())).map((i) => (
            <button key={i.title} className="chip" onClick={() => putItem({ id: uid("b_"), kind: "book", status: "want", title: i.title!, author: i.author, topic: i.topic })}><Ic n="plus" size={14} /> {i.title} <small>{i.author}</small></button>
          ))}
        </div>
      </section>
      {edit && <EditBook b={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function EditBook({ b, onClose }: { b: Partial<B>; onClose: () => void }) {
  const [x, setX] = useState<Partial<B>>(b);
  const set = (p: Partial<B>) => setX({ ...x, ...p });
  const save = () => {
    if (!x.title?.trim()) return;
    putItem({ ...(x as B), id: x.id ?? uid("b_"), kind: "book", title: x.title.trim(), status: x.status ?? "want", finishedOn: x.status === "done" ? x.finishedOn ?? todayKey() : undefined });
    onClose();
  };
  return (
    <Sheet title={b.id ? t("Edit book") : t("Add a book")} onClose={onClose}>
      <label className="field"><span>{t("Title")}</span><input className="input" autoFocus value={x.title ?? ""} onChange={(e) => set({ title: e.target.value })} /></label>
      <div className="grid2">
        <label className="field"><span>{t("Author")}</span><input className="input" value={x.author ?? ""} onChange={(e) => set({ author: e.target.value })} /></label>
        <label className="field"><span>{t("Topic")}</span>
          <select className="input" value={x.topic ?? ""} onChange={(e) => set({ topic: e.target.value || undefined })}><option value="">—</option>{TOPICS.map((tp) => <option key={tp} value={tp}>{t(tp)}</option>)}</select>
        </label>
      </div>
      <div className="chips">{TABS.map((s) => <button key={s.id} className={`chip ${x.status === s.id ? "on" : ""}`} onClick={() => set({ status: s.id })}>{t(s.label)}</button>)}</div>
      <div className="grid2">
        <label className="field"><span>{t("Pages")}</span><input className="input" type="number" min={0} value={x.pages ?? ""} onChange={(e) => set({ pages: Number(e.target.value) || undefined })} /></label>
        <label className="field"><span>{t("I'm on page")}</span><input className="input" type="number" min={0} value={x.page ?? ""} onChange={(e) => set({ page: Number(e.target.value) || undefined })} /></label>
      </div>
      <label className="field"><span>{t("Notes and benefits")}</span><textarea className="input" rows={4} value={x.notes ?? ""} onChange={(e) => set({ notes: e.target.value })} /></label>
      <div className="row end">
        {b.id && <button className="btn danger" onClick={() => { deleteItem(b.id!); onClose(); }}>{t("Remove")}</button>}
        <button className="btn primary" disabled={!x.title?.trim()} onClick={save}>{t("Save")}</button>
      </div>
    </Sheet>
  );
}
