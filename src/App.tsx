import { useEffect, useState } from "react";
import { useNoor } from "./store";
import { Ic, Mark, setLang, t } from "./ui";
import { gregText, hijri, hijriText } from "./lib";
import Today from "./pages/Today";
import PrayerPage from "./pages/Prayer";
import { QuranHome, Reader } from "./pages/Quran";
import Dhikr from "./pages/Dhikr";
import Fasting from "./pages/Fasting";
import Hifz from "./pages/Hifz";
import Learn from "./pages/Learn";
import Books from "./pages/Books";
import Journal from "./pages/Journal";
import Duas from "./pages/Duas";
import Ramadan from "./pages/Ramadan";
import Umrah from "./pages/Umrah";
import SettingsPage from "./pages/Settings";
import More from "./pages/More";

export function useRoute() {
  const read = () => (location.hash.replace(/^#\/?/, "") || "today").split("/");
  const [r, setR] = useState(read);
  useEffect(() => {
    const on = () => { setR(read()); window.scrollTo(0, 0); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return r;
}
export const go = (p: string) => { location.hash = "#/" + p; };

const MAIN = [
  { id: "today", icon: "home", label: "Today" },
  { id: "prayer", icon: "mosque", label: "Prayer" },
  { id: "quran", icon: "book", label: "Quran" },
  { id: "dhikr", icon: "beads", label: "Dhikr" },
];
export const MORE = [
  { id: "fasting", icon: "bowl", label: "Fasting", note: "Sunnah days and your fasts" },
  { id: "hifz", icon: "brain", label: "Hifz", note: "Memorize and revise" },
  { id: "learn", icon: "scroll", label: "Hadith", note: "An-Nawawi's Forty" },
  { id: "books", icon: "library", label: "Books", note: "Your Islamic reading" },
  { id: "journal", icon: "feather", label: "Journal", note: "My day in Islam" },
  { id: "duas", icon: "hands", label: "Duas", note: "Your duas and duas from the Quran" },
  { id: "ramadan", icon: "crescent", label: "Ramadan", note: "Your Ramadan, day by day" },
  { id: "umrah", icon: "kaaba", label: "Umrah", note: "Prepare and save for it" },
  { id: "settings", icon: "gear", label: "Settings", note: "Prayer times, language, account" },
];

export default function App() {
  const { state } = useNoor();
  const s = state.settings;
  setLang(s.lang);
  const [page, ...rest] = useRoute();
  useEffect(() => {
    document.documentElement.lang = s.lang;
    document.documentElement.dir = s.lang === "ar" ? "rtl" : "ltr";
  }, [s.lang]);
  const now = new Date();
  const h = hijri(now, s.hijriAdjust);
  const active = MAIN.some((m) => m.id === page) ? page : "more";

  let body;
  switch (page) {
    case "prayer": body = <PrayerPage />; break;
    case "quran": body = rest[0] ? <Reader key={rest[0]} n={Number(rest[0])} focus={Number(rest[1]) || undefined} /> : <QuranHome />; break;
    case "dhikr": body = <Dhikr tab={rest[0]} />; break;
    case "fasting": body = <Fasting />; break;
    case "hifz": body = <Hifz />; break;
    case "learn": body = <Learn n={Number(rest[0]) || undefined} />; break;
    case "books": body = <Books />; break;
    case "journal": body = <Journal />; break;
    case "duas": body = <Duas />; break;
    case "ramadan": body = <Ramadan />; break;
    case "umrah": body = <Umrah />; break;
    case "settings": body = <SettingsPage />; break;
    case "more": body = <More />; break;
    default: body = <Today />;
  }

  return (
    <div className="app">
      <aside className="side">
        <a className="brand" href="#/today"><Mark size={38} /><span><b>NOOR</b><small>نور</small></span></a>
        <nav className="side-nav">
          {[...MAIN, ...MORE].map((m) => (
            <a key={m.id} href={`#/${m.id}`} className={page === m.id ? "on" : ""}><Ic n={m.icon} />{t(m.label)}</a>
          ))}
        </nav>
        <p className="side-motto">{t("Come closer to the light.")}</p>
      </aside>
      <div className="main">
        <header className="top">
          <a className="brand small" href="#/today"><Mark size={28} /><b>NOOR</b></a>
          <span className="top-date"><b>{hijriText(h, s.lang)}</b><small>{gregText(now, s.lang)}</small></span>
          <a className="icon-btn top-gear" href="#/settings" aria-label={t("Settings")}><Ic n="gear" /></a>
        </header>
        <main className="content">{body}</main>
      </div>
      <nav className="tabs">
        {[...MAIN, { id: "more", icon: "more", label: "More" }].map((m) => (
          <a key={m.id} href={`#/${m.id}`} className={active === m.id ? "on" : ""}><Ic n={m.icon} size={22} /><span>{t(m.label)}</span></a>
        ))}
      </nav>
    </div>
  );
}
