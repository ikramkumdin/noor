import { useEffect, type ReactNode } from "react";
import { AR } from "./ar";
import type { Lang } from "./types";

/* ── language: English text is the key, Arabic comes from ar.ts ── */
let lang: Lang = "en";
export const setLang = (l: Lang) => { lang = l; };
export const getLang = () => lang;
/** t("Hello {name}", { name }) */
export function t(s: string, vars?: Record<string, string | number>) {
  let out = lang === "ar" ? AR[s] ?? s : s;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
  return out;
}

/* ── icons (line icons, 24px grid) ── */
const P: Record<string, ReactNode> = {
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" /></>,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
  home: <><path d="M3.5 11L12 4l8.5 7" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5h4v5" /></>,
  mosque: <><path d="M12 3c2.5 2 4.5 3.5 4.5 6H7.5c0-2.5 2-4 4.5-6z" /><path d="M5 20V11h14v9M3 20h18M10 20v-4a2 2 0 0 1 4 0v4M12 3V1.8" /></>,
  book: <><path d="M3.5 5.5c3-1 5.5-.8 8.5 1v13c-3-1.8-5.5-2-8.5-1zM20.5 5.5c-3-1-5.5-.8-8.5 1v13c3-1.8 5.5-2 8.5-1z" /></>,
  beads: <><circle cx="12" cy="4.5" r="1.8" /><circle cx="17.3" cy="7" r="1.8" /><circle cx="19" cy="12.5" r="1.8" /><circle cx="6.7" cy="7" r="1.8" /><circle cx="5" cy="12.5" r="1.8" /><circle cx="7.5" cy="17.5" r="1.8" /><circle cx="16.5" cy="17.5" r="1.8" /><path d="M12 19.5v2.5" /></>,
  more: <><circle cx="5" cy="12" r="1.6" fill="currentColor" /><circle cx="12" cy="12" r="1.6" fill="currentColor" /><circle cx="19" cy="12" r="1.6" fill="currentColor" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  bookmark: <path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" />,
  heart: <path d="M12 20s-7.5-4.5-7.5-10a4.3 4.3 0 0 1 7.5-2.8A4.3 4.3 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z" />,
  pen: <><path d="M4 20l4.5-1L19 8.5a2.1 2.1 0 0 0-3-3L5.5 16 4 20z" /><path d="M14.5 7l2.5 2.5" /></>,
  trash: <><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  bowl: <><path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z" /><path d="M9 3.5c0 1.5 1.5 1.5 1.5 3S9 8 9 8M14 3.5c0 1.5 1.5 1.5 1.5 3S14 8 14 8" /></>,
  brain: <><path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3.2 3.2 0 0 0 7 18a2.8 2.8 0 0 0 5 1.2V6a2.5 2.5 0 0 0-3-1.5zM15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2A3.2 3.2 0 0 1 17 18a2.8 2.8 0 0 1-5 1.2" /></>,
  scroll: <><path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8" /><path d="M6 4a2 2 0 0 0-2 2v1.5h4V6a2 2 0 0 0-2-2zM8 20a2 2 0 0 1-2-2V7.5M10 9h6M10 13h6" /></>,
  library: <><path d="M4 4.5h3.5v15H4zM9 4.5h3.5v15H9zM14.3 5.3l3.4-.9 3.4 14.5-3.4.9z" /></>,
  feather: <><path d="M20 4c-7 0-13 5-13 12v4" /><path d="M20 4c0 7-5 12-12 12M10 13h6M12 10h5" /></>,
  hands: <><path d="M8 20v-4.5L4.5 12V6.5a1.3 1.3 0 0 1 2.6 0V11M8 15.5l2.5-3a1.4 1.4 0 0 0-2-2L7 12M16 20v-4.5l3.5-3.5V6.5a1.3 1.3 0 0 0-2.6 0V11M16 15.5l-2.5-3a1.4 1.4 0 0 1 2-2L17 12" /></>,
  crescent: <><path d="M15.5 3.5A8.5 8.5 0 1 0 20 16a6.5 6.5 0 1 1-4.5-12.5z" /><path d="M18 6.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" /></>,
  kaaba: <><path d="M4 8l8-3.5L20 8v10l-8 3.5L4 18z" /><path d="M4 8l8 3.5L20 8M12 11.5v10M4 11.5l8 3.5 8-3.5" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 2.5v3M12 18.5v3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M2.5 12h3M18.5 12h3M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>,
  play: <path d="M8 5.5v13l10-6.5z" fill="currentColor" />,
  reset: <><path d="M4 12a8 8 0 1 0 2.3-5.7" /><path d="M4 4v4.5h4.5" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>,
  star: <path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8z" />,
  cloud: <path d="M7 18.5h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.4A3.3 3.3 0 0 0 7 18.5z" />,
  lamp: <><path d="M12 3c1.5 2 2.5 3.4 2.5 4.8a2.5 2.5 0 0 1-5 0C9.5 6.4 10.5 5 12 3z" /><path d="M6 12h12l-1.5 6.5h-9zM9 21h6M12 10.3V12" /></>,
};
export function Ic({ n, size = 20, className }: { n: string; size?: number; className?: string }) {
  return (
    <svg className={`ic ${className ?? ""}`} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[n]}
    </svg>
  );
}

/** The NOOR mark: an arch with a small flame of light. */
export function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M8 44V22C8 12.6 15.2 5 24 5s16 7.6 16 17v22" fill="none" stroke="#C69A58" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M24 17c3.4 3.6 5.2 6.5 5.2 9.2A5.2 5.2 0 0 1 18.8 26.2c0-2.7 1.8-5.6 5.2-9.2z" fill="#C69A58" />
      <path d="M15 44h18" stroke="#C69A58" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

/** A ring that fills as you go. */
export function Ring({ value, max, size = 64, stroke = 6, children }: { value: number; max: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const f = max ? Math.min(1, value / max) : 0;
  return (
    <span className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--gold)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - f)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dashoffset .4s" }} />
      </svg>
      <span className="ring-in">{children}</span>
    </span>
  );
}

export function PageHead({ eyebrow, title, sub, children }: { eyebrow?: string; title: string; sub?: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {sub && <p className="sub">{sub}</p>}
      </div>
      {children && <div className="head-actions">{children}</div>}
    </header>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    document.body.classList.add("locked");
    return () => { removeEventListener("keydown", k); document.body.classList.remove("locked"); };
  }, [onClose]);
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label={t("Close")}><Ic n="close" /></button></div>
        {children}
      </div>
    </div>
  );
}

/** "2 / 4" that stays in this order in Arabic too */
export const of = (a: number | string, b: number | string) => `\u2066${a} / ${b}\u2069`;

export const Empty = ({ icon, children }: { icon: string; children: ReactNode }) => (
  <div className="empty"><span className="empty-ic"><Ic n={icon} size={26} /></span><div>{children}</div></div>
);

/** Arabic text set for reading (Quran, adhkar, hadith). */
export const Arabic = ({ children, big }: { children: ReactNode; big?: boolean }) => <p className={`arabic ${big ? "big" : ""}`} dir="rtl" lang="ar">{children}</p>;

export const download = (blob: Blob, name: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
