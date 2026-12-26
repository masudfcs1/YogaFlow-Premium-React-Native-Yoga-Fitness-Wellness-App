# Backend & Native Integration Guide

YogaFlow is pre-wired for a **NestJS + PostgreSQL + Prisma** backend via RTK Query (`src/services/api/baseApi.ts`), plus environment-gated adapters for RevenueCat, Apple Health, Health Connect, and remote 3D GLB assets.

## NestJS Endpoints Mapped in `baseApi.ts`

| Method | Path | RTK Query Hook / Action | Tag |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | `login` | — |
| `POST` | `/auth/register` | `register` | — |
| `GET` / `PATCH` | `/users/me` | `getProfile` / `updateProfile` | `Profile` |
| `GET` | `/instructors` | `getInstructors` | `Instructors` |
| `GET` | `/yoga-poses` | `getPoses` | `Poses` |
| `GET` | `/workout-programs` | `getWorkoutPrograms` | `Workouts` |
| `GET` / `POST` | `/custom-routines` | `getCustomRoutines` / `saveCustomRoutine` | `Routines` |
| `GET` | `/weekly-schedules` | `getWeeklyPlans` | `WeeklyPlan` |
| `POST` | `/workout-history` | `syncWorkoutSession` | `Sessions`, `Analytics` |
| `GET` | `/analytics/summary` | `getDailyAnalytics` | `Analytics` |
| `PUT` | `/fitness-tracking/wellness` | `syncWellnessLog` | `Wellness` |
| `POST` | `EXPO_PUBLIC_AI_PATH` | `sendAiCoachMessage` | `AiCoach` |
| `GET` | `/challenges` | `getChallenges` | `Challenges` |
| `GET` | `/community/posts` | `getCommunityFeed` | `Community` |
| `PUT` | `/notifications/preferences` | `updateNotificationPrefs` | `Notifications` |
| `GET` | `/subscriptions/status` | `getSubscriptionStatus` | `Subscription` |

Authorization headers are automatically injected from `expo-secure-store` (`Authorization: Bearer <token>`).

## Third-Party Native Integrations

- **RevenueCat** (`src/services/subscriptions/subscriptionService.ts`): Set `EXPO_PUBLIC_REVENUECAT_IOS_KEY` and `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` and install `react-native-purchases` in an EAS development build.
- **Apple Health & Health Connect** (`src/services/health/healthService.ts`): Consent state is stored locally. Native syncing activates when HealthKit / Health Connect config plugins are added in an EAS development build.
- **Push Notifications** (`src/services/notifications/notificationService.ts`): Uses `expo-notifications` with daily trigger scheduling on iOS/Android.
