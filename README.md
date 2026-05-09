# NurtureTrack

Pregnancy-to-toddler companion app. Built India-first with global architecture.
React Native (Expo) + TypeScript + Claude AI Health Assistant.

**Wrexa Technologies LLC** · 2026

---

## What's in this build (v1)

| Area | Status |
|---|---|
| Onboarding (country, language, profile, stage, child) | ✅ Complete |
| Country selector (16 countries — IN + US enabled, rest "Coming soon") | ✅ Complete |
| i18n (English + Hindi) | ✅ Complete, ready for 14+ more languages |
| Pregnancy tracker (week-by-week, country-aware size comparisons) | ✅ Complete |
| Feeding / Sleep / Diaper logs (offline-first) | ✅ Complete |
| Milestone tracker (30 milestones, 5 domains, 0–24 months) | ✅ Complete |
| Vaccine schedule (NIS for India, CDC for USA) | ✅ Complete |
| AI Health Assistant (Claude API, country-grounded, emergency triage) | ✅ Complete |
| Settings (profile, country switch, language switch, sign out) | ✅ Complete |
| Subscription screen (pricing per country) | ✅ Complete (UI; payment provider not connected) |

All data is stored locally on the device (AsyncStorage). No backend required to run the app.

---

## Run it on your phone — 5 minutes

### 1. Install Node.js
Get [Node.js LTS](https://nodejs.org) (v18 or v20). Verify:
```bash
node -v
npm -v
```

### 2. Install dependencies
```bash
cd "c:/Users/Dell/Desktop/nurture track-app"
npm install
```

### 3. Add your Claude API key (for the AI Assistant)
Get a key from https://console.anthropic.com/. Then edit [app.json](app.json) and replace the empty `anthropicApiKey`:

```json
"extra": {
  "anthropicApiKey": "sk-ant-api03-..."
}
```

The app runs without a key — the AI screen just shows a "configure key" message.

### 4. Install Expo Go on your phone
- iPhone: [Expo Go on App Store](https://apps.apple.com/app/expo-go/id982107779)
- Android: [Expo Go on Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

### 5. Start the dev server
```bash
npm start
```

A QR code appears in your terminal. Open Expo Go → "Scan QR" → point at the QR code. App loads on your phone over local Wi-Fi.

> **Tip:** Phone and computer must be on the same Wi-Fi network. If not, run `npm start -- --tunnel`.

---

## Project structure

```
src/
├── components/ui.tsx          Reusable UI primitives (Button, Card, Input, etc.)
├── data/
│   ├── countries.ts           16 countries with currency, vaccine schedule, emergency #
│   ├── milestones.ts          30 WHO milestones across 5 domains, EN+HI
│   ├── pregnancyWeeks.ts      Week-by-week content (country-aware size comparisons)
│   └── vaccines.ts            NIS (India) + CDC (USA) immunization schedules
├── i18n/
│   ├── index.ts               i18next setup
│   └── locales/
│       ├── en.json            English strings
│       └── hi.json            Hindi (हिन्दी) strings
├── navigation/
│   ├── RootNavigator.tsx      Onboarded → Main; not onboarded → Onboarding
│   ├── OnboardingNavigator.tsx
│   └── MainTabs.tsx           Home / Track / Milestones / AI / Settings
├── screens/
│   ├── onboarding/            Welcome → Country → Language → Profile → Stage → Child
│   ├── HomeScreen.tsx         Today's summary, quick actions, pregnancy card
│   ├── TrackScreen.tsx        Feed/sleep/diaper rollups
│   ├── LogFeedScreen.tsx
│   ├── LogSleepScreen.tsx
│   ├── LogDiaperScreen.tsx
│   ├── MilestonesScreen.tsx
│   ├── VaccinesScreen.tsx
│   ├── PregnancyDetailScreen.tsx
│   ├── AssistantScreen.tsx    Claude-powered chat with safety guardrails
│   ├── SettingsScreen.tsx
│   └── SubscriptionScreen.tsx
├── services/
│   └── anthropic.ts           Claude API client + emergency pattern detection
├── store/
│   └── userStore.ts           Zustand store + AsyncStorage persistence
├── utils/
│   └── dates.ts               Pregnancy week, age display, time helpers
├── theme.ts                   Colors, spacing, radii
└── types.ts                   Profile, Child, FeedEntry, etc.
```

---

## Adding a new country

The architecture is country-aware from line one. To enable a new country (e.g. UK):

1. Open [src/data/countries.ts](src/data/countries.ts), find `GB`, set `enabled: true`.
2. Add a vaccine schedule for it in [src/data/vaccines.ts](src/data/vaccines.ts) and route it in `getVaccineSchedule()`.
3. (Optional) Add a localized variant for size comparisons in [src/data/pregnancyWeeks.ts](src/data/pregnancyWeeks.ts).
4. Add translations to a new locale file (e.g. `src/i18n/locales/en-GB.json`) and register it in [src/i18n/index.ts](src/i18n/index.ts).

No code changes needed elsewhere — the app picks up the new country automatically in onboarding and Settings.

---

## What you (founder) need to do before App Store launch

### Required for live deployment

| Step | Cost | Time |
|---|---|---|
| Apple Developer account | $99/yr | 1–2 days for ID verification |
| Google Play Console account | $25 one-time | 1–2 days |
| Anthropic API key with billing | pay-per-use | minutes |
| Domain + privacy policy + terms hosted | $10–20/yr | half day |
| App Store screenshots + description | — | 1 day |
| Medical content review by an OB/GYN + pediatrician | varies | 2–4 weeks |
| Legal review of disclaimers (esp. for India DPDP, USA HIPAA-aligned) | varies | 1–2 weeks |
| Razorpay merchant KYC (India payments) | — | 3–7 days |
| Stripe account (global payments) | — | 1–2 days |
| Firebase project (auth + push notifications) | free tier | 1 hour |

### To wire payments (when ready)

The Subscription screen is built. To take real money:

- **India:** install `react-native-razorpay`, plug in your `RAZORPAY_KEY_ID` from `.env`, replace the `subscribe()` Alert in [src/screens/SubscriptionScreen.tsx](src/screens/SubscriptionScreen.tsx) with `RazorpayCheckout.open(...)`.
- **Global / App Store / Play Store:** use [RevenueCat](https://www.revenuecat.com/) — it handles iOS + Android IAP and gives you a single API.

### To wire auth + cloud sync (when ready)

Currently all data lives on the device. To sync across devices:

- Set up a Firebase project, enable Auth + Firestore.
- Add `firebase` SDK and replace the local store calls in [src/store/userStore.ts](src/store/userStore.ts) with Firestore reads/writes.
- Required for the Family Plan (sharing with partner / grandparents).

### To deploy

```bash
# Install EAS CLI
npm install -g eas-cli
eas login

# Configure
eas build:configure

# Build for iOS (needs Apple Developer account)
eas build --platform ios

# Build for Android
eas build --platform android

# Submit to App Store / Play Store
eas submit --platform ios
eas submit --platform android
```

Full guide: https://docs.expo.dev/build/setup/

---

## Tech stack

| Layer | Tech | Why |
|---|---|---|
| Framework | Expo SDK 51 + React Native 0.74 | Single codebase iOS + Android |
| Language | TypeScript (strict) | Type safety from line one |
| Navigation | React Navigation 6 | Industry standard |
| State | Zustand | Tiny, no boilerplate |
| Storage | AsyncStorage (offline-first) | Works without internet |
| i18n | i18next + react-i18next | Per-string translations, RTL-ready |
| AI | Claude API (Anthropic) | Multilingual medical Q&A |
| Dates | date-fns | Tree-shakable, no Moment |

The architecture is global from day one — all strings externalized, country-aware content layer, RTL-ready styling, no hardcoded currency or vaccine logic.

---

## Safety guardrails in the AI Assistant

The AI has hard-coded safety rules in [src/services/anthropic.ts](src/services/anthropic.ts):

- **Emergency pattern detection** — heavy bleeding, reduced fetal movement, newborn fever, signs of pre-eclampsia, anaphylaxis, suicidal thoughts → app surfaces a country-specific emergency call prompt before the AI even responds.
- **System prompt forbids:** specific medication dosages, telling users symptoms are "fine," inventing studies/statistics, diagnostic conclusions.
- **Country-grounded:** every response is anchored to the user's country (vaccine schedule, drug names, foods, emergency number).

Before launching to real users, **have a licensed OB/GYN and pediatrician review the system prompt and add region-specific guardrails.** This is a legal must.

---

## Roadmap to "App Store live"

### Phase 1 (this build) ✅
Working app, runnable on real device, all core features functional, ready for closed beta.

### Phase 2 — pre-launch (6–8 weeks of YOUR work, not code)
1. Apple Developer + Play Console accounts
2. Privacy policy + terms (lawyer review)
3. Medical advisory: 1 OB/GYN + 1 pediatrician (India + USA)
4. Razorpay + Stripe + RevenueCat accounts
5. Firebase project for auth + push
6. Closed beta with 30 expecting moms in India

### Phase 3 — launch (4–6 weeks)
1. Wire payments + auth
2. App Store + Play Store submissions
3. ASO keyword research
4. First 5 OB/GYN clinic partnerships in India
5. Influencer outreach

### Phase 4 — global expansion
Flip `enabled: true` on UK, Australia, UAE, etc. Add their vaccine schedules. Add their language files. **The app shell is already done.**

---

## Notes

- The `extra.anthropicApiKey` in `app.json` is shipped to clients — for production, route AI calls through your own backend so the key isn't in the app bundle. A simple Express or Cloudflare Worker proxy is sufficient.
- The 16 countries are defined in code but only India + USA are enabled. To enable the rest, see "Adding a new country" above.
- All vaccine schedules in this build are reference simplifications. Have a pediatrician validate the exact schedule for each country before launch.

Built with love for parents around the world.
