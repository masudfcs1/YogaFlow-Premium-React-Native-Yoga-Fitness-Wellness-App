# Testing & Deployment Guide

## Verification Commands

```bash
npm run typecheck                                      # Strict TypeScript (0 errors)
npm test                                               # Jest unit suite (15/15 passing)
npx expo-doctor                                        # Dependency & SDK 58 validation (20/20)
npx expo export --platform web --output-dir dist-web   # Web production bundle
npx expo export --platform ios                         # iOS Hermes bytecode bundle
npx expo export --platform android                     # Android Hermes bytecode bundle
```

## Unit Test Coverage (`src/__tests__/yogaSlim.test.ts`)

1. Complete catalog verification (18 poses, 3 instructors, 18 workout categories)
2. BMI wellness estimation math
3. MET-based calorie burn calculation
4. Current & longest streak calculation
5. XP leveling progression
6. CSV serialization with `isSampleData` preservation
7. AI Coach duration parsing & back-relief routine generation
8. AI Coach honest zero-state progress summary
9. Personalized 7-day weekly plan generator
10. Planner slice CRUD, day move, routine save & duplicate
11. Fitness slice separation of sample preview vs. real user sessions & hydration logging
12. Local storage versioned envelope save, load & clear
13. GLB asset registry clip mapping for all 18 poses
14. Pro Video Studio clip split, reorder, duration, EDL JSON, SRT captions, export size & motion/ramp math
15. Video Studio Redux slice undo, redo & draft duplication

## EAS Build, Submit & OTA Updates

```bash
# Development build (required for MMKV NitroModules, HealthKit, RevenueCat & native GL)
npx eas-cli@latest build --profile development --platform all

# Production store builds
npx eas-cli@latest build --profile production --platform ios
npx eas-cli@latest build --profile production --platform android

# Submit to App Store Connect / Google Play
npx eas-cli@latest submit --platform ios
npx eas-cli@latest submit --platform android

# Ship OTA JS/asset update
npx eas-cli@latest update --branch production
```
