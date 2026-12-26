# Architecture Guide

YogaFlow uses a feature-based modular architecture under `src/` with strict TypeScript separation between routing (`src/app/`), reusable UI (`src/components/`), domain logic (`src/features/`), service adapters (`src/services/`), and persisted state (`src/store/`).

## State Slices

| Slice | File | Persisted Data |
| :--- | :--- | :--- |
| `app` | `src/store/slices/appSlice.ts` | User profile, auth state, theme, language, favorites, follows, downloads, offline flag, badges |
| `planner` | `src/store/slices/plannerSlice.ts` | Weekly plans, Mon–Sun scheduled workouts, notes, reminders, custom routines |
| `fitness` | `src/store/slices/fitnessSlice.ts` | Completed workout sessions (`isSampleData` flag supported), weight entries, wellness logs, active resume snapshot |
| `social` | `src/store/slices/socialSlice.ts` | Challenges, AI Coach chat history, community posts/comments/moderation, notification preferences, inbox, subscription state |
| `videoStudio` | `src/store/slices/videoStudioSlice.ts` | Saved video editing drafts, clips, overlays, LUT grades, audio mix (undo/redo kept ephemeral) |

## Persistence Strategy

All state persists through `src/services/storage/localStorage.ts` using a versioned envelope:

```json
{
  "schemaVersion": 1,
  "savedAt": "2026-12-26T13:45:00.000Z",
  "checksum": "a1b2c3d4",
  "data": { "app": {}, "planner": {}, "fitness": {}, "social": {}, "videoStudio": {} }
}
```

- **Native Dev / Production Builds**: Uses `react-native-mmkv` for synchronous low-latency storage.
- **Expo Go Fallback**: Mirrors transparently to `@react-native-async-storage/async-storage`.
- **Web**: Writes synchronously to `window.localStorage`.
- **Secrets / Auth Tokens**: Isolated in `expo-secure-store` (`src/services/storage/secureStorage.ts`).

## 3D Instructor Pipeline

- `src/features/workout-player/components/Instructor3DCore.ts` defines the lighting rig, yoga mat, studio backdrop, articulated humanoid hierarchy, consistent instructor materials/proportions, breathing ribcage oscillation, and camera angle presets (`front`, `side`, `rear`, `orbit`).
- `Instructor3DScene.tsx` renders natively via `expo-gl`.
- `Instructor3DScene.web.tsx` renders on Web via `HTMLCanvasElement`.
- `src/features/instructors/glbAssetRegistry.ts` maps all 18 animation clips to remote `.glb` assets when `EXPO_PUBLIC_ASSETS_CDN_URL` is configured.
- If WebGL context creation fails, both platforms fall back gracefully to `src/components/yoga/YogaPoseIllustration.tsx`.
