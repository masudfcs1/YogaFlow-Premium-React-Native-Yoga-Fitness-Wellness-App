# Yoga Slim — Cross-Platform React Native Yoga & Wellness App

Built with **Expo SDK 58**, **React Native**, **TypeScript (strict)**, **Expo Router**, **NativeWind / Tailwind CSS**, **Reanimated**, **React Native SVG**, **Redux Toolkit + RTK Query**, **TanStack Query**, **React Hook Form + Zod**, **Three.js + Expo GL**, **Expo SecureStore / Audio / Speech / Notifications**, and **MMKV / LocalStorage** persistence.

## Key Features

- **Design System**: Minimalist wellness aesthetic matching soft alabaster (`#F6F7F4`), deep forest green (`#163B2A`), sage olive (`#5E7C4B`), soft lime (`#D4E3C2`), and warm cream (`#F2EDE4`) cards — with Light, Dark, and System themes.
- **Navigation**: Custom 5-tab floating pill bottom bar (`Home`, `Explore`, `My Plan`, `Progress`, `Profile`) plus full stack routes for workouts, 3D player, instructors, poses, custom routine builder, AI coach, wellness, challenges, community, notifications, subscriptions, and settings.
- **Realistic 3D & Studio Instructors**: 3 consistent instructors (`Maya Lin`, `Arjun Patel`, `Clara Bennett`) with distinct body proportions, outfits, and hairstyles across all **18 yoga poses** (all 15 requested poses plus Garland, Pigeon, and Reclined Bound Angle). Supports interactive Three.js 3D rotation, Front/Side/Rear/Orbit camera presets, breathing ribcage animation, playback speed (`0.5x–2x`), slow-motion cues, and automatic Studio Pose Guide fallback when WebGL is unavailable.
- **Explore Library**: All 18 yoga categories, live search, difficulty filtering, sorting, saved favorites, and offline indicators.
- **Advanced Workout Player**: Botanical studio backdrop, live MET-estimated calorie burn, vertical floating actions (3D toggle, favorite, ambient sound, mute), elapsed timer + large countdown clock, sets, rest intervals, voice instructions (`expo-speech`), synthesized WebAudio ambient soundscapes, and celebratory completion summary saving live sessions.
- **Strong Local Persistence**: Versioned, checksum-validated local snapshot storage using **MMKV** on native dev builds with automatic **AsyncStorage / Web LocalStorage** fallback, plus **Expo SecureStore** for auth tokens.
- **Honest Analytics**: Zero fake activity masquerading as real user data — new accounts start clean and track real sessions live. Users can explicitly load and clear clearly badged `SAMPLE` preview entries to explore charts.
- **Weekly Planner & Custom Routine Builder**: Mon–Sun calendar and full-week list view, add/complete/skip/reschedule/reorder/notes/reminders/repeat/duplicate plans, and full custom routine CRUD + live pose previews.
- **AI Yoga Coach**: Local conversational coaching engine that parses duration, target areas, goals, and session history to generate runnable routines directly launchable in the player, with persisted chat history.
- **Wellness, Gamification, Community & Subscriptions**: Water/sleep/mood/stress tracking, guided 4-4-4-4 Box & 4-7-8 breathing pacer, daily journal, HealthKit/Health Connect consent adapter, XP levels, badges, challenges, moderated community feed, Expo local notification scheduling, RevenueCat-ready Free / Premium / Annual Pro paywall, and JSON/CSV export.

## NestJS Backend Integration

Copy `.env.example` to `.env` and supply your environment endpoints:

```bash
EXPO_PUBLIC_API_BASE_URL=https://api.yourdomain.com
EXPO_PUBLIC_AI_PATH=/ai-coach/chat
EXPO_PUBLIC_ASSETS_CDN_URL=https://cdn.yourdomain.com/models
EXPO_PUBLIC_REVENUECAT_IOS_KEY=
EXPO_PUBLIC_REVENUECAT_ANDROID_KEY=
```

Never hardcode API URLs, secrets, or tokens. When `EXPO_PUBLIC_API_BASE_URL` is unset, the app operates in full offline-first local mode seamlessly.

## Scripts

```bash
npm start            # Start Expo dev server
npm run web          # Run in web browser
npm run ios          # Launch iOS (requires dev build / simulator)
npm run android      # Launch Android (requires dev build / emulator)
npm run typecheck    # Strict TypeScript check
npm test             # Run Jest unit tests
npx expo export --platform web --output-dir dist-web
```
