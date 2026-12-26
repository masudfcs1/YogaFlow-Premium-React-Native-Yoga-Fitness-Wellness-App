import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AppLanguage, ThemePreference, UserProfile } from '@/types/domain';
import { createId } from '@/utils/id';

export interface AppState {
  user: UserProfile;
  themePreference: ThemePreference;
  language: AppLanguage;
  favoriteWorkoutIds: string[];
  followedInstructorIds: string[];
  downloadedWorkoutIds: string[];
  unlockedBadgeIds: string[];
  offlineSimulated: boolean;
  lastPersistedAt: string | null;
  hasSeenSamplePrompt: boolean;
  hasCompletedFirstShare: boolean;
}

export function createInitialUser(): UserProfile {
  const now = new Date().toISOString();
  return {
    id: createId('usr'),
    name: 'Elena Vance',
    email: 'elena@yogaslim.local',
    avatarInitials: 'EV',
    avatarColor: '#DDE8CE',
    age: 29,
    heightCm: 168,
    weightKg: 62,
    targetWeightKg: 58,
    fitnessLevel: 'intermediate',
    yogaExperience: 'some',
    goals: ['weight_loss', 'flexibility', 'stress_reduction'],
    preferredDurationMin: 25,
    preferredInstructorIds: ['inst_maya', 'inst_clara'],
    dailyCalorieGoal: 450,
    dailyMinuteGoal: 30,
    dailyWaterGoalMl: 2250,
    isOnboarded: true,
    isAuthenticated: true,
    authProvider: 'guest',
    privacy: {
      publicProfile: true,
      shareWorkoutActivity: true,
      allowFriendRequests: true,
      showOnLeaderboard: true,
    },
    healthSync: {
      appleHealthAuthorized: false,
      healthConnectAuthorized: false,
    },
    createdAt: now,
    updatedAt: now,
  };
}

export const initialAppState: AppState = {
  user: createInitialUser(),
  themePreference: 'light',
  language: 'en',
  favoriteWorkoutIds: ['wk_refresh_flow', 'wk_beginners'],
  followedInstructorIds: ['inst_maya'],
  downloadedWorkoutIds: ['wk_refresh_flow', 'wk_beginners', 'wk_50_fun_easy'],
  unlockedBadgeIds: [],
  offlineSimulated: false,
  lastPersistedAt: null,
  hasSeenSamplePrompt: false,
  hasCompletedFirstShare: false,
};

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'YS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const appSlice = createSlice({
  name: 'app',
  initialState: initialAppState,
  reducers: {
    hydrateApp: (_state, action: PayloadAction<Partial<AppState>>) => ({
      ...initialAppState,
      ...action.payload,
      user: { ...initialAppState.user, ...(action.payload.user ?? {}) },
    }),
    updateUserProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
      state.user = {
        ...state.user,
        ...action.payload,
        avatarInitials: action.payload.name
          ? deriveInitials(action.payload.name)
          : state.user.avatarInitials,
        updatedAt: new Date().toISOString(),
      };
    },
    setThemePreference: (state, action: PayloadAction<ThemePreference>) => {
      state.themePreference = action.payload;
    },
    setLanguage: (state, action: PayloadAction<AppLanguage>) => {
      state.language = action.payload;
    },
    toggleFavoriteWorkout: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.favoriteWorkoutIds.includes(id)) {
        state.favoriteWorkoutIds = state.favoriteWorkoutIds.filter((x) => x !== id);
      } else {
        state.favoriteWorkoutIds.push(id);
      }
    },
    toggleFollowInstructor: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.followedInstructorIds.includes(id)) {
        state.followedInstructorIds = state.followedInstructorIds.filter((x) => x !== id);
      } else {
        state.followedInstructorIds.push(id);
      }
    },
    toggleDownloadedWorkout: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.downloadedWorkoutIds.includes(id)) {
        state.downloadedWorkoutIds = state.downloadedWorkoutIds.filter((x) => x !== id);
      } else {
        state.downloadedWorkoutIds.push(id);
      }
    },
    unlockBadge: (state, action: PayloadAction<string>) => {
      if (!state.unlockedBadgeIds.includes(action.payload)) {
        state.unlockedBadgeIds.push(action.payload);
      }
    },
    setOfflineSimulated: (state, action: PayloadAction<boolean>) => {
      state.offlineSimulated = action.payload;
    },
    markPersisted: (state, action: PayloadAction<string>) => {
      state.lastPersistedAt = action.payload;
    },
    markSamplePromptSeen: (state) => {
      state.hasSeenSamplePrompt = true;
    },
    markFirstShare: (state) => {
      state.hasCompletedFirstShare = true;
    },
    signOutUser: (state) => {
      state.user.isAuthenticated = false;
      state.user.updatedAt = new Date().toISOString();
    },
    resetAccountState: () => ({
      ...initialAppState,
      user: { ...createInitialUser(), isOnboarded: false, isAuthenticated: false },
    }),
  },
});

export const {
  hydrateApp,
  updateUserProfile,
  setThemePreference,
  setLanguage,
  toggleFavoriteWorkout,
  toggleFollowInstructor,
  toggleDownloadedWorkout,
  unlockBadge,
  setOfflineSimulated,
  markPersisted,
  markSamplePromptSeen,
  markFirstShare,
  signOutUser,
  resetAccountState,
} = appSlice.actions;

export const appReducer = appSlice.reducer;
