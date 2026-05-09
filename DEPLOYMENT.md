# NurtureTrack — Deployment Guide

End-to-end instructions to take this project from your laptop to a real Apple App Store + Google Play Store listing. Plain language, no shortcuts skipped.

---

## Phase 0 — One-time accounts (do these first)

Wall-clock time: ~3 days for approvals.

| Account | Cost | What it's for |
|---|---|---|
| **Expo account** at https://expo.dev/signup | Free | EAS Build (cloud builds for iOS + Android) |
| **Apple Developer Program** | $99/year | iOS App Store + TestFlight |
| **Google Play Console** | $25 one-time | Google Play Store + internal testing |
| **Anthropic Console** | Pay-as-you-go | API key for the AI Assistant |
| **Razorpay (or Stripe)** | Free signup, % per transaction | Subscription payments (do later — separate session) |

---

## Phase 1 — Fix the install gaps (5 min)

The app uses libraries that aren't yet in `package.json`. Run from the project root:

```bash
npx expo install expo-image-picker expo-document-picker expo-sharing expo-file-system
```

These are all required by:

- `BellyPhotosScreen.tsx`, `MedicalDocumentsScreen.tsx` → `expo-image-picker`, `expo-file-system`
- `MedicalDocumentsScreen.tsx`, `BackupRestoreScreen.tsx` → `expo-document-picker`
- `BackupRestoreScreen.tsx` → `expo-sharing`
- `VoiceRecorderScreen.tsx` → `expo-av` (already in deps)

Then:

```bash
npm install
npx expo doctor   # sanity check
```

---

## Phase 2 — Create the app assets (30 min)

The `app.json` references files that don't exist yet. You must create:

| File | Size | Purpose |
|---|---|---|
| `assets/icon.png` | 1024×1024 | App icon (Apple + Google use it) |
| `assets/splash.png` | 1284×2778 | Launch splash screen |
| `assets/adaptive-icon.png` | 1024×1024 | Android adaptive icon (foreground only — solid background defined in app.json) |
| `assets/favicon.png` | 48×48 | Web favicon (low priority) |
| `assets/notification-icon.png` | 96×96 | Android notification tray icon (white silhouette on transparent bg) |

**Easiest path:** Use [https://www.figma.com](Figma) or [https://www.canva.com](Canva). Search "iOS app icon template." Export at 1024×1024 PNG.

**Free icon generator:** https://www.appicon.co (upload one 1024×1024 → it generates all sizes)

**Brand colors already set in app.json:** primary `#0B1F4D` (navy). Match that.

Place the 5 files in a new `assets/` folder at project root.

---

## Phase 3 — Set the Anthropic API key (5 min)

1. Go to https://console.anthropic.com → API Keys → Create Key
2. Buy at least $20 of credit so the key works
3. Paste the key into `app.json`:

```json
"extra": {
  "anthropicApiKey": "sk-ant-api03-...",
  "eas": { "projectId": "" }
}
```

⚠️ Note: this puts the key in the published bundle, which means a determined attacker can extract it. For v1 launch this is acceptable; for v2, move to a backend proxy. Set a low monthly spend cap on the Anthropic console as a safety net.

---

## Phase 4 — First EAS build (production) (1–2 hours)

Install EAS CLI globally:

```bash
npm install -g eas-cli
eas login   # use your Expo account
```

Initialize the project (first time only):

```bash
eas init   # creates the projectId and stores it in app.json
```

This will fill in `extra.eas.projectId` automatically.

Build for both platforms:

```bash
# Android first (faster, no Apple cert dance)
eas build --platform android --profile production

# iOS (will prompt to log into your Apple Developer account, generate certs)
eas build --platform ios --profile production
```

Each build takes 15–30 minutes on EAS's free tier. You'll get a download link when done.

For testing without uploading to stores yet, use the `preview` profile instead — it produces an APK (Android) or simulator build (iOS) you can install/run directly:

```bash
eas build --platform android --profile preview
```

---

## Phase 5 — Privacy Policy + Terms of Service (1 day)

Apple and Google **will reject** without these. You need:

1. **Privacy policy URL** — must be live before submission
2. **Terms of service URL** — same

**Cheap fast path:**
- Generate via https://termly.io or https://app.freeprivacypolicy.com (free tier OK)
- For India, ensure DPDP Act compliance — get a 1-hour review from an Indian app-law lawyer (~₹5,000–10,000)
- Host on a simple page: GitHub Pages, Notion public page, or your wrexatech.com domain

**Mandatory disclosures for NurtureTrack:**
- "Data is stored locally on your device only and never uploaded to our servers."
- Microphone, camera, photo library permissions and what they're used for
- AI Assistant sends user messages to Anthropic's API (third party) — disclose this
- No analytics yet → easy
- Children's data: even though parents enter it, you should note that data about a child is collected only with parental consent (this is the parent themselves so no extra hurdle, but disclose)

---

## Phase 6 — Apple App Store submission (~3 days review)

In **App Store Connect** (https://appstoreconnect.apple.com):

1. **Create app** with bundle id `com.wrexa.nurturetrack`
2. Fill in metadata:
   - **Title:** NurtureTrack
   - **Subtitle:** Pregnancy to toddler, with you every step
   - **Category:** Health & Fitness (primary), Lifestyle (secondary)
   - **Age rating:** 4+ (no objectionable content)
   - **Description:** ~3,000 chars — pitch the multi-stage tracking, AI assistant, India-first content
   - **Keywords:** pregnancy, baby, parenting, vaccine, milestone, india, hindi, mum, mother, newborn
3. **Screenshots required** (6.7" iPhone + 6.1" iPhone + 12.9" iPad if you support tablet):
   - Use simulator screenshots from your `eas build --profile preview` build
   - Need at least 3 per size
4. **Submit IPA via EAS:**
   ```bash
   eas submit --platform ios --profile production
   ```
   First time will ask for App Store Connect credentials.

5. **Review:** Apple takes 1–7 days. Common rejection reasons for parenting apps:
   - Missing privacy policy URL → already covered
   - Vague permission strings → already covered in our app.json
   - Medical advice without disclaimer → ✅ we have the disclaimer in `ai.disclaimer`
   - Subscription pitch promises features that don't exist → ✅ already audited; "coming soon" labels are clear

---

## Phase 7 — Google Play submission (~1 day review)

In **Google Play Console** (https://play.google.com/console):

1. **Create app** with package name `com.wrexa.nurturetrack`
2. Fill in store listing:
   - Same title, description, screenshots as iOS
   - **Feature graphic:** 1024×500 (more critical than icon on Play)
   - **Content rating questionnaire:** answer honestly — should land at "Everyone"
3. **Data Safety form** — Google's mandatory disclosure:
   - "Personal info collected" → No (it's local-only) ← key advantage
   - "Photos / Videos collected" → No, only stored on device
   - "Audio collected" → No, only stored on device
   - "App activity / location" → No
   - This whole form is dramatically easier because you're local-only
4. **Submit AAB via EAS:**
   ```bash
   eas submit --platform android --profile production
   ```
5. **Internal testing track first** — invite 10–20 emails. Lets you validate everything works before public release.
6. **Production rollout** — start at 5% rollout, watch crash reports for 48 hrs, then 100%.

---

## Phase 8 — Post-launch (week 1)

- Monitor crash reports: Apple → Crashes tab; Google → Android Vitals
- Monitor Anthropic API spend: console.anthropic.com → Usage
- Read every 1-star review and reply to it (under 24 hrs)
- Fix-and-resubmit cycle: bump `version` and `buildNumber` / `versionCode` in app.json, then `eas build` again

---

## Quick reference — useful commands

```bash
# Local dev
npm start                                       # Expo dev server, scan QR with phone
npx expo doctor                                 # Diagnose project issues

# Builds
eas build --platform android --profile preview     # APK for sideloading
eas build --platform ios --profile preview         # Simulator build
eas build --platform android --profile production  # AAB for Play Store
eas build --platform ios --profile production      # IPA for App Store

# Submit
eas submit --platform android --profile production
eas submit --platform ios --profile production

# Updates without re-building (OTA)
eas update --channel production --message "small content fix"
```

---

## Pre-launch checklist

Run through this the night before submitting:

- [ ] All assets exist in `assets/` folder (icon, splash, adaptive-icon, notification-icon)
- [ ] `app.json` has real Anthropic API key
- [ ] `eas.json` `submit.production.ios` has real Apple Team ID + ASC App ID
- [ ] Tested on real Android phone via `eas build --profile preview`
- [ ] Tested on real iPhone via TestFlight (or simulator build)
- [ ] AI Assistant works (asks a real question, gets a real Claude reply)
- [ ] Camera works (Belly Photos, Medical Documents, Voice Recorder)
- [ ] Permissions show the friendly strings from app.json (not Apple's defaults)
- [ ] Multi-child: add a second child, switch active, verify data scopes
- [ ] Backup → export → save to Drive → import on a freshly-installed app → all data restored
- [ ] Privacy Policy URL is live and reachable
- [ ] Terms of Service URL is live and reachable
- [ ] Screenshots taken (3+ per device size)
- [ ] Store listing description finalised
- [ ] Subscription pitch reviewed — only features that exist or are clearly "coming soon"

---

## What's deferred (intentionally — not blocking launch)

- **Razorpay payments** — separate session. App ships free for v1; paid tier flips on later.
- **Server-side Premium gate** — local-only by design.
- **Cross-device family sharing** — local-only by design.
- **Photo book PDF generation** — marked "coming soon" in pitch.
- **Locale translations beyond en/hi** — phased after launch.
- **Country content parity** for non-IN markets — phased after launch.
- **Affiliate baby products marketplace** — phase 2 revenue play.

---

You've built ~75 screens of a comprehensive pregnancy-to-toddler app with India-first cultural depth. Most of the remaining work is now business setup (accounts, store listings, screenshots, reviews) — not code.
