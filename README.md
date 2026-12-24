# City Pulse

One button to report any emergency or city problem in Karachi. A prototype for CodeStorm, Hack Day Karachi. Alerts appear only in this app's own control room, never at a real department.

| Address | Who | Login |
| --- | --- | --- |
| `/` | Citizen SOS app, in English with an Urdu button | None |
| `/login` | Staff login, with one-tap demo logins | |
| `/control` | Control room for the operator, and a portal for each of the eight departments | Yes |

## Run it

```
npm install
copy .env.example .env.local
npm run dev
```

Needs Node.js 24.12 or newer. Before `npm run dev`, open `.env.local` and put any random text of 32 or more characters in `SESSION_SECRET`; that is enough to start. `.env.example` explains every other line.

- Without `GEMINI_API_KEY`, every report is saved as Unclear and the operator sorts it.
- Without `FIREBASE_SERVICE_ACCOUNT`, data is kept in `.data/` on this computer. That is for one computer only, so use Firestore on Hostinger.

## Firebase

The project `city-pulse-karachi` already has all of these steps done.

1. Create a new project just for this app, then a Firestore database in `asia-south1` (Mumbai).
2. Paste `firestore.rules` into Firestore > Rules and publish.
3. Project settings > General > Your apps: add a web app, and copy its three values to the `NEXT_PUBLIC_FIREBASE_` lines.
4. Project settings > Service accounts > Generate new private key. Put the JSON in `FIREBASE_SERVICE_ACCOUNT`. Keep this file secret.
5. Log in as the operator and choose Reset demo data in the account menu to add the sample incidents.

## Gemini

`GEMINI_MODEL` lists the models to try in order. Free limits seen in AI Studio on 25 December 2026:

| Model | Per minute | Per day |
| --- | --- | --- |
| gemini-3.1-flash-lite | 15 | 500 |
| gemini-3.5-flash-lite | 15 | 500 |
| gemini-3.8-flash | 5 | 20 |

## Hostinger Business

Live at https://citypulse.devizal.com, as a Node.js website: Next.js, Node 24, build script `build`, output `.next`.

1. In hPanel > Environment variables, use Import .env with `.env.local`. Then deploy again: some values are read only while building.
2. Deploy the source without `node_modules`, `.next`, `.data` and `.env.local`.
3. The build server blocks local connections, so `next.config.ts` runs the Tailwind loader in worker threads on Linux.
4. Phones allow the microphone and location only over HTTPS, which is on.

## Android app

`node android/build.mjs` builds `public/city-pulse.apk` with the Android SDK tools; it needs the SDK and Android Studio, no Gradle.
The app shows the live website, so most changes need only a new deploy of the site. It adds the icon, the splash, the microphone, location and camera permissions, and a screen with the call buttons when there is no internet.

Keep `android/city-pulse.p12` and `android/keystore.properties` safe and private, and never deploy the `android` folder. An update must be signed with the same key, or phones refuse it.

## Where things are

- `src/app/api` server endpoints, `src/server` database, Gemini, sessions and merge rules
- `src/components/citizen` SOS app, `src/components` control room
- `src/lib/routing.ts` which departments each category alerts
