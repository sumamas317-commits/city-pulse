"use client";

import { useSyncExternalStore } from "react";
import type { Incident } from "./types";

/* What the citizen's phone keeps: a random device ID, the last report, one that did not send, and the language. */

export type Draft = {
  id: string;
  lat: number;
  lng: number;
  text: string;
  audio: string | null;
  photo: string | null;
};
export type Lang = "en" | "ur";
type Keys = "cp_device" | "cp_last" | "cp_unsent" | "cp_lang";

const listeners = new Set<() => void>();

function read(key: Keys) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function write(key: Keys, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch { /* private mode or full storage: the report can still be sent */ }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}

export const useStored = (key: Keys) => useSyncExternalStore(subscribe, () => read(key), () => null);

export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

let device: string | undefined;
function deviceId() {
  device ??= read("cp_device") ?? newId();
  if (!read("cp_device")) write("cp_device", device);
  return device;
}

export type SendResult = { ok: true; incident: Incident } | { ok: false; reason: "failed" | "too_many" };

/** Keeps the report on the phone until the server confirms it (SRS NFR-5). */
export async function sendReport(draft: Draft): Promise<SendResult> {
  write("cp_unsent", JSON.stringify(draft));
  try {
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...draft, deviceId: deviceId() }),
      signal: AbortSignal.timeout(25_000),
    });
    if (res.status === 429) {
      write("cp_unsent", null);
      return { ok: false, reason: "too_many" };
    }
    if (!res.ok) throw new Error(String(res.status));
    const { incident } = (await res.json()) as { incident: Incident };
    write("cp_unsent", null);
    write("cp_last", incident.id);
    return { ok: true, incident };
  } catch {
    return { ok: false, reason: "failed" };
  }
}

export const forgetUnsent = () => write("cp_unsent", null);
export const setLang = (lang: Lang) => write("cp_lang", lang);

export type Place = { lat: number; lng: number };

export const locate = () => new Promise<Place>((resolve, reject) => {
  if (!navigator.geolocation) return reject(new Error("no geolocation"));
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
    reject,
    { enableHighAccuracy: true, timeout: 10_000, maximumAge: 30_000 },
  );
});
