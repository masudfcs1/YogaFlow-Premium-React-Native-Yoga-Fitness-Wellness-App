/**
 * Environment-based configuration for Yoga Slim.
 * Never hardcode API URLs, secrets, or production tokens here.
 * Configure via `.env` (EXPO_PUBLIC_*) for NestJS / RevenueCat / AI Coach endpoints.
 */
export const Env = {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '',
  aiEndpointPath: process.env.EXPO_PUBLIC_AI_PATH ?? '/ai-coach/chat',
  cdnAssetsUrl: process.env.EXPO_PUBLIC_ASSETS_CDN_URL ?? '',
  revenueCatIosKey: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '',
  revenueCatAndroidKey: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '',
  googleClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? '',
  environment: (process.env.EXPO_PUBLIC_ENV ?? 'development') as
    | 'development'
    | 'staging'
    | 'production',
  requestTimeoutMs: 12000,
  isBackendConfigured: Boolean(process.env.EXPO_PUBLIC_API_BASE_URL),
} as const;
