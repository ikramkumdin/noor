import { useEffect, useState } from "react";
import { removeUmrahWish, saveUmrahWish, setMeta, useNoor } from "../store";
import { Arabic, Ic, PageHead, Ring, of, t } from "../ui";
import { UMRAH_STEPS } from "../content/adhkar";
import { surah, uid } from "../lib";

const GROUPS: { id: string; label: string; items: string[] }[] = [
  { id: "docs", label: "Documents", items: ["Passport valid for at least 6 months", "Umrah visa", "Umrah permit and Rawdah booking (Nusuk app)", "Flight tickets", "Hotel in Makkah and Madinah", "Travel insurance", "Copies of documents on your phone"] },
  { id: "health", label: "Health", items: ["Vaccinations the Saudi rules ask for", "Your usual medicines", "Comfortable walking shoes, worn in"] },
  { id: "pack", label: "Packing", items: ["Ihram clothes (men) / loose modest clothes (women)", "Unscented soap and toiletries", "Small bag for shoes in the Haram", "Prayer mat and small Quran", "Phone charger and power bank"] },
  { id: "learn", label: "Learning", items: ["Learn the steps of Umrah", "Learn the talbiyah by heart", "Learn what is not allowed in ihram", "Read about the history of Makkah and Madinah"] },
  { id: "heart", label: "Heart", items: ["Repent and settle debts", "Ask family and friends to forgive you", "Write the duas you will make there"] },
];

export default function Umrah() {
  const { state, user } = useNoor();
  const u = state.meta.umrah;
  const checked = u.checked ?? {};
  const extra = u.extra ?? [];
  const [adding, setAdding] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [travel, setTravel] = useState<string[]>([]);
  const all = GROUPS.flatMap((g) => [...g.items.map((i) => `${g.id}:${i}`), ...extra.filter((e) => e.group === g.id).map((e) => e.id)]);
  const done = all.filter((k) => checked[k]).length;
  useEffect(() => { surah(43).then((v) => setTravel([v[12][0], v[13][0], v[12][1] + " " + v[13][1]])).catch(() => {}); }, []);
  const toggle = (k: string) => setMeta("umrah", { checked: { ...checked, [k]: !checked[k] } });

  return (
    <div className="fade">
      <PageHead eyebrow={t("Umrah")} title={t("My Umrah dream")} sub={t("Prepare your heart, your knowledge and your savings.")} />
      <div className="two">
        <section className="card umrah-plan">
          <div className="card-head"><h2>{t("The plan")}</h2></div>
          <div className="grid2">
            <label className="field"><span>{t("When I hope to go")}</span><input className="input" type="month" value={u.when ?? ""} onChange={(e) => setMeta("umrah", { when: e.target.value || undefined })} /></label>
            <label className="field"><span>{t("What it will cost")}</span>
              <span className="money-in">
                <input className="input" type="number" min={0} value={u.cost ?? ""} onChange={(e) => setMeta("umrah", { cost: Number(e.target.value) || undefined })} />
                <select className="input" value={u.currency ?? "ETB"} onChange={(e) => setMeta("umrah", { currency: e.target.value })}>{["ETB", "USD", "SAR", "EUR", "GBP", "AED"].map((c) => <option key={c}>{c}</option>)}</select>
              </span>
            </label>
          </div>
          {u.wishId ? (
            <div className="note ok">
              <Ic n="check" size={16} /> <span>{t("Your Umrah is in your wishlist. Link it to a savings goal in MIZAN to see your savings grow.")}</span>
              <button className="link-btn" onClick={() => { saveUmrahWish(u.cost ?? 0, u.currency ?? "ETB", u.when); }}>{t("Update")}</button>
              <button className="link-btn" onClick={() => { removeUmrahWish(); setMeta("umrah", { wishId: undefined }); }}>{t("Remove")}</button>
            </div>
          ) : (
            <button className="btn primary" disabled={!u.cost} onClick={() => { const id = user ? saveUmrahWish(u.cost ?? 0, u.currency ?? "ETB", u.when) : undefined; if (id) setMeta("umrah", { wishId: id }); else location.hash = "#/settings"; }}>
              <Ic n="star" size={16} /> {user ? t("Save for it in MIZAN") : t("Sign in to save for it in MIZAN")}
            </button>
          )}
          <label className="field"><span>{t("My intentions for this journey")}</span>
            <textarea className="input" rows={3} defaultValue={u.intentions ?? ""} onBlur={(e) => e.target.value !== (u.intentions ?? "") && setMeta("umrah", { intentions: e.target.value })} placeholder={t("Why I want to go, and who I will make dua for")} />
          </label>
        </section>
        <section className="card">
          <div className="card-head"><h2>{t("Steps of Umrah")}</h2></div>
          <ol className="steps">
            {UMRAH_STEPS.map((s, i) => <li key={i}><b>{t(s.t)}</b>{s.ar ? <Arabic>{s.ar}</Arabic> : <p>{t(s.d!)}</p>}{s.ref && <span className="ref">{s.ref}</span>}</li>)}
          </ol>
          {travel.length > 0 && (
            <div className="travel-dua">
              <div className="eyebrow">{t("Dua for travel")}</div>
              <Arabic>{travel[0]} {travel[1]}</Arabic>
              <p className="small">{travel[2]}</p>
              <span className="ref">{t("Quran")} 43:13–14 · {t("said when setting out, Muslim 1342")}</span>
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-head"><h2>{t("Checklist")}</h2><span className="muted"><Ring value={done} max={all.length} size={34} stroke={4} /> {of(done, all.length)}</span></div>
        <div className="umrah-groups">
          {GROUPS.map((g) => (
            <div key={g.id} className="ugroup">
              <h3>{t(g.label)}</h3>
              {[...g.items.map((i) => ({ k: `${g.id}:${i}`, text: t(i), mine: false })), ...extra.filter((e) => e.group === g.id).map((e) => ({ k: e.id, text: e.text, mine: true }))].map((x) => (
                <div key={x.k} className="urow">
                  <button className={`check-row ${checked[x.k] ? "done" : ""}`} onClick={() => toggle(x.k)}><span className="tick">{checked[x.k] && <Ic n="check" size={14} />}</span><span className="check-label">{x.text}</span></button>
                  {x.mine && <button className="icon-btn" aria-label={t("Remove")} onClick={() => setMeta("umrah", { extra: extra.filter((e) => e.id !== x.k) })}><Ic n="trash" size={16} /></button>}
                </div>
              ))}
              {adding === g.id ? (
                <form className="row" onSubmit={(e) => { e.preventDefault(); if (text.trim()) setMeta("umrah", { extra: [...extra, { id: uid("u_"), group: g.id, text: text.trim() }] }); setText(""); setAdding(null); }}>
                  <input className="input" autoFocus value={text} onChange={(e) => setText(e.target.value)} />
                  <button className="btn small primary">{t("Add")}</button>
                </form>
              ) : <button className="link-btn" onClick={() => setAdding(g.id)}><Ic n="plus" size={14} /> {t("Add")}</button>}
            </div>
          ))}
        </div>
        <p className="muted small">{t("Visa, permit and health rules change. Check the current rules with the Saudi Ministry of Hajj and Umrah or your travel agent.")}</p>
      </section>
    </div>
  );
}
