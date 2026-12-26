import { describe, expect, test } from '@jest/globals';
import {
  calculateBmi,
  calculateStreak,
  calculateXpLevel,
  estimateCalories,
  sessionsToCsv,
  shiftDateKey,
} from '@/utils/fitness';
import { buildLocalAiCoachReply } from '@/features/ai-coach/aiCoachEngine';
import { generatePersonalizedWeeklyPlan } from '@/features/onboarding/planGenerator';
import { createInitialUser } from '@/store/slices/appSlice';
import {
  addScheduledWorkout,
  createDefaultWeeklyPlan,
  duplicateCustomRoutine,
  initialPlannerState,
  moveScheduledWorkout,
  plannerReducer,
  saveCustomRoutine,
} from '@/store/slices/plannerSlice';
import {
  addWaterMl,
  clearSamplePreviewData,
  fitnessReducer,
  initialFitnessState,
  loadSamplePreviewData,
  recordWorkoutSession,
} from '@/store/slices/fitnessSlice';
import { YOGA_POSES } from '@/features/yoga-poses/data/poses';
import { INSTRUCTORS } from '@/features/instructors/data/instructors';
import { WORKOUT_CATEGORIES, WORKOUT_PROGRAMS } from '@/features/explore/data/workouts';
import { saveSnapshotSync, loadSnapshotSync, clearAllLocalData } from '@/services/storage/localStorage';
import { resolveInstructorGlbAsset } from '@/features/instructors/glbAssetRegistry';
import {
  buildEdlJson,
  buildSrtCaptions,
  computeMotionTransform,
  computeRampedStepDelta,
  createSampleYogaReelProject,
  estimateExportSizeMb,
  getActiveClipAtTime,
  getProjectTotalDuration,
  reorderClips,
  splitClipAtTime,
} from '@/features/video-studio/presets';
import {
  duplicateVideoProject,
  initialVideoStudioState,
  redoVideoEdit,
  undoVideoEdit,
  updateActiveProject,
  videoStudioReducer,
} from '@/store/slices/videoStudioSlice';
import type { WorkoutSession } from '@/types/domain';

describe('Yoga Slim Domain Utilities & Engines', () => {
  test('catalog covers all required 15+ poses, 3 instructors, and 18 categories', () => {
    expect(YOGA_POSES.length).toBeGreaterThanOrEqual(18);
    expect(INSTRUCTORS.length).toBe(3);
    expect(WORKOUT_CATEGORIES.length).toBe(18);
    expect(WORKOUT_PROGRAMS.length).toBeGreaterThanOrEqual(18);
    const ids = new Set(WORKOUT_PROGRAMS.map((w) => w.category));
    WORKOUT_CATEGORIES.forEach((c) => {
      expect(ids.has(c.id)).toBe(true);
    });
  });

  test('calculateBmi returns accurate rounded BMI and category', () => {
    const res = calculateBmi(168, 62);
    expect(res.value).toBeCloseTo(22.0, 1);
    expect(res.category).toBe('Healthy range');
  });

  test('estimateCalories uses MET formula correctly', () => {
    expect(estimateCalories(1800, 60, 3.5)).toBe(105);
    expect(estimateCalories(0, 65, 3.2)).toBe(0);
  });

  test('calculateStreak computes current and longest streaks accurately', () => {
    const makeSession = (offset: number): WorkoutSession => ({
      id: `s_${offset}`,
      sourceId: 'wk_refresh_flow',
      sourceType: 'program',
      title: 'Flow',
      category: 'morning',
      instructorId: 'inst_maya',
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      dateKey: shiftDateKey(offset),
      durationSec: 900,
      completedPoses: 6,
      totalPoses: 6,
      estimatedCalories: 90,
      setsCompleted: 5,
      totalSets: 5,
      effortRating: 4,
      xpEarned: 90,
    });

    const streak = calculateStreak([makeSession(0), makeSession(-1), makeSession(-2), makeSession(-5)]);
    expect(streak.currentStreak).toBe(3);
    expect(streak.longestStreak).toBe(3);
  });

  test('calculateXpLevel progresses cleanly', () => {
    const lv = calculateXpLevel(500);
    expect(lv.level).toBe(2);
    expect(lv.currentLevelXp).toBe(50);
  });

  test('sessionsToCsv serializes sample flag cleanly', () => {
    const csv = sessionsToCsv(
      [
        {
          id: 's1',
          sourceId: 'wk_beginners',
          sourceType: 'program',
          title: 'Morning "Flow"',
          category: 'morning',
          instructorId: 'inst_maya',
          startedAt: '2026-12-26T07:00:00Z',
          completedAt: '2026-12-26T07:20:00Z',
          dateKey: '2026-12-26',
          durationSec: 1200,
          completedPoses: 8,
          totalPoses: 8,
          estimatedCalories: 95,
          setsCompleted: 5,
          totalSets: 8,
          effortRating: 4,
          xpEarned: 100,
          isSampleData: true,
        },
      ],
      []
    );
    expect(csv).toContain('"Morning ""Flow"""');
    expect(csv).toContain('true');
  });

  test('AI Coach parses duration and builds a runnable back-relief routine', () => {
    const user = createInitialUser();
    const reply = buildLocalAiCoachReply('I only have 15 minutes for gentle back pain relief', user, []);
    expect(reply.suggestedRoutine).toBeDefined();
    expect(reply.suggestedRoutine?.durationMin).toBe(15);
    expect(reply.suggestedRoutine?.category).toBe('back_pain');
    expect(reply.suggestedRoutine?.instructorId).toBe('inst_clara');
  });

  test('AI Coach reports honest zero-state progress summary', () => {
    const user = createInitialUser();
    const reply = buildLocalAiCoachReply('Summarize my progress', user, []);
    expect(reply.content.toLowerCase()).toContain("haven't logged");
  });

  test('Personalized weekly plan covers all 7 days', () => {
    const plan = generatePersonalizedWeeklyPlan({
      goals: ['weight_loss', 'flexibility'],
      fitnessLevel: 'beginner',
      preferredDurationMin: 20,
      preferredInstructorIds: ['inst_maya'],
    });
    expect(plan.items.length).toBe(7);
    const days = new Set(plan.items.map((i) => i.dayOfWeek));
    expect(days.size).toBe(7);
  });

  test('Planner slice supports add, move day, routine CRUD, and duplicate', () => {
    let state = { ...initialPlannerState, weeklyPlans: [createDefaultWeeklyPlan()] };
    state = plannerReducer(
      state,
      addScheduledWorkout({
        dayOfWeek: 0,
        workoutId: 'wk_office_yoga',
        title: 'Office Break',
        category: 'office',
        instructorId: 'inst_maya',
        durationMin: 10,
        timeOfDay: '13:00',
        status: 'planned',
        reminderEnabled: false,
      })
    );
    const added = state.weeklyPlans[0].items.find((i) => i.title === 'Office Break')!;
    expect(added).toBeDefined();
    state = plannerReducer(state, moveScheduledWorkout({ id: added.id, targetDay: 2 }));
    expect(state.weeklyPlans[0].items.find((i) => i.id === added.id)?.dayOfWeek).toBe(2);

    state = plannerReducer(
      state,
      saveCustomRoutine({
        id: 'rtn_1',
        name: 'My Flow',
        category: 'morning',
        instructorId: 'inst_maya',
        warmupSec: 30,
        cooldownSec: 30,
        steps: [{ id: 'st1', poseId: 'mountain', durationSec: 45, restAfterSec: 10 }],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    );
    state = plannerReducer(state, duplicateCustomRoutine('rtn_1'));
    expect(state.customRoutines.length).toBe(2);
  });

  test('Fitness slice strictly separates sample preview data from real sessions', () => {
    let state = initialFitnessState;
    state = fitnessReducer(state, loadSamplePreviewData());
    expect(state.sessions.length).toBeGreaterThan(0);
    expect(state.sessions.every((s) => s.isSampleData)).toBe(true);

    state = fitnessReducer(
      state,
      recordWorkoutSession({
        id: 'real_1',
        sourceId: 'wk_beginners',
        sourceType: 'program',
        title: 'Yoga For Beginners',
        category: 'beginner',
        instructorId: 'inst_maya',
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        dateKey: shiftDateKey(0),
        durationSec: 1200,
        completedPoses: 9,
        totalPoses: 9,
        estimatedCalories: 96,
        setsCompleted: 5,
        totalSets: 9,
        effortRating: 4,
        xpEarned: 120,
      })
    );
    state = fitnessReducer(state, clearSamplePreviewData());
    expect(state.sessions.length).toBe(1);
    expect(state.sessions[0].id).toBe('real_1');

    state = fitnessReducer(state, addWaterMl({ amountMl: 500 }));
    expect(state.wellnessLogs[shiftDateKey(0)].waterMl).toBeGreaterThanOrEqual(500);
  });

  test('Local persistence envelope saves and restores cleanly', async () => {
    const key = '@yoga_slim/test_v1';
    const saved = saveSnapshotSync({ streak: 7, user: 'Elena' }, key);
    expect(saved).toBe(true);
    const loaded = loadSnapshotSync<{ streak: number; user: string }>(key);
    expect(loaded?.data.streak).toBe(7);
    expect(loaded?.data.user).toBe('Elena');
    await clearAllLocalData(key);
    expect(loadSnapshotSync(key)).toBeNull();
  });

  test('GLB asset registry maps all 18 animation clips when CDN URL is provided', () => {
    const inst = { ...INSTRUCTORS[0], glbModelUrl: 'https://cdn.example.com/maya.glb' };
    const desc = resolveInstructorGlbAsset(inst);
    expect(desc).not.toBeNull();
    expect(desc?.modelUrl).toBe('https://cdn.example.com/maya.glb');
    expect(Object.keys(desc?.animationClips ?? {}).length).toBe(18);
  });

  test('Pro Video Studio splits, reorders, tracks duration, and exports EDL JSON', () => {
    const project = createSampleYogaReelProject();
    const total = getProjectTotalDuration(project);
    expect(total).toBeCloseTo(25, 1);

    const active = getActiveClipAtTime(project, 8);
    expect(active.clipIndex).toBe(1);

    const split = splitClipAtTime(project, 3);
    expect(split.length).toBe(project.clips.length + 1);

    const swapped = reorderClips(project.clips, 0, 1);
    expect(swapped[0].id).toBe(project.clips[1].id);

    const edl = JSON.parse(buildEdlJson(project));
    expect(edl.format).toBe('yoga-slim-pro-edl-v1');
    expect(edl.timeline.length).toBe(project.clips.length);

    const srt = buildSrtCaptions(project);
    expect(srt).toContain('00:00:00,000 -->');
    expect(srt).toContain('Tree Balance Intro');
    expect(estimateExportSizeMb(project)).toBeGreaterThan(1);
    expect(computeMotionTransform('ken_burns_in', 1).scale).toBeGreaterThan(1.1);
    expect(computeRampedStepDelta('pulse_slowmo', 0.5)).toBeLessThan(1);
  });

  test('Video Studio Redux slice supports undo, redo, and draft duplication', () => {
    let state = initialVideoStudioState;
    const origName = state.projects[0].name;
    state = videoStudioReducer(state, updateActiveProject({ ...state.projects[0], name: 'Edited Reel' }));
    expect(state.projects[0].name).toBe('Edited Reel');

    state = videoStudioReducer(state, undoVideoEdit());
    expect(state.projects[0].name).toBe(origName);

    state = videoStudioReducer(state, redoVideoEdit());
    expect(state.projects[0].name).toBe('Edited Reel');

    state = videoStudioReducer(state, duplicateVideoProject(state.activeProjectId));
    expect(state.projects.length).toBe(2);
  });
});
