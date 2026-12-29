// Everything NOOR keeps. Always saved on this device; when signed in it also lives in your Google account
// (Firestore, the same project as MIZAN and Lifolio): users/{uid}/noor_days, noor_items, noor_meta.
// For each day or item the newest change wins, so the phone and the computer stay the same.
import { useSyncExternalStore } from "react";
import { onAuthStateChanged, signInWithPopup, signOut as fbSignOut, type User } from "firebase/auth";
import { collection, deleteDoc, doc, onSnapshot, setDoc, type Unsubscribe } from "firebase/firestore";
import { auth, fs, google, hasFirebase } from "./firebase";
import { DEFAULT_SETTINGS, type Day, type Item, type Meta, type Settings } from "./types";

type State = {
  settings: Settings;
  days: Record<string, Day>;
  items: Record<string, Item>;
  meta: Meta;
  deleted: Record<string, string>; // item id → when (so a deletion reaches the other devices)
};
const KEY = "noor:v1";
const blank = (): State => ({ settings: { ...DEFAULT_SETTINGS }, days: {}, items: {}, meta: { quran: {}, umrah: {}, checklist: {} }, deleted: {} });
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (s) return { ...blank(), ...s, settings: { ...DEFAULT_SETTINGS, ...s.settings }, meta: { ...blank().meta, ...s.meta } };
  } catch { /* first visit */ }
  return blank();
}

let state = load();
let user: User | null = null;
let ready = !hasFirebase;
let syncing = false;
let error: string | undefined;
const listeners = new Set<() => void>();
const emit = () => {
  state = { ...state };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* full */ }
  listeners.forEach((f) => f());
};
const now = () => new Date().toISOString();

/* ── cloud ── */
let offs: Unsubscribe[] = [];
const ref = (c: string, id: string) => doc(fs!, "users", user!.uid, c, id);
const put = (c: string, id: string, data: object) => { if (user && fs) setDoc(ref(c, id), JSON.parse(JSON.stringify(data))).catch(report); };
const report = (e: unknown) => { error = (e as { code?: string }).code ?? String(e); listeners.forEach((f) => f()); };

function listen(u: User) {
  offs.forEach((o) => o());
  const seen = { days: false, items: false, meta: false };
  const settle = () => { if (seen.days && seen.items && seen.meta) { syncing = false; emit(); } };
  const merge = <T extends { updatedAt?: string }>(mine: T | undefined, theirs: T, c: string, id: string): T => {
    if (mine && (mine.updatedAt ?? "") > (theirs.updatedAt ?? "")) { put(c, id, mine); return mine; }
    return theirs;
  };
  syncing = true;
  offs = [
    onSnapshot(collection(fs!, "users", u.uid, "noor_days"), (s) => {
      const days = { ...state.days };
      const there = new Set<string>();
      s.forEach((d) => { there.add(d.id); days[d.id] = merge(days[d.id], d.data() as Day, "noor_days", d.id); });
      if (!seen.days) for (const [id, d] of Object.entries(days)) if (!there.has(id)) put("noor_days", id, d); // made on this device before signing in
      state.days = days; seen.days = true; settle(); emit();
    }, report),
    onSnapshot(collection(fs!, "users", u.uid, "noor_items"), (s) => {
      const items = { ...state.items };
      const there = new Set<string>();
      s.forEach((d) => {
        there.add(d.id);
        const it = d.data() as Item & { deleted?: boolean };
        if (it.deleted) { delete items[d.id]; state.deleted[d.id] = it.updatedAt ?? now(); return; }
        items[d.id] = merge(items[d.id], it, "noor_items", d.id);
      });
      if (!seen.items) {
        for (const [id, it] of Object.entries(items)) if (!there.has(id)) put("noor_items", id, it);
        for (const [id, at] of Object.entries(state.deleted)) if (!there.has(id)) put("noor_items", id, { id, deleted: true, updatedAt: at });
      }
      state.items = items; seen.items = true; settle(); emit();
    }, report),
    onSnapshot(collection(fs!, "users", u.uid, "noor_meta"), (s) => {
      const there = new Set<string>();
      s.forEach((d) => {
        there.add(d.id);
        if (d.id === "settings") state.settings = { ...DEFAULT_SETTINGS, ...merge(state.settings, d.data() as Settings, "noor_meta", "settings") };
        else if (d.id in state.meta) (state.meta as Record<string, object>)[d.id] = merge((state.meta as Record<string, { updatedAt?: string }>)[d.id], d.data(), "noor_meta", d.id);
      });
      if (!seen.meta) {
        if (!there.has("settings") && state.settings.updatedAt) put("noor_meta", "settings", state.settings);
        for (const [id, m] of Object.entries(state.meta)) if (!there.has(id) && (m as { updatedAt?: string }).updatedAt) put("noor_meta", id, m);
      }
      seen.meta = true; settle(); emit();
    }, report),
  ];
}

if (hasFirebase && auth) {
  onAuthStateChanged(auth, (u) => {
    user = u; ready = true; error = undefined;
    if (u) listen(u); else { offs.forEach((o) => o()); offs = []; syncing = false; }
    emit();
  });
}

/* ── changes ── */
export function setDay(id: string, patch: Partial<Day> | ((d: Day) => Partial<Day>)) {
  const old = state.days[id] ?? { id };
  const p = typeof patch === "function" ? patch(old) : patch;
  const d = { ...old, ...p, id, updatedAt: now() };
  state.days = { ...state.days, [id]: d };
  put("noor_days", id, d);
  emit();
}
export function putItem(it: Item) {
  const x = { ...it, updatedAt: now() } as Item;
  state.items = { ...state.items, [x.id]: x };
  delete state.deleted[x.id];
  put("noor_items", x.id, x);
  emit();
}
export function deleteItem(id: string) {
  const items = { ...state.items };
  delete items[id];
  state.items = items;
  state.deleted[id] = now();
  put("noor_items", id, { id, deleted: true, updatedAt: state.deleted[id] });
  emit();
}
export function setSettings(p: Partial<Settings>) {
  state.settings = { ...state.settings, ...p, updatedAt: now() };
  put("noor_meta", "settings", state.settings);
  emit();
}
export function setMeta<K extends keyof Meta>(k: K, p: Partial<Meta[K]>) {
  const m = { ...state.meta[k], ...p, updatedAt: now() } as Meta[K];
  state.meta = { ...state.meta, [k]: m };
  put("noor_meta", k, m);
  emit();
}

/** The Umrah savings goal, in the wishlist MIZAN and Lifolio share (users/{uid}/wishes). */
export function saveUmrahWish(cost: number, currency: string, when?: string): string | undefined {
  if (!user || !fs) return undefined;
  const id = state.meta.umrah.wishId ?? "noor_umrah";
  const at = now();
  setDoc(doc(fs, "users", user.uid, "wishes", id), {
    id, name: "Umrah", price: cost, currency, priority: "high", status: "want",
    note: when ? `Umrah, planned for ${when}. Planned in NOOR.` : "Umrah. Planned in NOOR.",
    createdAt: at, updatedAt: at,
  }, { merge: true }).catch(report);
  return id;
}
export function removeUmrahWish() {
  const id = state.meta.umrah.wishId;
  if (user && fs && id) deleteDoc(doc(fs, "users", user.uid, "wishes", id)).catch(report);
}

/* ── sign-in ── */
export async function signIn() {
  if (!auth) return;
  error = undefined;
  try { await signInWithPopup(auth, google); } catch (e) { report(e); }
}
export const signOut = () => auth && fbSignOut(auth);

/* ── backup ── */
export function backup(): Blob {
  return new Blob([JSON.stringify({ app: "noor", version: 1, exportedAt: now(), ...state })], { type: "application/json" });
}
export async function restore(file: File) {
  const data = JSON.parse(await file.text());
  if (data?.app !== "noor") throw new Error("This file isn't a NOOR backup.");
  for (const d of Object.values<Day>(data.days ?? {})) { state.days[d.id] = d; put("noor_days", d.id, d); }
  for (const it of Object.values<Item>(data.items ?? {})) { state.items[it.id] = it; put("noor_items", it.id, it); }
  if (data.settings) setSettings(data.settings);
  for (const k of ["quran", "umrah", "checklist"] as const) if (data.meta?.[k]) setMeta(k, data.meta[k]);
  emit();
}

/* ── reading ── */
let snap: { state: State; user: User | null; ready: boolean; syncing: boolean; error?: string } = { state, user, ready, syncing, error };
export function useNoor() {
  return useSyncExternalStore(
    (f) => { listeners.add(f); return () => listeners.delete(f); },
    () => {
      if (snap.state !== state || snap.user !== user || snap.ready !== ready || snap.syncing !== syncing || snap.error !== error) snap = { state, user, ready, syncing, error };
      return snap;
    },
  );
}
export const cloudAvailable = hasFirebase;
export const itemsOf = <K extends Item["kind"]>(s: State, k: K) => Object.values(s.items).filter((i): i is Extract<Item, { kind: K }> => i.kind === k);
