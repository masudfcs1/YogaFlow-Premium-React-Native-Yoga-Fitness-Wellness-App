# YogaFlow-Premium-React-Native-Yoga-Fitness-Wellness-App

**Yoga Slim (YogaFlow)** is a cross-platform iOS, Android, and Web yoga, fitness, wellness, and pro video editing studio built with **Expo SDK 58**, **React Native**, **TypeScript (strict)**, **Expo Router**, **NativeWind / Tailwind CSS**, **Reanimated**, **React Native SVG**, **Redux Toolkit + RTK Query**, **TanStack Query**, **React Hook Form + Zod**, **Three.js + Expo GL**, and **MMKV / LocalStorage** strong local persistence.

---

## Highlights & Feature Suite

### Premium Wellness UI/UX
- Minimalist sage green (`#5E7C4B`), deep forest green (`#163B2A`), soft lime (`#D4E3C2`), warm cream (`#F2EDE4`), and alabaster (`#F6F7F4`) palette with Light, Dark, and System themes.
- Custom floating pill 5-tab bottom navigation (**Home**, **Explore**, **My Plan**, **Progress**, **Profile**) with a custom lotus SVG mark and `Plus Jakarta Sans` typography.
- Multi-language UI support (**English**, **Español**, **Français**), skeleton/empty/offline states, error boundary, and responsive mobile-first framing.

### Pro Video Editing Studio (`/video-studio`)
- **Multi-Track Timeline**: Video/pose clip track, text overlay track, and audio waveform bed with tap-to-seek navigation.
- **Clip Editing Tools**: Import gallery videos (`expo-image-picker` / Web file picker), add studio pose clips, **Split at Playhead**, **Trim In/Out**, **Speed Control** (`0.25x` ultra slow-mo → `4x` time-lapse), reorder left/right, duplicate, and delete.
- **Color Grading & LUTs**: 7 cinematic presets (`Natural`, `Sage Calm`, `Warm Cream`, `Forest Film`, `Studio Crisp`, `Mono Zen`, `Sunset Flow`) plus fine controls for Brightness, Contrast, Saturation, Warmth, Fade, and Vignette.
- **Text Overlays & HUD FX**: Custom titles, pose badges, captions, color swatches, start/end timing, plus transitions (`Cut`, `Crossfade`, `Soft Dip`, `Sage Wash`, `Zoom`) and toggleable Timer / Pose / Watermark HUDs.
- **Audio Mixing**: Ambient beds (`Soft Rain`, `Forest Breeze`, `Singing Bowl`, `Calm Ocean`) with Clip Audio, Ambient Music, and Voiceover gain controls.
- **Undo / Redo & Persisted Drafts**: Full 25-step undo/redo history stack, rename, duplicate, and auto-saved drafts persisted locally in MMKV / LocalStorage.
- **Aspect Ratios & Export**: `9:16` Reels, `4:5` Feed, `1:1` Square, `16:9` HD; `720p` / `1080p` / `4K` specs at `24` / `30` / `60 fps`; WebM video / PNG frame rendering via Canvas + `MediaRecorder` on Web; cross-platform **EDL / Timeline JSON** export (`ffmpeg-kit` hook ready for native MP4 rendering).
- One-tap **"Create Reel in Pro Studio"** handoff directly from the Workout Player completion modal.

### Realistic 3D & Studio Yoga Instructors
- 3 consistent instructors (**Maya Lin**, **Arjun Patel**, **Clara Bennett**) across all **18 yoga poses** (all 15 core poses plus Garland, Pigeon, and Reclined Bound Angle).
- Interactive Three.js 3D studio rig (`expo-gl` native + `HTMLCanvasElement` web) with drag-to-orbit, `Front` / `Side` / `Rear` / `Orbit` cameras, breathing ribcage expansion, smooth pose interpolation, and speed control (`0.5x–2x`).
- Automatic fallback to consistent vector Studio Pose Guides when WebGL is unavailable, plus a GLB/GLTF CDN registry (`src/features/instructors/glbAssetRegistry.ts`) ready for remote mocap `.glb` assets.

### Complete Yoga, Analytics, Planning & Wellness Platform
- **Auth & Onboarding**: Animated onboarding, email login/register (RHF + Zod), Apple/Google auth adapters, forgot password, OTP verification, and 3-step personalization generating a 7-day plan.
- **Explore Library**: All 18 yoga categories, 19 programs, search, difficulty filters, sorting, favorites, offline toggles, and stacked pose detail screens.
- **Advanced Workout Player**: Botanical backdrop, live MET-estimated calories, vertical floating actions (3D toggle, favorite, ambient audio, mute), elapsed/countdown timers, sets, rest intervals, `expo-speech` voice cues, WebAudio ambient synthesis, and completion celebration.
- **Weekly Planner & Custom Routine Builder**: Mon–Sun calendar and list views, add/complete/skip/reschedule/reorder/notes/reminders/repeat/duplicate, plus full custom routine CRUD and pose duration/rest editing.
- **Daily Analytics (Honest Tracking)**: Day/Week/Month/Year views, SVG bar/line/ring/heatmap charts, weight & BMI estimates, personal records, CSV export, and clearly badged `SAMPLE` preview toggle (`isSampleData: true`).
- **AI Yoga Coach**: Local conversational coaching engine parsing duration, body area, goals, and session history to build runnable routines directly launchable in the player, with persisted chat history.
- **Wellness, Gamification, Community, Notifications & Subscriptions**: Water/sleep/mood/stress tracking, Box & 4-7-8 breathing pacer, daily journal, Apple Health / Health Connect consent adapter, XP levels, badges, challenges, moderated community feed, Expo local notification scheduling, RevenueCat-ready Free / Premium / Annual Pro paywall, and full JSON backup / account deletion.

---

## Project Architecture

```text
src/
  app/                      # Expo Router screens ((auth), (tabs), workout, player, video-studio, etc.)
  components/               # Reusable UI, charts, animations, forms, floating tab bar, yoga illustrations
  features/                 # Domain modules (video-studio, yoga-poses, instructors, explore, ai-coach, onboarding)
  hooks/                    # Theme & typed Redux hooks
  services/                 # RTK Query API, MMKV/AsyncStorage, SecureStore, audio, notifications, health, export
  store/                    # Redux Toolkit store, slices & checksum-validated persistence middleware
  theme/                    # Design tokens, light/dark themes
  constants/                # Environment config & i18n strings
  types/                    # Strict TypeScript domain models
  utils/                    # Fitness formulas, formatting, CSV exporter
```

---

## NestJS Backend Integration

Copy `.env.example` to `.env` and supply your environment endpoints:

```bash
EXPO_PUBLIC_API_BASE_URL=https://api.yourdomain.com
EXPO_PUBLIC_AI_PATH=/ai-coach/chat
EXPO_PUBLIC_ASSETS_CDN_URL=https://cdn.yourdomain.com/models
EXPO_PUBLIC_REVENUECAT_IOS_KEY=
EXPO_PUBLIC_REVENUECAT_ANDROID_KEY=
EXPO_PUBLIC_GOOGLE_CLIENT_ID=
```

When `EXPO_PUBLIC_API_BASE_URL` is unset, the app runs seamlessly in offline-first local mode.

---

## Getting Started

```bash
npm install
npm start            # Start Expo dev server
npm run web          # Run in browser
npm run ios          # Run on iOS (requires dev build / simulator)
npm run android      # Run on Android (requires dev build / emulator)
npm run typecheck    # Strict TypeScript check
npm test             # Run Jest unit tests
npx expo-doctor      # Verify Expo dependency compatibility
npx expo export --platform web --output-dir dist-web
```
