export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatHeaderDate(date = new Date()): string {
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
}

export function formatGreeting(name: string, date = new Date()): string {
  const hour = date.getHours();
  const first = name.trim().split(/\s+/)[0] || 'Yogi';
  if (hour < 12) return `Good morning, ${first}`;
  if (hour < 17) return `Good afternoon, ${first}`;
  return `Good evening, ${first}`;
}

export function formatMinutesLabel(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function formatCompactNumber(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return String(Math.round(value));
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export const DAY_NAMES_FULL = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export const CATEGORY_LABELS: Record<string, string> = {
  weight_loss: 'Weight Loss',
  morning: 'Morning',
  evening: 'Evening',
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  power: 'Power Yoga',
  hatha: 'Hatha',
  vinyasa: 'Vinyasa',
  yin: 'Yin Yoga',
  flexibility: 'Flexibility',
  core_strength: 'Core Strength',
  full_body: 'Full Body',
  back_pain: 'Back Relief',
  neck_shoulder: 'Neck & Shoulder',
  office: 'Office Yoga',
  meditation: 'Meditation',
  breathing: 'Breathing',
};

export const GOAL_LABELS: Record<string, string> = {
  weight_loss: 'Weight loss',
  flexibility: 'Flexibility',
  muscle_strength: 'Muscle strength',
  core_strength: 'Core strength',
  stress_reduction: 'Stress reduction',
  better_posture: 'Better posture',
  overall_wellness: 'Overall wellness',
};
