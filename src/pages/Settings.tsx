import { useRef, useState } from "react";
import { backup, cloudAvailable, restore, setSettings, signIn, signOut, useNoor } from "../store";
import { Ic, PageHead, download, t, getLang } from "../ui";
import { CITIES, METHODS, hijri, hijriText, todayKey } from "../lib";

export default function SettingsPage() {
  const { state, user, error, syncing } = useNoor();
  const s = state.settings;
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const [locating, setLocating] = useState(false);
  const locate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setSettings({ lat: +p.coords.latitude.toFixed(4), lng: +p.coords.longitude.toFixed(4), city: t("My location") }); setLocating(false); },
      () => { setMsg(t("Could not get your location. Pick a city instead.")); setLocating(false); },
      { timeout: 15000 },
    );
  };
  return (
    <div className="fade">
      <PageHead eyebrow={t("Settings")} title={t("Make NOOR yours")} />
      <div className="two">
        <section className="card">
          <div className="card-head"><h2>{t("Account")}</h2></div>
          {!cloudAvailable ? <p className="muted">{t("Everything is kept on this device.")}</p> : user ? (
            <>
              <div className="account">
                {user.photoURL ? <img src={user.photoURL} alt="" /> : <span className="avatar">{(user.displayName ?? "?")[0]}</span>}
                <div><b>{user.displayName}</b><small className="muted">{user.email}</small></div>
              </div>
              <p className="muted small"><Ic n="cloud" size={15} /> {syncing ? t("Syncing…") : t("Synced with your Google account, the same one as MIZAN and Lifolio.")}</p>
              <button className="btn" onClick={() => signOut()}>{t("Sign out")}</button>
            </>
          ) : (
            <>
              <p className="muted">{t("Sign in to keep NOOR on your phone and computer, and to save for Umrah in MIZAN.")}</p>
              <button className="btn primary" onClick={() => signIn()}><Ic n="cloud" size={17} /> {t("Sign in with Google")}</button>
            </>
          )}
          {error && <p className="note warn">{t("Sync problem")}: {error}</p>}
          <div className="divider" />
          <h3>{t("Backup")}</h3>
          <div className="row">
            <button className="btn" onClick={() => download(backup(), `noor-backup-${todayKey()}.json`)}>{t("Download a backup")}</button>
            <button className="btn" onClick={() => file.current?.click()}>{t("Restore")}</button>
            <input ref={file} type="file" accept="application/json" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { await restore(f); setMsg(t("Restored.")); } catch (er) { setMsg(String((er as Error).message)); } e.target.value = ""; }} />
          </div>
          {msg && <p className="muted small">{msg}</p>}
        </section>

        <section className="card">
          <div className="card-head"><h2>{t("You")}</h2></div>
          <label className="field"><span>{t("Your name")}</span><input className="input" defaultValue={s.name} onBlur={(e) => e.target.value !== s.name && setSettings({ name: e.target.value.trim() })} /></label>
          <span className="label">{t("Language")}</span>
          <div className="chips">
            <button className={`chip ${s.lang === "en" ? "on" : ""}`} onClick={() => setSettings({ lang: "en" })}>English</button>
            <button className={`chip ${s.lang === "ar" ? "on" : ""}`} onClick={() => setSettings({ lang: "ar" })}>العربية</button>
          </div>
          <div className="grid2">
            <label className="field"><span>{t("Quran pages a day")}</span><input className="input" type="number" min={1} value={s.quranGoal} onChange={(e) => setSettings({ quranGoal: Math.max(1, Number(e.target.value) || 1) })} /></label>
            <label className="field"><span>{t("Dhikr a day")}</span><input className="input" type="number" min={1} value={s.dhikrGoal} onChange={(e) => setSettings({ dhikrGoal: Math.max(1, Number(e.target.value) || 1) })} /></label>
          </div>
        </section>

        <section className="card">
          <div className="card-head"><h2>{t("Prayer times")}</h2></div>
          <label className="field"><span>{t("City")}</span>
            <select className="input" value={CITIES.some((c) => c.name === s.city) ? s.city : ""} onChange={(e) => { const c = CITIES.find((x) => x.name === e.target.value); if (c) setSettings({ city: c.name, lat: c.lat, lng: c.lng }); }}>
              {!CITIES.some((c) => c.name === s.city) && <option value="">{s.city} ({s.lat}, {s.lng})</option>}
              {CITIES.map((c) => <option key={c.name} value={c.name}>{getLang() === "ar" ? c.ar : c.name}</option>)}
            </select>
          </label>
          <button className="btn" disabled={locating} onClick={locate}><Ic n="compass" size={17} /> {locating ? t("Finding you…") : t("Use where I am")}</button>
          <label className="field"><span>{t("Calculation method")}</span>
            <select className="input" value={s.method} onChange={(e) => setSettings({ method: e.target.value })}>{Object.entries(METHODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </label>
          <span className="label">{t("Asr time")}</span>
          <div className="chips">
            <button className={`chip ${s.madhab === "shafi" ? "on" : ""}`} onClick={() => setSettings({ madhab: "shafi" })}>{t("Standard (Shafiʿi, Maliki, Hanbali)")}</button>
            <button className={`chip ${s.madhab === "hanafi" ? "on" : ""}`} onClick={() => setSettings({ madhab: "hanafi" })}>{t("Hanafi")}</button>
          </div>
          <p className="muted small">{t("Compare with your local mosque once, and change the method if the times differ.")}</p>
        </section>

        <section className="card">
          <div className="card-head"><h2>{t("Hijri date")}</h2></div>
          <p><b>{hijriText(hijri(new Date(), s.hijriAdjust), getLang())}</b></p>
          <p className="muted small">{t("Based on the Umm al-Qura calendar. If the moon was seen a day earlier or later where you live, move it here.")}</p>
          <div className="chips">
            {[-2, -1, 0, 1, 2].map((n) => <button key={n} className={`chip ${s.hijriAdjust === n ? "on" : ""}`} onClick={() => setSettings({ hijriAdjust: n })}>{n > 0 ? `+${n}` : n} {t(Math.abs(n) === 1 ? "day" : "days")}</button>)}
          </div>
        </section>
      </div>
      <section className="card sources-card">
        <div className="card-head"><h2>{t("Sources")}</h2></div>
        <div className="badges">
          <a href="https://quranenc.com" target="_blank" rel="noreferrer"><img src="/badges/quranenc.svg" alt="Quran translations: QuranEnc.com" height="32" /></a>
          <a href="https://hadeethenc.com" target="_blank" rel="noreferrer"><img src="/badges/hadeethenc.svg" alt="Hadith: HadeethEnc.com" height="32" /></a>
          <a href="https://islamhouse.com" target="_blank" rel="noreferrer"><img src="/badges/islamhouse.svg" alt="Content: IslamHouse.com" height="32" /></a>
        </div>
        <ul className="plain-list small">
          <li><span><b>{t("Quran text and translations of its meanings")}</b>{t("QuranEnc.com (The Noble Qur'an Encyclopedia). Each translation shows its title and version.")}</span></li>
          <li><span><b>{t("Hadiths and their explanations")}</b>{t("HadeethEnc.com (Encyclopedia of Translated Prophetic Hadiths). Each hadith shows its grade and who reported it.")}</span></li>
          <li><span><b>{t("Built-in English translation")}</b>Saheeh International · tanzil.net</span></li>
          <li><span><b>{t("An-Nawawi's Forty")}</b>{t("Dataset by Shariar Kazi (CC BY 4.0)")}</span></li>
          <li><span><b>{t("Prayer times")}</b>{t("Calculated with the adhan library (MIT)")}</span></li>
        </ul>
        <p className="muted small">{t("QuranEnc.com, HadeethEnc.com and IslamHouse.com are by the IslamHouse.com team (Islamic Content Service Association in Languages), who share them free of charge. Their texts are shown exactly as published. They did not review or produce NOOR.")}</p>
      </section>
      <p className="muted small center source">{t("NOOR shows where each ayah, hadith and dhikr comes from. It gives no religious rulings: ask a scholar you trust.")}</p>
    </div>
  );
}
