import type { DifficultyLevel, WeightEntry, WorkoutSession } from '@/types/domain';

/**
 * Estimates BMI from height in cm and weight in kg.
 * Always presented with an "Estimated" wellness disclaimer.
 */
export function calculateBmi(heightCm: number, weightKg: number): {
  value: number;
  category: string;
} {
  if (heightCm <= 0 || weightKg <= 0) return { value: 0, category: 'N/A' };
  const heightM = heightCm / 100;
  const value = Math.round((weightKg / (heightM * heightM)) * 10) / 10;
  let category = 'Healthy range';
  if (value < 18.5) category = 'Below typical range';
  else if (value >= 25 && value < 30) category = 'Slightly above typical';
  else if (value >= 30) category = 'Elevated range';
  return { value, category };
}

/**
 * Estimates calories burned using standard MET formula:
 * kcal = MET * weight(kg) * duration(hours)
 */
export function estimateCalories(
  durationSec: number,
  weightKg: number,
  metValue = 3.2
): number {
  const safeWeight = Math.max(35, weightKg || 65);
  const hours = Math.max(0, durationSec) / 3600;
  return Math.max(0, Math.round(metValue * safeWeight * hours));
}

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateKey(daysDelta: number, from = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() + daysDelta);
  return getTodayKey(d);
}

/**
 * Returns 0 for Monday .. 6 for Sunday.
 */
export function getDayOfWeekIndex(date = new Date()): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  const jsDay = date.getDay(); // 0=Sun..6=Sat
  return ((jsDay + 6) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export function calculateStreak(sessions: WorkoutSession[]): {
  currentStreak: number;
  longestStreak: number;
} {
  if (!sessions.length) return { currentStreak: 0, longestStreak: 0 };
  const dateSet = new Set(sessions.map((s) => s.dateKey));
  const sortedDates = Array.from(dateSet).sort();

  // Longest streak
  let longest = 0;
  let running = 0;
  for (let i = 0; i < sortedDates.length; i++) {
    if (i === 0) {
      running = 1;
    } else {
      const prev = new Date(`${sortedDates[i - 1]}T00:00:00`);
      const curr = new Date(`${sortedDates[i]}T00:00:00`);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
      running = diffDays === 1 ? running + 1 : 1;
    }
    if (running > longest) longest = running;
  }

  // Current streak (counting back from today or yesterday)
  const todayKey = getTodayKey();
  const yesterdayKey = shiftDateKey(-1);
  let cursorOffset = dateSet.has(todayKey) ? 0 : dateSet.has(yesterdayKey) ? -1 : null;
  if (cursorOffset === null) return { currentStreak: 0, longestStreak: longest };

  let current = 0;
  while (dateSet.has(shiftDateKey(cursorOffset))) {
    current++;
    cursorOffset--;
  }
  return { currentStreak: current, longestStreak: longest };
}

export function calculateXpLevel(totalXp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
} {
  const titles = [
    'Seedling',
    'Grounded',
    'Mindful Mover',
    'Sun Saluter',
    'Steady Flow',
    'Balanced Yogi',
    'Radiant Core',
    'Inner Harmony',
    'Studio Guide',
    'Master Flow',
  ];
  const xpPerLevel = 450;
  const level = Math.floor(Math.max(0, totalXp) / xpPerLevel) + 1;
  const currentLevelXp = Math.max(0, totalXp) % xpPerLevel;
  const progress = Math.min(1, currentLevelXp / xpPerLevel);
  const title = titles[Math.min(titles.length - 1, level - 1)] ?? 'Master Flow';
  return { level, title, currentLevelXp, nextLevelXp: xpPerLevel, progress };
}

export function getMetForDifficulty(difficulty: DifficultyLevel): number {
  switch (difficulty) {
    case 'beginner':
      return 2.8;
    case 'intermediate':
      return 3.6;
    case 'advanced':
      return 4.5;
  }
}

export function sessionsToCsv(sessions: WorkoutSession[], weights: WeightEntry[]): string {
  const header = 'Date,Title,Category,DurationSec,CompletedPoses,TotalPoses,EstimatedCalories,EffortRating,XP,SampleData';
  const rows = sessions.map((s) =>
    [
      s.dateKey,
      `"${s.title.replace(/"/g, '""')}"`,
      s.category,
      s.durationSec,
      s.completedPoses,
      s.totalPoses,
      s.estimatedCalories,
      s.effortRating,
      s.xpEarned,
      Boolean(s.isSampleData),
    ].join(',')
  );
  const wHeader = '\n\nWeightDate,WeightKg,Note,SampleData';
  const wRows = weights.map((w) =>
    [w.dateKey, w.weightKg, `"${(w.note ?? '').replace(/"/g, '""')}"`, Boolean(w.isSampleData)].join(',')
  );
  return [header, ...rows, wHeader, ...wRows].join('\n');
}
