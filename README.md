# Lantern Circle

*Help that finds you.* An anonymous support-request and volunteer-matching app for FGM survivors and girls at risk (USIU-Africa midterm project).

## Group members
| Name | Student number |
|---|---|
| Fian Siyad | 668816 |
| Mark Kasii | 670173 |

Built with **Expo (React Native)** in plain JavaScript, no navigation library, so it is easy to read.
**Firebase** connects real people: survivors on one side, real approved helpers on the other.

## How it works
- **Survivors** tap *Get started* and are signed in anonymously — no name, email or phone number. Their request
  gets a case ID (e.g. `LC-7K2Q-9MXA`), which is the only key to the case. Closing the app or *Quick exit* forgets
  everything on the phone; the case ID brings it back later (*I have a case ID*).
- **Helpers** (peer volunteers, professionals, triage staff) tap *Helper sign in* on the welcome screen and apply
  with email. **They see nothing until an admin approves them.**
- An approved helper switches **Go available**. Only available helpers are shown requests, matched by
  role, language and (for professionals) profession.
- If nobody accepts within **10 minutes**, every available helper with that role sees it, whatever their
  language. After **30 minutes** triage staff see it too. Urgent reports go to triage staff only.
- The **first helper to accept** takes the case; then the survivor and helper chat privately in real time.

## Firebase setup (once)
1. Go to <https://console.firebase.google.com> → **Add project** (Google Analytics not needed).
2. **Build → Authentication → Get started → Sign-in method**: enable **Anonymous** and **Email/Password**.
3. **Build → Firestore Database → Create database** (production mode, a nearby region such as `europe-west1`).
4. In Firestore open the **Rules** tab, replace everything with the contents of [`firestore.rules`](firestore.rules),
   and click **Publish**. The rules are what keep cases private — don't skip this.
5. **Project settings (⚙️) → Your apps → Web (`</>`)** → register an app → copy the `firebaseConfig` values
   into [`src/firebase.js`](src/firebase.js).

### Approving a helper
1. The helper applies in the app (*Helper sign in → Apply*).
2. In the console open **Firestore → `volunteers`** and click their document (the ID is their user ID; the
   email is shown under **Authentication → Users**).
3. Check their details, then change **`approved`** from `false` to `true`. Their dashboard unlocks instantly.

To remove a helper, set `approved` back to `false` (or disable the user under Authentication).

## Run it
```bash
npm install
npx expo start
```
Scan the QR code with the **Expo Go** app on your phone, or press `w` to open it in a browser.
To try both sides at once, open the app on two devices (or a phone + a browser): a survivor on one,
an approved helper on the other.

### Troubleshooting
- **"Almost ready" screen** → the config in `src/firebase.js` still has `PASTE_...` values.
- **"Component auth has not been registered yet"** on a phone → create `metro.config.js` next to `App.js`:
  ```js
  const { getDefaultConfig } = require('expo/metro-config');
  const config = getDefaultConfig(__dirname);
  config.resolver.sourceExts.push('cjs');
  config.resolver.unstable_enablePackageExports = false;
  module.exports = config;
  ```
  then restart with `npx expo start -c`.
- **"That action is not allowed"** → the rules from `firestore.rules` were not published, or the helper is not approved yet.
- **"This sign-in method is not switched on"** → enable Anonymous and Email/Password in Authentication.

## Live web version
**<https://lantern-circle.web.app>** — opens on any phone or computer, nothing to install.

To publish changes (in the project folder):
```bash
npx expo export --platform web
npx firebase-tools deploy --only hosting --project lantern-circle
```
The first time, sign in with `npx firebase-tools login`. Settings are in [`firebase.json`](firebase.json).

## Features
| Screen | What it does |
|---|---|
| Welcome | Explains privacy; discreet *Helper sign in* link for volunteers |
| Request support | Choose peer or professional help + language → anonymous case ID |
| Request status | Live: sent → matching → accepted; widens the search if nobody replies |
| I have a case ID | Reopen a case after closing the app |
| Report a girl at risk | Goes to verified triage staff only, never auto-dispatches police |
| Peer circle | Live group chat under a random pseudonym |
| Learn | Reviewed facts on FGM, types, rights, health |
| Helper sign in / apply | Email sign-in; new helpers wait for admin approval |
| Helper dashboard | Availability switch, matched requests, accept, my cases |
| Private chat | Real-time messages between the survivor and the helper who accepted |
| Quick exit | Signs out, wipes data and shows a fake weather screen (long-press 24° to return) |

## Project layout
```
App.js              state, live Firebase listeners, which screen to show
firestore.rules     who may read/write what (paste into the Firebase console)
src/firebase.js     your Firebase project keys
src/api.js          every Firebase call (cases, chat, peer circle, helpers)
src/data.js         content, matching/escalation rules, case-ID generator
src/theme.js        colours, spacing, font sizes
src/components.js   Screen, Button, OptionCard, Chips, Field…
src/screens/        one file per screen
```

## Privacy notes
- Survivors never give a name or contact. Sign-in is kept in memory only, so nothing stays on the phone.
- Helpers only see a case once approved; a helper can read a chat only after accepting that case.
- Helpers show survivors a first name or initial plus their role, e.g. "Amani (peer volunteer)".

## Not done yet
- Push notifications to available helpers (needs Expo push + a Cloud Function, Firebase Blaze plan).
- SMS access for survivors without smartphones (the planned Africa's Talking integration).
- Moderation tools for the peer circle, and an admin screen instead of editing Firestore by hand.

## Report
The project report (PDF) is in [docs/Lantern_Circle_Report.pdf](docs/Lantern_Circle_Report.pdf).
