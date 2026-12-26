import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { WeightEntry, WellnessLog, WorkoutSession } from '@/types/domain';
import { getTodayKey, shiftDateKey } from '@/utils/fitness';
import { createId } from '@/utils/id';

export interface ActiveResumeSnapshot {
  workoutId: string;
  sourceType: 'program' | 'custom_routine';
  title: string;
  stepIndex: number;
  elapsedSec: number;
  burnedKcal: number;
  updatedAt: string;
}

export interface FitnessState {
  sessions: WorkoutSession[];
  weightEntries: WeightEntry[];
  wellnessLogs: Record<string, WellnessLog>;
  activeResume: ActiveResumeSnapshot | null;
}

export const initialFitnessState: FitnessState = {
  sessions: [],
  weightEntries: [],
  wellnessLogs: {},
  activeResume: null,
};

function defaultWellnessLog(dateKey: string): WellnessLog {
  return {
    dateKey,
    waterMl: 0,
    sleepHours: 0,
    sleepQuality: 4,
    mood: 'calm',
    stressLevel: 2,
    journalNote: '',
    breathingMinutes: 0,
    meditationMinutes: 0,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Generates clearly flagged sample history (isSampleData: true) ONLY when the user
 * explicitly requests "Load Sample Preview Data" so charts never misrepresent
 * fabricated logs as real user activity.
 */
export function buildSamplePreviewSessions(): WorkoutSession[] {
  const templates = [
    { offset: 0, id: 'wk_refresh_flow', title: 'Total-Body Refresh Flow', category: 'weight_loss' as const, inst: 'inst_maya', dur: 960, kcal: 138, poses: 9 },
    { offset: -1, id: 'wk_morning_slim', title: 'Morning Slim Yoga', category: 'morning' as const, inst: 'inst_maya', dur: 1800, kcal: 175, poses: 10 },
    { offset: -2, id: 'wk_flexibility', title: 'Deep Flexibility Flow', category: 'flexibility' as const, inst: 'inst_clara', dur: 1500, kcal: 112, poses: 7 },
    { offset: -3, id: 'wk_core_strength', title: 'Core Strength Ignition', category: 'core_strength' as const, inst: 'inst_arjun', dur: 2100, kcal: 224, poses: 8 },
    { offset: -4, id: 'wk_evening_calm', title: 'Evening Unwind & Sleep', category: 'evening' as const, inst: 'inst_clara', dur: 1200, kcal: 68, poses: 5 },
    { offset: -6, id: 'wk_power_yoga', title: 'Power Yoga Sculpt', category: 'power' as const, inst: 'inst_arjun', dur: 2400, kcal: 285, poses: 10 },
    { offset: -8, id: 'wk_50_fun_easy', title: '50 Fun and Easy Yoga Pose', category: 'flexibility' as const, inst: 'inst_clara', dur: 1200, kcal: 102, poses: 4 },
    { offset: -10, id: 'wk_beginners', title: 'Yoga For Beginners', category: 'beginner' as const, inst: 'inst_maya', dur: 1200, kcal: 96, poses: 9 },
    { offset: -13, id: 'wk_back_relief', title: 'Back Pain Relief', category: 'back_pain' as const, inst: 'inst_clara', dur: 1080, kcal: 78, poses: 6 },
    { offset: -18, id: 'wk_vinyasa_wave', title: 'Vinyasa Rhythm Wave', category: 'vinyasa' as const, inst: 'inst_maya', dur: 1680, kcal: 192, poses: 8 },
  ];
  return templates.map((tpl) => {
    const dk = shiftDateKey(tpl.offset);
    const iso = `${dk}T07:45:00.000Z`;
    return {
      id: `sample_${dk}_${tpl.id}`,
      sourceId: tpl.id,
      sourceType: 'program',
      title: tpl.title,
      category: tpl.category,
      instructorId: tpl.inst,
      startedAt: iso,
      completedAt: iso,
      dateKey: dk,
      durationSec: tpl.dur,
      completedPoses: tpl.poses,
      totalPoses: tpl.poses,
      estimatedCalories: tpl.kcal,
      setsCompleted: tpl.poses,
      totalSets: tpl.poses,
      effortRating: 4,
      xpEarned: Math.round(tpl.dur / 12),
      isSampleData: true,
    };
  });
}

export function buildSampleWeightEntries(): WeightEntry[] {
  const points = [
    { offset: -28, kg: 64.2 },
    { offset: -21, kg: 63.7 },
    { offset: -14, kg: 63.1 },
    { offset: -7, kg: 62.5 },
    { offset: 0, kg: 62.0 },
  ];
  return points.map((p) => ({
    id: `sample_wt_${shiftDateKey(p.offset)}`,
    dateKey: shiftDateKey(p.offset),
    weightKg: p.kg,
    note: 'Sample preview trend',
    isSampleData: true,
  }));
}

const fitnessSlice = createSlice({
  name: 'fitness',
  initialState: initialFitnessState,
  reducers: {
    hydrateFitness: (_state, action: PayloadAction<Partial<FitnessState>>) => ({
      ...initialFitnessState,
      ...action.payload,
      sessions: action.payload.sessions ?? [],
      weightEntries: action.payload.weightEntries ?? [],
      wellnessLogs: action.payload.wellnessLogs ?? {},
      activeResume: action.payload.activeResume ?? null,
    }),
    recordWorkoutSession: (state, action: PayloadAction<WorkoutSession>) => {
      state.sessions.unshift(action.payload);
      if (state.activeResume?.workoutId === action.payload.sourceId) {
        state.activeResume = null;
      }
    },
    deleteWorkoutSession: (state, action: PayloadAction<string>) => {
      state.sessions = state.sessions.filter((s) => s.id !== action.payload);
    },
    saveActiveResume: (state, action: PayloadAction<ActiveResumeSnapshot | null>) => {
      state.activeResume = action.payload;
    },
    addWeightEntry: (state, action: PayloadAction<{ weightKg: number; dateKey?: string; note?: string }>) => {
      const dateKey = action.payload.dateKey ?? getTodayKey();
      const idx = state.weightEntries.findIndex((e) => e.dateKey === dateKey && !e.isSampleData);
      if (idx >= 0) {
        state.weightEntries[idx] = {
          ...state.weightEntries[idx],
          weightKg: action.payload.weightKg,
          note: action.payload.note,
        };
      } else {
        state.weightEntries.push({
          id: createId('wt'),
          dateKey,
          weightKg: action.payload.weightKg,
          note: action.payload.note,
        });
      }
      state.weightEntries.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    },
    upsertWellnessLog: (
      state,
      action: PayloadAction<{ dateKey?: string; patch: Partial<WellnessLog> }>
    ) => {
      const dk = action.payload.dateKey ?? getTodayKey();
      const prev = state.wellnessLogs[dk] ?? defaultWellnessLog(dk);
      state.wellnessLogs[dk] = {
        ...prev,
        ...action.payload.patch,
        dateKey: dk,
        updatedAt: new Date().toISOString(),
      };
    },
    addWaterMl: (state, action: PayloadAction<{ amountMl: number; dateKey?: string }>) => {
      const dk = action.payload.dateKey ?? getTodayKey();
      const prev = state.wellnessLogs[dk] ?? defaultWellnessLog(dk);
      state.wellnessLogs[dk] = {
        ...prev,
        waterMl: Math.max(0, prev.waterMl + action.payload.amountMl),
        updatedAt: new Date().toISOString(),
      };
    },
    addMindfulMinutes: (
      state,
      action: PayloadAction<{ kind: 'breathing' | 'meditation'; minutes: number; dateKey?: string }>
    ) => {
      const dk = action.payload.dateKey ?? getTodayKey();
      const prev = state.wellnessLogs[dk] ?? defaultWellnessLog(dk);
      state.wellnessLogs[dk] = {
        ...prev,
        breathingMinutes:
          action.payload.kind === 'breathing'
            ? prev.breathingMinutes + action.payload.minutes
            : prev.breathingMinutes,
        meditationMinutes:
          action.payload.kind === 'meditation'
            ? prev.meditationMinutes + action.payload.minutes
            : prev.meditationMinutes,
        updatedAt: new Date().toISOString(),
      };
    },
    loadSamplePreviewData: (state) => {
      state.sessions = [
        ...state.sessions.filter((s) => !s.isSampleData),
        ...buildSamplePreviewSessions(),
      ].sort((a, b) => b.completedAt.localeCompare(a.completedAt));
      state.weightEntries = [
        ...state.weightEntries.filter((w) => !w.isSampleData),
        ...buildSampleWeightEntries(),
      ].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
      const today = getTodayKey();
      if (!state.wellnessLogs[today]) {
        state.wellnessLogs[today] = {
          ...defaultWellnessLog(today),
          waterMl: 1500,
          sleepHours: 7.4,
          sleepQuality: 4,
          mood: 'energized',
          stressLevel: 2,
          breathingMinutes: 5,
          meditationMinutes: 10,
        };
      }
    },
    clearSamplePreviewData: (state) => {
      state.sessions = state.sessions.filter((s) => !s.isSampleData);
      state.weightEntries = state.weightEntries.filter((w) => !w.isSampleData);
    },
    resetFitnessState: () => initialFitnessState,
  },
});

export const {
  hydrateFitness,
  recordWorkoutSession,
  deleteWorkoutSession,
  saveActiveResume,
  addWeightEntry,
  upsertWellnessLog,
  addWaterMl,
  addMindfulMinutes,
  loadSamplePreviewData,
  clearSamplePreviewData,
  resetFitnessState,
} = fitnessSlice.actions;

export const fitnessReducer = fitnessSlice.reducer;
