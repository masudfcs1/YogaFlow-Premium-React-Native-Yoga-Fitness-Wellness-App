export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type FitnessGoal =
  | 'weight_loss'
  | 'flexibility'
  | 'muscle_strength'
  | 'core_strength'
  | 'stress_reduction'
  | 'better_posture'
  | 'overall_wellness';

export type WorkoutCategory =
  | 'weight_loss'
  | 'morning'
  | 'evening'
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'power'
  | 'hatha'
  | 'vinyasa'
  | 'yin'
  | 'flexibility'
  | 'core_strength'
  | 'full_body'
  | 'back_pain'
  | 'neck_shoulder'
  | 'office'
  | 'meditation'
  | 'breathing';

export type CameraAngle = 'front' | 'side' | 'rear' | 'orbit';
export type AmbientSoundId = 'none' | 'rain' | 'forest' | 'singing_bowl' | 'ocean';
export type ThemePreference = 'light' | 'dark' | 'system';
export type AppLanguage = 'en' | 'es' | 'fr';
export type SubscriptionTier = 'free' | 'premium' | 'annual_pro';
export type RenderMode = '3d' | 'studio';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarInitials: string;
  avatarColor: string;
  avatarUri?: string;
  age: number;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  fitnessLevel: DifficultyLevel;
  yogaExperience: 'none' | 'some' | 'regular' | 'advanced';
  goals: FitnessGoal[];
  preferredDurationMin: number;
  preferredInstructorIds: string[];
  dailyCalorieGoal: number;
  dailyMinuteGoal: number;
  dailyWaterGoalMl: number;
  isOnboarded: boolean;
  isAuthenticated: boolean;
  authProvider: 'email' | 'google' | 'apple' | 'guest';
  privacy: {
    publicProfile: boolean;
    shareWorkoutActivity: boolean;
    allowFriendRequests: boolean;
    showOnLeaderboard: boolean;
  };
  healthSync: {
    appleHealthAuthorized: boolean;
    healthConnectAuthorized: boolean;
    lastSyncedAt?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface JointEuler {
  x: number;
  y: number;
  z: number;
}

/**
 * Standardized humanoid pose rig angles (in radians) shared between the
 * procedural 3D instructor skeleton and GLB retargeting metadata.
 */
export interface PoseRig {
  hipsPos: [number, number, number];
  hips: JointEuler;
  spine: JointEuler;
  chest: JointEuler;
  neck: JointEuler;
  head: JointEuler;
  leftShoulder: JointEuler;
  leftElbow: JointEuler;
  rightShoulder: JointEuler;
  rightElbow: JointEuler;
  leftHip: JointEuler;
  leftKnee: JointEuler;
  leftAnkle: JointEuler;
  rightHip: JointEuler;
  rightKnee: JointEuler;
  rightAnkle: JointEuler;
}

export type PoseId =
  | 'mountain'
  | 'tree'
  | 'warrior_1'
  | 'warrior_2'
  | 'downward_dog'
  | 'cobra'
  | 'childs_pose'
  | 'bridge'
  | 'plank'
  | 'cat_cow'
  | 'triangle'
  | 'chair'
  | 'seated_forward_bend'
  | 'butterfly'
  | 'savasana'
  | 'garland'
  | 'pigeon'
  | 'reclined_bound_angle';

export interface YogaPose {
  id: PoseId;
  name: string;
  sanskritName: string;
  difficulty: DifficultyLevel;
  defaultDurationSec: number;
  metValue: number;
  primaryMuscles: string[];
  benefits: string[];
  alignmentCues: string[];
  breathingCue: string;
  modifications: string;
  voicePrompt: string;
  recommendedAngle: CameraAngle;
  categoryTags: WorkoutCategory[];
  rig: PoseRig;
  glbAnimationClip: string;
  thumbnailBg: 'sage' | 'cream' | 'mint';
}

export interface Instructor {
  id: string;
  name: string;
  role: string;
  gender: 'female' | 'male';
  bio: string;
  specialties: WorkoutCategory[];
  experienceYears: number;
  followersCount: number;
  rating: number;
  voicePitch: number;
  voiceRate: number;
  appearance: {
    skinTone: string;
    hairColor: string;
    hairStyle: 'ponytail' | 'bun' | 'short';
    topColor: string;
    leggingsColor: string;
    accentColor: string;
    shoulderScale: number;
    hipScale: number;
    heightScale: number;
    buildLabel: string;
  };
  glbModelUrl?: string;
  glbFallbackNote: string;
  featuredPoseId: PoseId;
  avatarBg: string;
}

export interface WorkoutPoseStep {
  id: string;
  poseId: PoseId;
  durationSec: number;
  restAfterSec: number;
  sideLabel?: 'Left' | 'Right' | 'Both';
  customCue?: string;
}

export interface WorkoutProgram {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: WorkoutCategory;
  difficulty: DifficultyLevel;
  instructorId: string;
  durationMin: number;
  estimatedCalories: number;
  equipment: string[];
  benefits: string[];
  intensityLabel: 'Low-Intensity' | 'Moderate' | 'High-Intensity' | 'Restorative';
  isFeatured?: boolean;
  isPremium?: boolean;
  rating: number;
  completionsLabel: string;
  cardTone: 'forest' | 'cream' | 'lime';
  heroPoseId: PoseId;
  steps: WorkoutPoseStep[];
}

export interface CustomRoutine {
  id: string;
  name: string;
  category: WorkoutCategory;
  instructorId: string;
  warmupSec: number;
  cooldownSec: number;
  steps: WorkoutPoseStep[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0=Mon .. 6=Sun

export interface ScheduledWorkout {
  id: string;
  dayOfWeek: DayOfWeek;
  dateKey?: string; // optional YYYY-MM-DD override
  order: number;
  workoutId?: string;
  customRoutineId?: string;
  title: string;
  category: WorkoutCategory;
  instructorId: string;
  durationMin: number;
  timeOfDay: string; // "07:00"
  status: 'planned' | 'completed' | 'skipped';
  reminderEnabled: boolean;
  notes?: string;
  completedSessionId?: string;
}

export interface WeeklyPlan {
  id: string;
  name: string;
  repeatWeekly: boolean;
  items: ScheduledWorkout[];
  updatedAt: string;
}

export interface WorkoutSession {
  id: string;
  sourceId: string;
  sourceType: 'program' | 'custom_routine' | 'pose_single';
  title: string;
  category: WorkoutCategory;
  instructorId: string;
  startedAt: string;
  completedAt: string;
  dateKey: string; // YYYY-MM-DD
  durationSec: number;
  completedPoses: number;
  totalPoses: number;
  estimatedCalories: number;
  setsCompleted: number;
  totalSets: number;
  effortRating: 1 | 2 | 3 | 4 | 5;
  feedback?: string;
  xpEarned: number;
  isSampleData?: boolean;
}

export interface WeightEntry {
  id: string;
  dateKey: string;
  weightKg: number;
  note?: string;
  isSampleData?: boolean;
}

export interface WellnessLog {
  dateKey: string;
  waterMl: number;
  sleepHours: number;
  sleepQuality: 1 | 2 | 3 | 4 | 5;
  mood: 'calm' | 'energized' | 'grateful' | 'tired' | 'stressed' | 'focused';
  stressLevel: 1 | 2 | 3 | 4 | 5;
  journalNote: string;
  breathingMinutes: number;
  meditationMinutes: number;
  updatedAt: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  suggestedRoutine?: {
    name: string;
    category: WorkoutCategory;
    durationMin: number;
    instructorId: string;
    steps: WorkoutPoseStep[];
    reasoning: string;
  };
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  period: 'weekly' | 'monthly' | 'community';
  targetValue: number;
  unit: 'sessions' | 'minutes' | 'calories' | 'streak_days' | 'water_days';
  xpReward: number;
  participantsCount: number;
  badgeIcon: string;
  joined: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'streak' | 'sessions' | 'minutes' | 'wellness' | 'social';
  threshold: number;
  unlockedAt?: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorHandle: string;
  authorAvatarBg: string;
  authorInitials: string;
  isInstructor?: boolean;
  createdAt: string;
  content: string;
  workoutTitle?: string;
  workoutDurationMin?: number;
  workoutCalories?: number;
  likes: number;
  likedByMe: boolean;
  comments: Array<{
    id: string;
    authorName: string;
    text: string;
    createdAt: string;
  }>;
  reported?: boolean;
  hidden?: boolean;
}

export interface NotificationPrefs {
  dailyWorkoutReminder: boolean;
  dailyReminderTime: string; // "07:30"
  scheduleReminders: boolean;
  streakReminders: boolean;
  dailyMotivation: boolean;
  weeklyProgressReport: boolean;
  challengeNotifications: boolean;
  subscriptionReminders: boolean;
  expoPushToken?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: 'workout' | 'streak' | 'motivation' | 'report' | 'challenge' | 'subscription';
  createdAt: string;
  read: boolean;
  route?: string;
}

export interface SubscriptionState {
  tier: SubscriptionTier;
  billingCycle: 'monthly' | 'annual';
  trialActive: boolean;
  trialEndsAt?: string;
  renewsAt?: string;
  status: 'active' | 'expired' | 'cancelled' | 'free';
  purchases: Array<{
    id: string;
    plan: SubscriptionTier;
    amountUsd: number;
    date: string;
    status: 'paid' | 'trial' | 'restored';
  }>;
}
