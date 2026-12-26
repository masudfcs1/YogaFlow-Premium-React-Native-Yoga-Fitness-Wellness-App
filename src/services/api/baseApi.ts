import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Env } from '@/constants/env';
import { secureStorage } from '@/services/storage/secureStorage';
import type {
  AiChatMessage,
  ChallengeItem,
  CommunityPost,
  CustomRoutine,
  Instructor,
  NotificationPrefs,
  SubscriptionState,
  UserProfile,
  WeeklyPlan,
  WellnessLog,
  WorkoutProgram,
  WorkoutSession,
  YogaPose,
} from '@/types/domain';

/**
 * RTK Query API definition prepared for a NestJS + PostgreSQL + Prisma backend.
 * When EXPO_PUBLIC_API_BASE_URL is unset, the app operates in full offline-first
 * local persistence mode seamlessly.
 */
export const baseApi = createApi({
  reducerPath: 'yogaSlimApi',
  baseQuery: fetchBaseQuery({
    baseUrl: Env.apiBaseUrl || 'https://api.invalid.local',
    timeout: Env.requestTimeoutMs,
    prepareHeaders: async (headers) => {
      const token = await secureStorage.getAccessToken();
      if (token) headers.set('authorization', `Bearer ${token}`);
      headers.set('x-client-platform', 'yoga-slim-expo');
      return headers;
    },
  }),
  tagTypes: [
    'Profile',
    'Instructors',
    'Poses',
    'Workouts',
    'Routines',
    'WeeklyPlan',
    'Sessions',
    'Analytics',
    'Wellness',
    'AiCoach',
    'Challenges',
    'Community',
    'Notifications',
    'Subscription',
  ],
  endpoints: (builder) => ({
    login: builder.mutation<{ accessToken: string; refreshToken: string; user: UserProfile }, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    register: builder.mutation<{ accessToken: string; user: UserProfile }, { name: string; email: string; password: string }>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    getProfile: builder.query<UserProfile, void>({
      query: () => '/users/me',
      providesTags: ['Profile'],
    }),
    updateProfile: builder.mutation<UserProfile, Partial<UserProfile>>({
      query: (body) => ({ url: '/users/me', method: 'PATCH', body }),
      invalidatesTags: ['Profile'],
    }),
    getInstructors: builder.query<Instructor[], void>({
      query: () => '/instructors',
      providesTags: ['Instructors'],
    }),
    getPoses: builder.query<YogaPose[], void>({
      query: () => '/yoga-poses',
      providesTags: ['Poses'],
    }),
    getWorkoutPrograms: builder.query<WorkoutProgram[], { category?: string; search?: string } | void>({
      query: (params) => ({ url: '/workout-programs', params: params || undefined }),
      providesTags: ['Workouts'],
    }),
    getCustomRoutines: builder.query<CustomRoutine[], void>({
      query: () => '/custom-routines',
      providesTags: ['Routines'],
    }),
    saveCustomRoutine: builder.mutation<CustomRoutine, CustomRoutine>({
      query: (body) => ({ url: '/custom-routines', method: 'POST', body }),
      invalidatesTags: ['Routines'],
    }),
    getWeeklyPlans: builder.query<WeeklyPlan[], void>({
      query: () => '/weekly-schedules',
      providesTags: ['WeeklyPlan'],
    }),
    syncWorkoutSession: builder.mutation<WorkoutSession, WorkoutSession>({
      query: (body) => ({ url: '/workout-history', method: 'POST', body }),
      invalidatesTags: ['Sessions', 'Analytics'],
    }),
    getDailyAnalytics: builder.query<{ minutes: number; calories: number; sessions: number }, { range: 'day' | 'week' | 'month' | 'year' }>({
      query: (params) => ({ url: '/analytics/summary', params }),
      providesTags: ['Analytics'],
    }),
    syncWellnessLog: builder.mutation<WellnessLog, WellnessLog>({
      query: (body) => ({ url: '/fitness-tracking/wellness', method: 'PUT', body }),
      invalidatesTags: ['Wellness'],
    }),
    sendAiCoachMessage: builder.mutation<AiChatMessage, { message: string; goalContext: string[] }>({
      query: (body) => ({ url: Env.aiEndpointPath, method: 'POST', body }),
      invalidatesTags: ['AiCoach'],
    }),
    getChallenges: builder.query<ChallengeItem[], void>({
      query: () => '/challenges',
      providesTags: ['Challenges'],
    }),
    getCommunityFeed: builder.query<CommunityPost[], { page?: number }>({
      query: (params) => ({ url: '/community/posts', params }),
      providesTags: ['Community'],
    }),
    updateNotificationPrefs: builder.mutation<NotificationPrefs, NotificationPrefs>({
      query: (body) => ({ url: '/notifications/preferences', method: 'PUT', body }),
      invalidatesTags: ['Notifications'],
    }),
    getSubscriptionStatus: builder.query<SubscriptionState, void>({
      query: () => '/subscriptions/status',
      providesTags: ['Subscription'],
    }),
  }),
});
