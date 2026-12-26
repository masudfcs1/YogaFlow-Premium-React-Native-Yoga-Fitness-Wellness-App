import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CustomRoutine, DayOfWeek, ScheduledWorkout, WeeklyPlan } from '@/types/domain';
import { createId } from '@/utils/id';

export interface PlannerState {
  weeklyPlans: WeeklyPlan[];
  activePlanId: string;
  customRoutines: CustomRoutine[];
}

export function createDefaultWeeklyPlan(): WeeklyPlan {
  const now = new Date().toISOString();
  const items: ScheduledWorkout[] = [
    {
      id: 'sch_mon_1',
      dayOfWeek: 0,
      order: 0,
      workoutId: 'wk_morning_slim',
      title: 'Morning Slim Yoga',
      category: 'morning',
      instructorId: 'inst_maya',
      durationMin: 30,
      timeOfDay: '07:00',
      status: 'planned',
      reminderEnabled: true,
      notes: 'Focus on steady nasal breath during Warrior II.',
    },
    {
      id: 'sch_tue_1',
      dayOfWeek: 1,
      order: 0,
      workoutId: 'wk_power_yoga',
      title: 'Power Yoga Sculpt',
      category: 'power',
      instructorId: 'inst_arjun',
      durationMin: 40,
      timeOfDay: '07:30',
      status: 'planned',
      reminderEnabled: true,
    },
    {
      id: 'sch_wed_1',
      dayOfWeek: 2,
      order: 0,
      workoutId: 'wk_flexibility',
      title: 'Deep Flexibility Flow',
      category: 'flexibility',
      instructorId: 'inst_clara',
      durationMin: 25,
      timeOfDay: '18:30',
      status: 'planned',
      reminderEnabled: true,
    },
    {
      id: 'sch_thu_1',
      dayOfWeek: 3,
      order: 0,
      workoutId: 'wk_core_strength',
      title: 'Core Strength Ignition',
      category: 'core_strength',
      instructorId: 'inst_arjun',
      durationMin: 35,
      timeOfDay: '07:30',
      status: 'planned',
      reminderEnabled: true,
    },
    {
      id: 'sch_fri_1',
      dayOfWeek: 4,
      order: 0,
      workoutId: 'wk_full_body',
      title: 'Full Body Balance Flow',
      category: 'full_body',
      instructorId: 'inst_maya',
      durationMin: 45,
      timeOfDay: '17:30',
      status: 'planned',
      reminderEnabled: false,
    },
    {
      id: 'sch_sat_1',
      dayOfWeek: 5,
      order: 0,
      workoutId: 'wk_evening_calm',
      title: 'Evening Unwind & Sleep',
      category: 'evening',
      instructorId: 'inst_clara',
      durationMin: 20,
      timeOfDay: '09:30',
      status: 'planned',
      reminderEnabled: false,
    },
    {
      id: 'sch_sun_1',
      dayOfWeek: 6,
      order: 0,
      workoutId: 'wk_meditation',
      title: 'Recovery & Meditation',
      category: 'meditation',
      instructorId: 'inst_clara',
      durationMin: 15,
      timeOfDay: '10:00',
      status: 'planned',
      reminderEnabled: true,
    },
  ];
  return {
    id: 'plan_primary',
    name: 'Balanced Slim Week',
    repeatWeekly: true,
    items,
    updatedAt: now,
  };
}

export const initialPlannerState: PlannerState = {
  weeklyPlans: [createDefaultWeeklyPlan()],
  activePlanId: 'plan_primary',
  customRoutines: [],
};

const plannerSlice = createSlice({
  name: 'planner',
  initialState: initialPlannerState,
  reducers: {
    hydratePlanner: (_state, action: PayloadAction<Partial<PlannerState>>) => ({
      ...initialPlannerState,
      ...action.payload,
      weeklyPlans:
        action.payload.weeklyPlans && action.payload.weeklyPlans.length > 0
          ? action.payload.weeklyPlans
          : initialPlannerState.weeklyPlans,
    }),
    addScheduledWorkout: (state, action: PayloadAction<Omit<ScheduledWorkout, 'id' | 'order'>>) => {
      const plan = state.weeklyPlans.find((p) => p.id === state.activePlanId) ?? state.weeklyPlans[0];
      if (!plan) return;
      const dayItems = plan.items.filter((i) => i.dayOfWeek === action.payload.dayOfWeek);
      plan.items.push({
        ...action.payload,
        id: createId('sch'),
        order: dayItems.length,
      });
      plan.updatedAt = new Date().toISOString();
    },
    updateScheduledWorkout: (
      state,
      action: PayloadAction<{ id: string; patch: Partial<ScheduledWorkout> }>
    ) => {
      const plan = state.weeklyPlans.find((p) => p.id === state.activePlanId) ?? state.weeklyPlans[0];
      if (!plan) return;
      const idx = plan.items.findIndex((i) => i.id === action.payload.id);
      if (idx >= 0) {
        plan.items[idx] = { ...plan.items[idx], ...action.payload.patch };
        plan.updatedAt = new Date().toISOString();
      }
    },
    removeScheduledWorkout: (state, action: PayloadAction<string>) => {
      const plan = state.weeklyPlans.find((p) => p.id === state.activePlanId) ?? state.weeklyPlans[0];
      if (!plan) return;
      plan.items = plan.items.filter((i) => i.id !== action.payload);
      plan.updatedAt = new Date().toISOString();
    },
    moveScheduledWorkout: (
      state,
      action: PayloadAction<{ id: string; targetDay: DayOfWeek; direction?: 'up' | 'down' }>
    ) => {
      const plan = state.weeklyPlans.find((p) => p.id === state.activePlanId) ?? state.weeklyPlans[0];
      if (!plan) return;
      const item = plan.items.find((i) => i.id === action.payload.id);
      if (!item) return;

      if (action.payload.direction) {
        const sameDay = plan.items
          .filter((i) => i.dayOfWeek === item.dayOfWeek)
          .sort((a, b) => a.order - b.order);
        const pos = sameDay.findIndex((i) => i.id === item.id);
        const swapPos = action.payload.direction === 'up' ? pos - 1 : pos + 1;
        if (swapPos >= 0 && swapPos < sameDay.length) {
          const temp = sameDay[pos].order;
          sameDay[pos].order = sameDay[swapPos].order;
          sameDay[swapPos].order = temp;
        }
      } else {
        item.dayOfWeek = action.payload.targetDay;
        const targetItems = plan.items.filter(
          (i) => i.dayOfWeek === action.payload.targetDay && i.id !== item.id
        );
        item.order = targetItems.length;
      }
      plan.updatedAt = new Date().toISOString();
    },
    toggleRepeatWeekly: (state) => {
      const plan = state.weeklyPlans.find((p) => p.id === state.activePlanId) ?? state.weeklyPlans[0];
      if (!plan) return;
      plan.repeatWeekly = !plan.repeatWeekly;
      plan.updatedAt = new Date().toISOString();
    },
    duplicateActivePlan: (state) => {
      const plan = state.weeklyPlans.find((p) => p.id === state.activePlanId) ?? state.weeklyPlans[0];
      if (!plan) return;
      const copy: WeeklyPlan = {
        ...plan,
        id: createId('plan'),
        name: `${plan.name} (Copy)`,
        items: plan.items.map((item) => ({ ...item, id: createId('sch'), status: 'planned' })),
        updatedAt: new Date().toISOString(),
      };
      state.weeklyPlans.push(copy);
      state.activePlanId = copy.id;
    },
    replaceActivePlanItems: (state, action: PayloadAction<{ name?: string; items: ScheduledWorkout[] }>) => {
      const plan = state.weeklyPlans.find((p) => p.id === state.activePlanId) ?? state.weeklyPlans[0];
      if (!plan) return;
      if (action.payload.name) plan.name = action.payload.name;
      plan.items = action.payload.items;
      plan.updatedAt = new Date().toISOString();
    },
    saveCustomRoutine: (state, action: PayloadAction<CustomRoutine>) => {
      const existing = state.customRoutines.findIndex((r) => r.id === action.payload.id);
      if (existing >= 0) {
        state.customRoutines[existing] = {
          ...action.payload,
          updatedAt: new Date().toISOString(),
        };
      } else {
        state.customRoutines.unshift(action.payload);
      }
    },
    duplicateCustomRoutine: (state, action: PayloadAction<string>) => {
      const found = state.customRoutines.find((r) => r.id === action.payload);
      if (!found) return;
      const now = new Date().toISOString();
      state.customRoutines.unshift({
        ...found,
        id: createId('rtn'),
        name: `${found.name} (Copy)`,
        steps: found.steps.map((s) => ({ ...s, id: createId('stp') })),
        createdAt: now,
        updatedAt: now,
      });
    },
    deleteCustomRoutine: (state, action: PayloadAction<string>) => {
      state.customRoutines = state.customRoutines.filter((r) => r.id !== action.payload);
    },
    resetPlannerState: () => initialPlannerState,
  },
});

export const {
  hydratePlanner,
  addScheduledWorkout,
  updateScheduledWorkout,
  removeScheduledWorkout,
  moveScheduledWorkout,
  toggleRepeatWeekly,
  duplicateActivePlan,
  replaceActivePlanItems,
  saveCustomRoutine,
  duplicateCustomRoutine,
  deleteCustomRoutine,
  resetPlannerState,
} = plannerSlice.actions;

export const plannerReducer = plannerSlice.reducer;
