# YogaFlow-Premium-React-Native-Yoga-Fitness-Wellness-App

<div align="center">

<img src="./docs/media/yogaflow-logo-mark.png" width="96" alt="YogaFlow App Icon" />

![YogaFlow Logo Lockup](./docs/media/yogaflow-logo-lockup.png)

![YogaFlow Pro Studio Hero Banner](./docs/media/yogaflow-hero-banner.png)

**Cross-Platform React Native Yoga, 3D Pose Instruction, Daily Analytics, AI Coaching & Multi-Track Pro Video Editing Suite**

[![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-163B2A?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-5E7C4B?style=for-the-badge&logo=react&logoColor=white)](https://reactnative.dev)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-Strict%206.0-1E4631?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Three.js 3D](https://img.shields.io/badge/3D-Three.js%20%2B%20Expo%20GL-4F6C3E?style=for-the-badge)](https://threejs.org)
[![Redux Toolkit](https://img.shields.io/badge/State-Redux%20Toolkit%20%2B%20RTKQ-163B2A?style=for-the-badge&logo=redux&logoColor=white)](https://redux-toolkit.js.org)
[![Tests](https://img.shields.io/badge/Jest-15%2F15%20Passing-5E7C4B?style=for-the-badge&logo=jest&logoColor=white)](./src/__tests__/yogaSlim.test.ts)
[![Expo Doctor](https://img.shields.io/badge/Expo%20Doctor-20%2F20-1E4631?style=for-the-badge)](./package.json)

[Brand Identity](#-brand-identity--app-icons) • [Watch Showcase Video](#-feature-showcase-video) • [Screenshot Gallery](#-full-app-screenshot-gallery) • [Pro Video Studio](#-pro-video-editing-studio) • [Architecture](#-architecture) • [Docs](#-documentation-suite)

</div>

---

## Table of Contents

- [Overview](#-overview)
- [Feature Showcase Video](#-feature-showcase-video)
- [Full App Screenshot Gallery](#-full-app-screenshot-gallery)
- [Pro Video Editing Studio](#-pro-video-editing-studio)
- [Complete Feature Matrix](#-complete-feature-matrix)
- [Architecture](#-architecture)
- [Honest Data & Local Persistence](#-honest-data--local-persistence)
- [Project Structure](#-project-structure)
- [Environment Configuration](#-environment-configuration)
- [Getting Started](#-getting-started)
- [Verification & Testing](#-verification--testing)
- [Documentation Suite](#-documentation-suite)
- [Production Readiness & Integration Notes](#-production-readiness--integration-notes)

---

## Overview

**YogaFlow (Yoga Slim)** is a production-structured cross-platform mobile and web wellness application crafted for **iOS, Android, and Web** with **Expo SDK 58**, **Expo Router**, **TypeScript strict mode**, **NativeWind / Tailwind CSS**, **Reanimated**, **React Native SVG**, **Redux Toolkit + RTK Query**, **TanStack Query**, **React Hook Form + Zod**, and **Three.js / Expo GL**.

The visual identity uses a minimalist wellness palette — soft alabaster (`#F6F7F4`), deep forest green (`#163B2A`), sage olive (`#5E7C4B`), soft lime (`#D4E3C2`), and warm cream (`#F2EDE4`) — paired with **Light, Dark, and System** themes, **`Plus Jakarta Sans`** typography, tabular numeric timers, and a custom floating pill 5-tab bar featuring a lotus SVG emblem.

---

## Brand Identity & App Icons

Custom sculpted lotus-breath brand emblem generated natively across iOS App Store (`1024×1024`), Android Adaptive & Monochrome (`512×512`), Launch Splash (`512×512`), Web Favicon (`64×64`), and reusable React Native SVG components (`src/components/common/BrandLogo.tsx`).

![YogaFlow Brand Identity & App Icons Sheet](./docs/media/yogaflow-app-icon-sheet.png)

| Asset | Path | Spec |
| :--- | :--- | :--- |
| **App Store Icon** | [`assets/images/icon.png`](./assets/images/icon.png) | `1024 × 1024` PNG (Deep Forest `#163B2A`) |
| **Splash Emblem** | [`assets/images/splash-icon.png`](./assets/images/splash-icon.png) | `512 × 512` PNG |
| **Android Adaptive FG** | [`assets/images/android-icon-foreground.png`](./assets/images/android-icon-foreground.png) | `512 × 512` PNG |
| **Android Monochrome** | [`assets/images/android-icon-monochrome.png`](./assets/images/android-icon-monochrome.png) | `512 × 512` PNG |
| **Web Favicon** | [`assets/images/favicon.png`](./assets/images/favicon.png) | `64 × 64` PNG |
| **In-App Logo Component** | [`src/components/common/BrandLogo.tsx`](./src/components/common/BrandLogo.tsx) | `BrandMark` & `BrandLogo` (`forest`/`lime`/`light`/`mono`) |

---

## Feature Showcase Video

> **Full 17-second HD Walkthrough (1280×720 VP8 WebM):**  
> [▶ Play / Download `docs/media/yogaflow-pro-showcase.webm`](./docs/media/yogaflow-pro-showcase.webm)

<video src="./docs/media/yogaflow-pro-showcase.webm" controls muted width="100%"></video>

| 1. Home & Explore Library | 2. Player & 3D Instructors |
| :---: | :---: |
| ![Home & Explore Slide](./docs/media/slide-01-home-explore.png) | ![Player & 3D Slide](./docs/media/slide-02-player-3d.png) |

| 3. Pro Multi-Track Video Studio | 4. Planner, Routines & Analytics |
| :---: | :---: |
| ![Pro Video Studio Slide](./docs/media/slide-03-video-studio.png) | ![Planner & Analytics Slide](./docs/media/slide-04-planner-analytics.png) |

<p align="center">
  <img src="./docs/media/slide-05-ai-wellness.png" width="72%" alt="AI Coach, Wellness & Rewards Slide" />
</p>

---

## Full App Screenshot Gallery

![Complete 12-Screen YogaFlow Gallery](./docs/media/yogaflow-full-gallery.png)

### Individual Screen Previews

| Home (`Your Summary`) | Workout Detail (`Sections`) | Workout Player (`Live`) | Pro Video Studio (`Editor`) |
| :---: | :---: | :---: | :---: |
| ![Home](./docs/media/01-home.png) | ![Workout Detail](./docs/media/02-workout-detail.png) | ![Workout Player](./docs/media/03-workout-player.png) | ![Pro Video Studio](./docs/media/04-video-studio.png) |

| Explore (`18 Categories`) | Weekly Planner | Daily Analytics | 3D Yoga Poses (`WebGL`) |
| :---: | :---: | :---: | :---: |
| ![Explore](./docs/media/05-explore.png) | ![Weekly Plan](./docs/media/06-weekly-plan.png) | ![Analytics](./docs/media/07-analytics.png) | ![3D Poses](./docs/media/08-poses-3d.png) |

| AI Yoga Coach | Daily Wellness Suite | Challenges & XP | Subscriptions |
| :---: | :---: | :---: | :---: |
| ![AI Coach](./docs/media/09-ai-coach.png) | ![Wellness](./docs/media/10-wellness.png) | ![Challenges](./docs/media/11-challenges.png) | ![Subscriptions](./docs/media/13-subscriptions.png) |

| Routine Builder | Community Feed | Profile | Settings & Data |
| :---: | :---: | :---: | :---: |
| ![Routine Builder](./docs/media/15-routine-builder.png) | ![Community](./docs/media/14-community.png) | ![Profile](./docs/media/12-profile.png) | ![Settings](./docs/media/16-settings.png) |

| Branded Onboarding | Branded Sign-In |
| :---: | :---: |
| ![Onboarding](./docs/media/17-onboarding.png) | ![Login](./docs/media/18-login.png) |

---

## Pro Video Editing Studio

Accessible from **Home → Pro Video Studio**, **Explore → Studio**, **Profile → Pro Video Studio**, or one-tap **Create Reel in Pro Studio** on workout completion (`/video-studio`).

| Capability | What Is Implemented |
| :--- | :--- |
| **Multi-Track Timeline** | Video/pose clip blocks, text overlay bar, audio waveform strip, clickable scrub progress bar, clip jump & loop transport |
| **Clip Manipulation** | Import real videos (`expo-image-picker` / Web file picker), add studio pose clips, **Split at Playhead**, **Trim In/Out**, reorder left/right, duplicate, delete |
| **Speed & Ramp Curves** | `0.25x` ultra slow-mo to `4x` time-lapse plus dynamic speed ramp curves (**Linear**, **Ease In**, **Ease Out**, **Slow-Mo Dip**) |
| **Color Grading & LUTs** | 7 presets (**Natural**, **Sage Calm**, **Warm Cream**, **Forest Film**, **Studio Crisp**, **Mono Zen**, **Sunset Flow**) + **LUT Intensity (0–100%)**, Brightness, Contrast, Saturation, Warmth, Fade, Vignette |
| **Motion & Keyframe FX** | Live clip motion presets (**Static**, **Zoom In / Ken Burns**, **Zoom Out**, **Pan L→R**, **Breath Pulse**) and transitions (**Cut**, **Crossfade**, **Soft Dip**, **Sage Wash**, **Zoom**) |
| **Overlays & Composition** | Custom text overlays (position, style, color, timestamps), **Rule-of-Thirds 3×3 Grid**, **PiP Next-Pose Reference**, **Timer HUD**, **Pose Badge**, **Watermark** |
| **Audio Mixing** | Ambient music beds (**Quiet**, **Soft Rain**, **Forest Breeze**, **Singing Bowl**, **Calm Ocean**) with independent **Clip**, **Music**, and **Voiceover** volume steppers |
| **Undo / Redo & Drafts** | 25-step immutable undo/redo history stack, rename/duplicate/delete studio drafts auto-saved locally in MMKV / LocalStorage |
| **Aspect Ratios & Export** | `9:16`, `4:5`, `1:1`, `16:9` · `720p` / `1080p` / `4K` · `24` / `30` / `60 fps` · estimated output MB · **WebM video / PNG frame** export on Web (`MediaRecorder` + Canvas) · **EDL JSON** & auto-generated **`.srt` Captions** cross-platform |

Full editor reference: [`docs/PRO_VIDEO_STUDIO.md`](./docs/PRO_VIDEO_STUDIO.md).

---

## Complete Feature Matrix

| Module | Key Features |
| :--- | :--- |
| **Auth & Onboarding** | Animated 3-slide onboarding, email login/register (`react-hook-form` + `zod`), Apple/Google auth hooks, forgot password, 6-digit OTP, 3-step personalization generating a 7-day plan |
| **Home Dashboard** | Live date & greeting, notification bell dot, KPI calorie ring card (`Est. Kcal`, `Min`, `Sets`), lime coach tip card, Continue Workout resume card, dark forest & cream activity cards, quick-action grid, Pro Video Studio banner, 7-day streak strip, quick `+250 ml` hydration button, instructor carousel |
| **3D & Studio Instructors** | 3 consistent instructors (**Maya Lin**, **Arjun Patel**, **Clara Bennett**) across **18 yoga poses** (all 15 requested poses + Garland, Pigeon, Reclined Bound Angle); live Three.js WebGL/Expo GL rig with drag-to-orbit, `Front`/`Side`/`Rear`/`Orbit`, breathing ribcage motion, speed `0.5x–2x`, GLB CDN loader registry, and automatic Studio Guide fallback |
| **Explore & Detail** | All **18 categories**, **19 structured programs**, live search, difficulty filters, sorting, favorites, offline toggles, stacked pose section cards with `Start` pills |
| **Workout Player** | Botanical studio backdrop, pause/resume, live MET calories, vertical floating actions (3D toggle, favorite, ambient audio, mute), `ELAPSED` / countdown / `SETS`, rest intervals, `expo-speech` voice guidance, WebAudio ambient synthesis, confetti completion summary + `"Create Reel in Pro Studio"` |
| **Weekly Planner** | Mon–Sun calendar and full-week list views, add/complete/skip/reschedule day/reorder/notes/reminders/repeat weekly/duplicate plan |
| **Custom Routine Builder** | Create, edit, duplicate, delete routines; choose instructor/category/warm-up/cooldown; add/remove/reorder poses; edit per-pose duration & rest; live pose preview; add directly to weekly schedule |
| **Daily Analytics** | Day/Week/Month/Year tabs, week-over-week comparison, SVG bar chart, weight line chart, completion & XP rings, 10-week heatmap, PRs, CSV export, clearly badged `SAMPLE` preview toggle |
| **AI Yoga Coach** | Local conversational coach parsing duration, goals, body area, and session history to build runnable routines directly launchable in the player, with persisted chat history |
| **Wellness Suite** | Water intake, sleep hours, mood check-in, stress level, guided **4-4-4-4 Box** & **4-7-8 Calm** breathing pacer, meditation timer, daily journal, rest-day advice, Apple Health / Health Connect consent adapter |
| **Gamification & Social** | Streaks, XP levels, 7 dynamic badges, weekly/monthly/community challenges, leaderboard (sample peers flagged), moderated community feed (posts, likes, comments, report/hide) |
| **Notifications & Plans** | Expo local notification scheduling + 7 granular toggles; Free / Premium / Annual Pro comparison, monthly/annual toggle, free trial, restore, cancel, purchase history (RevenueCat-ready) |
| **Settings & Privacy** | Profile/body specs, Light/Dark/System themes, `EN`/`ES`/`FR` language switch, privacy toggles, offline simulator, storage engine/size readout, full JSON backup export, delete account & wipe |

---

## Architecture

```mermaid
flowchart TD
    UI["Expo Router Screens (src/app/)"] --> Comp["Reusable Design System & SVG Art (src/components/)"]
    UI --> Studio["Pro Video Studio & Three.js 3D Engine (src/features/)"]
    UI --> Store["Redux Toolkit Store (src/store/)"]
    Store --> AppSlice["app / planner / fitness / social / videoStudio"]
    Store --> RTKQ["RTK Query (baseApi.ts)"]
    Store --> Persist["Checksum-Validated Persistence Middleware"]
    Persist --> MMKV["MMKV (Native Dev Build) / AsyncStorage / localStorage"]
    UI --> Secure["Expo SecureStore (Auth Tokens)"]
    UI --> Native["Expo Speech · Audio · Notifications · ImagePicker · Sharing"]
    RTKQ --> NestJS["NestJS + PostgreSQL + Prisma Backend (via .env)"]
    Studio --> CDN["Remote GLB/GLTF Model CDN (Optional)"]
```

Deep dive: [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) and [`docs/API_INTEGRATION.md`](./docs/API_INTEGRATION.md).

---

## Honest Data & Local Persistence

- **Zero fake activity masquerading as real logs**: Fresh accounts start truthfully at `0` workouts / `0` calories / `0` streak. Users can optionally tap **Preview** to load sample sessions, every one of which is flagged `isSampleData: true`, badged `SAMPLE`, and removable in one tap.
- **Estimated fitness metrics**: Calories (`MET × weight_kg × hours`) and BMI are clearly labeled as estimates.
- **Strong checksum-validated storage**: Every state update debounces into a versioned `{ schemaVersion, savedAt, checksum, data }` envelope backed by **MMKV** on native builds and **`AsyncStorage` / `window.localStorage`** fallback on Expo Go and Web. Corrupted payloads are safely rejected.

---

## Project Structure

```text
YogaFlow/
├── app.json                         # Expo SDK 58 config, plugins, permissions, scheme
├── docs/
│   ├── PRO_VIDEO_STUDIO.md          # Complete Pro Video Studio documentation
│   ├── ARCHITECTURE.md              # State, persistence, 3D & navigation architecture
│   ├── API_INTEGRATION.md           # NestJS / Prisma / RevenueCat / Health integration
│   ├── TESTING_AND_DEPLOYMENT.md    # Jest, typecheck, bundles & EAS guide
│   └── media/                       # Real app screenshots, hero banner, slides & WebM video
├── src/
│   ├── __tests__/                   # Jest unit tests + RN/Expo mocks
│   ├── app/                         # Expo Router routes ((auth), (tabs), stack & modal screens)
│   ├── components/                  # Common UI, cards, charts, animations, forms, tab bar, SVG poses
│   ├── constants/                   # Environment config & i18n dictionaries (en/es/fr)
│   ├── features/                    # video-studio, yoga-poses, instructors, explore, ai-coach, etc.
│   ├── hooks/                       # useAppTheme & typed Redux hooks
│   ├── services/                    # RTK Query API, storage, secureStorage, audio, notifications, health, export
│   ├── store/                       # Redux store, 5 slices & persistence middleware
│   ├── theme/                       # Design tokens, LightTheme & DarkTheme
│   ├── types/                       # Strict domain TypeScript types
│   └── utils/                       # Fitness formulas, formatters, CSV exporter, ID helper
├── .env.example                     # Safe environment variable template
└── package.json
```

---

## Environment Configuration

Copy `.env.example` to `.env` when connecting cloud services (never commit secrets):

| Variable | Purpose | Default |
| :--- | :--- | :--- |
| `EXPO_PUBLIC_ENV` | `development` / `staging` / `production` | `development` |
| `EXPO_PUBLIC_API_BASE_URL` | NestJS API base URL (unset = offline-first local mode) | `""` |
| `EXPO_PUBLIC_AI_PATH` | AI Coach endpoint path | `/ai-coach/chat` |
| `EXPO_PUBLIC_ASSETS_CDN_URL` | Optional CDN root for remote mocap `.glb` instructors | `""` |
| `EXPO_PUBLIC_REVENUECAT_IOS_KEY` | RevenueCat iOS public SDK key | `""` |
| `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` | RevenueCat Android public SDK key | `""` |
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | OAuth client ID for Google Sign-In | `""` |

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start Expo dev server
npm start

# 3. Launch target platform
npm run web        # Browser preview
npm run ios        # iOS simulator / dev build
npm run android    # Android emulator / dev build
```

---

## Verification & Testing

| Command | Purpose | Latest Result |
| :--- | :--- | :--- |
| `npm run typecheck` | Strict TypeScript (`tsc --noEmit`) | **0 errors** |
| `npm test` | Jest unit tests (`src/__tests__/yogaSlim.test.ts`) | **15/15 passed** |
| `npx expo-doctor` | Expo SDK 58 health & compatibility checks | **20/20 passed** |
| `npx expo export --platform web --output-dir dist-web` | Web production bundle | **Passed** |
| `npx expo export --platform ios` | iOS Hermes bytecode bundle | **Passed (9.9 MB)** |
| `npx expo export --platform android` | Android Hermes bytecode bundle | **Passed (10 MB)** |

---

## Documentation Suite

- [`docs/PRO_VIDEO_STUDIO.md`](./docs/PRO_VIDEO_STUDIO.md) — Multi-track timeline, LUTs, speed ramps, motion presets, captions & export pipeline
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Layering, persistence envelope, Three.js / GLB pipeline, routing
- [`docs/API_INTEGRATION.md`](./docs/API_INTEGRATION.md) — NestJS endpoints, JWT refresh headers, RevenueCat & Health adapters
- [`docs/TESTING_AND_DEPLOYMENT.md`](./docs/TESTING_AND_DEPLOYMENT.md) — Testing strategy, bundle checks, EAS Build / Submit / Update

---

## Production Readiness & Integration Notes

- **3D Models**: Ships with a real-time articulated Three.js instructor rig + GLB CDN registry + consistent vector Studio Pose Guides. Drop in rigged motion-captured `.glb` studio files via `EXPO_PUBLIC_ASSETS_CDN_URL` with zero UI rewrites.
- **Video Rendering**: Web supports real Canvas + `MediaRecorder` WebM clip export (with PNG frame fallback) plus EDL JSON and SRT captions. Native H.264 MP4 encoding requires attaching an FFmpeg native module in an EAS development build.
- **Native SDKs**: Apple Health / Health Connect, RevenueCat store billing, and live push tokens require EAS development builds and their respective environment keys / entitlements.

---

<div align="center">
  Built with care for calm, consistent movement · Licensed under <a href="./LICENSE">LICENSE</a>
</div>
