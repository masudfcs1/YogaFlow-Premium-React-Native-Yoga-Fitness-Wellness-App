import { WORKOUT_PROGRAMS } from '@/features/explore/data/workouts';
import type { DayOfWeek, DifficultyLevel, FitnessGoal, ScheduledWorkout } from '@/types/domain';
import { createId } from '@/utils/id';

/**
 * Generates a realistic 7-day yoga schedule tailored to user goals, experience,
 * preferred duration, and preferred instructors.
 */
export function generatePersonalizedWeeklyPlan(params: {
  goals: FitnessGoal[];
  fitnessLevel: DifficultyLevel;
  preferredDurationMin: number;
  preferredInstructorIds: string[];
}): { name: string; items: ScheduledWorkout[] } {
  const goalSet = new Set(params.goals);
  const picks = WORKOUT_PROGRAMS.filter((wk) => {
    if (params.fitnessLevel === 'beginner' && wk.difficulty === 'advanced') return false;
    return true;
  });

  const scoreWorkout = (wk: (typeof WORKOUT_PROGRAMS)[number]) => {
    let score = 0;
    if (goalSet.has('weight_loss') && (wk.category === 'weight_loss' || wk.category === 'power' || wk.category === 'morning')) score += 4;
    if (goalSet.has('flexibility') && (wk.category === 'flexibility' || wk.category === 'yin')) score += 4;
    if (goalSet.has('core_strength') && wk.category === 'core_strength') score += 5;
    if (goalSet.has('muscle_strength') && (wk.category === 'power' || wk.category === 'full_body')) score += 4;
    if (goalSet.has('stress_reduction') && (wk.category === 'evening' || wk.category === 'meditation' || wk.category === 'breathing')) score += 4;
    if (goalSet.has('better_posture') && (wk.category === 'back_pain' || wk.category === 'neck_shoulder' || wk.category === 'office')) score += 4;
    if (params.preferredInstructorIds.includes(wk.instructorId)) score += 2;
    score -= Math.abs(wk.durationMin - params.preferredDurationMin) / 15;
    return score;
  };

  const ranked = [...picks].sort((a, b) => scoreWorkout(b) - scoreWorkout(a));
  const used = new Set<string>();
  const select = (fallbackId: string) => {
    const found = ranked.find((r) => !used.has(r.id)) ?? WORKOUT_PROGRAMS.find((w) => w.id === fallbackId)!;
    used.add(found.id);
    return found;
  };

  const sundayRecovery =
    WORKOUT_PROGRAMS.find((w) => w.id === 'wk_meditation') ?? WORKOUT_PROGRAMS[0];

  const days: Array<{ day: DayOfWeek; time: string; wk: (typeof WORKOUT_PROGRAMS)[number] }> = [
    { day: 0, time: '07:00', wk: select('wk_morning_slim') },
    { day: 1, time: '07:30', wk: select('wk_power_yoga') },
    { day: 2, time: '18:30', wk: select('wk_flexibility') },
    { day: 3, time: '07:30', wk: select('wk_core_strength') },
    { day: 4, time: '17:30', wk: select('wk_full_body') },
    { day: 5, time: '09:30', wk: select('wk_evening_calm') },
    { day: 6, time: '10:00', wk: sundayRecovery },
  ];

  const primaryGoal = params.goals[0]?.replace(/_/g, ' ') ?? 'balanced wellness';
  return {
    name: `Personalized ${primaryGoal.replace(/\b\w/g, (c) => c.toUpperCase())} Plan`,
    items: days.map((entry) => ({
      id: createId('sch'),
      dayOfWeek: entry.day,
      order: 0,
      workoutId: entry.wk.id,
      title: entry.wk.title,
      category: entry.wk.category,
      instructorId: entry.wk.instructorId,
      durationMin: entry.wk.durationMin,
      timeOfDay: entry.time,
      status: 'planned',
      reminderEnabled: entry.day < 5,
    })),
  };
}
