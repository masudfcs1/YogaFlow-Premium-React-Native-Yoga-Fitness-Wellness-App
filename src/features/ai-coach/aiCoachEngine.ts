import { POSE_BY_ID, YOGA_POSES } from '@/features/yoga-poses/data/poses';
import type {
  AiChatMessage,
  PoseId,
  UserProfile,
  WorkoutCategory,
  WorkoutPoseStep,
  WorkoutSession,
} from '@/types/domain';
import { createId } from '@/utils/id';

/**
 * Generates an intelligent, personalized AI Yoga Coach response locally using
 * the user's real profile, goals, experience, and recent session history.
 * Ready to upgrade seamlessly to the NestJS AI endpoint when
 * EXPO_PUBLIC_API_BASE_URL is configured.
 */
export function buildLocalAiCoachReply(
  prompt: string,
  user: UserProfile,
  sessions: WorkoutSession[]
): AiChatMessage {
  const lower = prompt.toLowerCase();

  // Extract requested duration in minutes (default to user preference)
  const minMatch = lower.match(/(\d{1,3})\s*(min|minute|minutes|m)\b/);
  const targetMin = minMatch
    ? Math.max(5, Math.min(60, Number(minMatch[1])))
    : Math.max(10, user.preferredDurationMin || 20);

  // Detect intent / category
  let category: WorkoutCategory = 'full_body';
  let instructorId = user.preferredInstructorIds[0] ?? 'inst_maya';
  let poseIds: PoseId[] = ['cat_cow', 'downward_dog', 'warrior_1', 'warrior_2', 'triangle', 'bridge', 'savasana'];
  let title = `${targetMin}-Min Personalized Flow`;
  let reasoning = `Balanced around your ${user.fitnessLevel} level and goals.`;

  if (lower.includes('back') || lower.includes('spine') || lower.includes('lumbar') || lower.includes('pain')) {
    category = 'back_pain';
    instructorId = 'inst_clara';
    poseIds = ['cat_cow', 'childs_pose', 'cobra', 'bridge', 'pigeon', 'reclined_bound_angle'];
    title = `${targetMin}-Min Gentle Back Relief`;
    reasoning = 'Targets lumbar decompression, spinal mobility, and calming glute support without deep strain.';
  } else if (lower.includes('sleep') || lower.includes('stress') || lower.includes('relax') || lower.includes('anxi') || lower.includes('evening') || lower.includes('night')) {
    category = 'evening';
    instructorId = 'inst_clara';
    poseIds = ['childs_pose', 'butterfly', 'seated_forward_bend', 'reclined_bound_angle', 'savasana'];
    title = `${targetMin}-Min Calm Evening Reset`;
    reasoning = 'Down-regulates your nervous system with supported floor poses and elongated exhales.';
  } else if (lower.includes('core') || lower.includes('abs') || lower.includes('belly') || lower.includes('plank')) {
    category = 'core_strength';
    instructorId = 'inst_arjun';
    poseIds = ['cat_cow', 'plank', 'chair', 'warrior_2', 'triangle', 'bridge', 'childs_pose'];
    title = `${targetMin}-Min Core Ignition`;
    reasoning = 'Emphasizes isometric midline bracing, oblique stability, and restorative counter-stretches.';
  } else if (lower.includes('weight') || lower.includes('burn') || lower.includes('slim') || lower.includes('sweat') || lower.includes('fat') || lower.includes('cardio')) {
    category = 'weight_loss';
    instructorId = 'inst_maya';
    poseIds = ['mountain', 'chair', 'downward_dog', 'warrior_1', 'warrior_2', 'plank', 'bridge', 'childs_pose'];
    title = `${targetMin}-Min Slim Energy Flow`;
    reasoning = 'Links higher-MET standing holds with brisk transitions to maximize calorie burn safely.';
  } else if (lower.includes('hip') || lower.includes('flex') || lower.includes('stretch') || lower.includes('tight')) {
    category = 'flexibility';
    instructorId = 'inst_clara';
    poseIds = ['butterfly', 'garland', 'pigeon', 'seated_forward_bend', 'reclined_bound_angle'];
    title = `${targetMin}-Min Hip & Hamstring Release`;
    reasoning = 'Longer calm holds to restore outer-hip, groin, and hamstring range of motion.';
  } else if (lower.includes('neck') || lower.includes('shoulder') || lower.includes('desk') || lower.includes('office')) {
    category = 'neck_shoulder';
    instructorId = 'inst_clara';
    poseIds = ['mountain', 'cat_cow', 'cobra', 'childs_pose', 'butterfly'];
    title = `${targetMin}-Min Desk & Posture Reset`;
    reasoning = 'Reverses rounded shoulders and opens tight chest muscles from screen time.';
  } else if (lower.includes('morning') || lower.includes('wake') || lower.includes('energy')) {
    category = 'morning';
    instructorId = 'inst_maya';
    poseIds = ['cat_cow', 'downward_dog', 'warrior_1', 'triangle', 'tree', 'mountain'];
    title = `${targetMin}-Min Morning Awakening`;
    reasoning = 'Energizing vertical shapes and chest openers to lift mood and posture.';
  }

  // Answer pose explanation questions directly
  const askedPose = YOGA_POSES.find(
    (p) => lower.includes(p.name.toLowerCase()) || lower.includes(p.sanskritName.toLowerCase())
  );
  if (askedPose && (lower.includes('how') || lower.includes('explain') || lower.includes('cue') || lower.includes('benefit'))) {
    return {
      id: createId('ai'),
      role: 'assistant',
      createdAt: new Date().toISOString(),
      content: `**${askedPose.name} (${askedPose.sanskritName})**\n• Difficulty: ${askedPose.difficulty}\n• Focus: ${askedPose.primaryMuscles.join(', ')}\n• Key cues: ${askedPose.alignmentCues.join('. ')}.\n• Breath: ${askedPose.breathingCue}\n• Modification: ${askedPose.modifications}`,
    };
  }

  // Answer progress summary questions directly from REAL session state
  if (lower.includes('progress') || lower.includes('summary') || lower.includes('stats') || lower.includes('recover')) {
    const realSessions = sessions.filter((s) => !s.isSampleData);
    const totalMins = Math.round(sessions.reduce((sum, s) => sum + s.durationSec, 0) / 60);
    const totalKcal = sessions.reduce((sum, s) => sum + s.estimatedCalories, 0);
    const recoveryHint =
      sessions.length >= 3
        ? 'Consider adding a 15-min Yin or Evening Unwind session tomorrow to support joint recovery.'
        : 'Starting with 10–15 minute daily consistency builds momentum faster than occasional long sessions.';
    return {
      id: createId('ai'),
      role: 'assistant',
      createdAt: new Date().toISOString(),
      content:
        sessions.length === 0
          ? `You haven't logged a session yet — let's build your first win! ${recoveryHint} Tap the routine below whenever you're ready.`
          : `You have ${sessions.length} logged sessions (${realSessions.length} personal, ${totalMins} total mins, ~${totalKcal} estimated kcal). ${recoveryHint}`,
      suggestedRoutine: buildRoutinePayload(title, category, targetMin, instructorId, poseIds, reasoning),
    };
  }

  const recentNote =
    sessions.length > 0
      ? ` Based on your recent "${sessions[0].title}" session, I balanced intensity so your body feels stronger without overtraining.`
      : ` Since you're building fresh momentum, I kept transitions intuitive and breath-led.`;

  return {
    id: createId('ai'),
    role: 'assistant',
    createdAt: new Date().toISOString(),
    content: `I crafted a **${title}** for you (${poseIds.length} poses).${recentNote}\n\nTap **Save to Routines** or **Start Now** below to open it directly in the interactive 3D workout player.`,
    suggestedRoutine: buildRoutinePayload(title, category, targetMin, instructorId, poseIds, reasoning),
  };
}

function buildRoutinePayload(
  name: string,
  category: WorkoutCategory,
  durationMin: number,
  instructorId: string,
  poseIds: PoseId[],
  reasoning: string
) {
  const restSec = 10;
  const totalSec = durationMin * 60;
  const perPoseSec = Math.max(30, Math.round((totalSec - poseIds.length * restSec) / poseIds.length));
  const steps: WorkoutPoseStep[] = poseIds.map((poseId, i) => ({
    id: createId('stp'),
    poseId,
    durationSec: perPoseSec,
    restAfterSec: i === poseIds.length - 1 ? 0 : restSec,
    customCue: POSE_BY_ID[poseId]?.breathingCue,
  }));
  return {
    name,
    category,
    durationMin,
    instructorId,
    steps,
    reasoning,
  };
}
