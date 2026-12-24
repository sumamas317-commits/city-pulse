import type { Incident } from "./types";

/*
 * Live incidents. The browser listens to Firestore when both Firebase keys are set,
 * and otherwise asks the server every two seconds.
 */

const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
const projectId = process.env.FIRESTORE_LIVE ? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID : "";
const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
const POLL_MS = 2000;

export type LiveState = "live" | "offline";
type Handlers<T> = { onData: (data: T) => void; onState?: (state: LiveState) => void };

const firebase = () => Promise.all([import("firebase/app"), import("firebase/firestore")]).then(([app, fs]) => {
  const instance = app.getApps()[0] ?? app.initializeApp({ apiKey, projectId, appId });
  return { ...fs, db: fs.getFirestore(instance) };
});

function poll<T>(url: string, read: (body: never) => T, { onData, onState }: Handlers<T>) {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout>;
  let last = "";
  const run = async () => {
    if (!document.hidden) {
      try {
        const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
        if (!res.ok) throw new Error(String(res.status));
        const text = await res.text();
        if (stopped) return;
        onState?.("live");
        if (text !== last) onData(read(JSON.parse(text) as never));
        last = text;
      } catch {
        if (!stopped) onState?.("offline");
      }
    }
    if (!stopped) timer = setTimeout(run, POLL_MS);
  };
  run();
  return () => { stopped = true; clearTimeout(timer); };
}

function listen(start: (fb: Awaited<ReturnType<typeof firebase>>) => () => void, onState?: (s: LiveState) => void) {
  let stop: (() => void) | undefined;
  let cancelled = false;
  firebase().then((fb) => { if (!cancelled) stop = start(fb); }).catch(() => onState?.("offline"));
  return () => { cancelled = true; stop?.(); };
}

export function watchIncidents(handlers: Handlers<Incident[]>) {
  if (!projectId) return poll("/api/incidents", (b: { incidents: Incident[] }) => b.incidents, handlers);
  return listen(({ db, collection, limit, onSnapshot, orderBy, query }) =>
    onSnapshot(query(collection(db, "incidents"), orderBy("createdAt", "desc"), limit(200)), { includeMetadataChanges: true }, (snap) => {
      handlers.onState?.(snap.metadata.fromCache ? "offline" : "live");
      if (!snap.metadata.fromCache) handlers.onData(snap.docs.map((d) => d.data() as Incident));
    }, () => handlers.onState?.("offline")), handlers.onState);
}

export function watchIncident(id: string, handlers: Handlers<Incident>) {
  if (!projectId) return poll(`/api/incidents/${encodeURIComponent(id)}`, (b: { incident: Incident }) => b.incident, handlers);
  return listen(({ db, doc, onSnapshot }) =>
    onSnapshot(doc(db, "incidents", id), (snap) => {
      if (snap.exists()) handlers.onData(snap.data() as Incident);
      handlers.onState?.(snap.metadata.fromCache ? "offline" : "live");
    }, () => handlers.onState?.("offline")), handlers.onState);
}
