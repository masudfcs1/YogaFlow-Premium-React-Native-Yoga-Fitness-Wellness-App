import React from 'react';
import { Modal, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Activity,
  Box,
  ChevronLeft,
  Clock,
  Film,
  Heart,
  Music,
  Pause,
  Play,
  RotateCcw,
  Share2,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react-native';
import { BotanicalBackdrop, CelebrationConfetti } from '@/components/animations/WellnessMotion';
import { PillButton } from '@/components/common/CommonUI';
import { YogaPoseIllustration } from '@/components/yoga/YogaPoseIllustration';
import { Instructor3DScene } from '@/features/workout-player/components/Instructor3DScene';
import { WORKOUT_BY_ID, WORKOUT_PROGRAMS } from '@/features/explore/data/workouts';
import { INSTRUCTOR_BY_ID } from '@/features/instructors/data/instructors';
import { POSE_BY_ID } from '@/features/yoga-poses/data/poses';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { AMBIENT_OPTIONS, playAmbient, speakCue, stopAmbient, stopSpeech } from '@/services/audio/audioService';
import { toggleFavoriteWorkout } from '@/store/slices/appSlice';
import { recordWorkoutSession, saveActiveResume } from '@/store/slices/fitnessSlice';
import { addAppNotification } from '@/store/slices/socialSlice';
import type { AmbientSoundId, CameraAngle, RenderMode } from '@/types/domain';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { estimateCalories, getTodayKey } from '@/utils/fitness';
import { formatClock } from '@/utils/format';
import { createId } from '@/utils/id';

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const CAMERA_ANGLES: CameraAngle[] = ['front', 'side', 'rear', 'orbit'];

export default function WorkoutPlayerScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const { id, startStep } = useLocalSearchParams<{ id: string; startStep?: string }>();

  const user = useAppSelector((s) => s.app.user);
  const favoriteIds = useAppSelector((s) => s.app.favoriteWorkoutIds);
  const customRoutines = useAppSelector((s) => s.planner.customRoutines);

  const customMatch = customRoutines.find((r) => r.id === id);
  const workout =
    WORKOUT_BY_ID[id ?? ''] ??
    (customMatch
      ? {
          id: customMatch.id,
          title: customMatch.name,
          subtitle: 'CUSTOM ROUTINE',
          description: customMatch.notes || '',
          category: customMatch.category,
          difficulty: 'intermediate' as const,
          instructorId: customMatch.instructorId,
          durationMin: Math.max(
            1,
            Math.round(customMatch.steps.reduce((s, st) => s + st.durationSec + st.restAfterSec, 0) / 60)
          ),
          estimatedCalories: 110,
          equipment: ['Mat'],
          benefits: [],
          intensityLabel: 'Moderate' as const,
          rating: 5,
          completionsLabel: 'Personal',
          cardTone: 'cream' as const,
          heroPoseId: customMatch.steps[0]?.poseId ?? 'mountain',
          steps: customMatch.steps,
        }
      : WORKOUT_PROGRAMS[0]);

  const instructor = INSTRUCTOR_BY_ID[workout.instructorId] ?? INSTRUCTOR_BY_ID.inst_maya;
  const initialIdx = Math.min(workout.steps.length - 1, Math.max(0, Number(startStep) || 0));

  const [stepIndex, setStepIndex] = React.useState(initialIdx);
  const [inRest, setInRest] = React.useState(false);
  const [secondsLeft, setSecondsLeft] = React.useState(workout.steps[initialIdx]?.durationSec ?? 45);
  const [elapsedSec, setElapsedSec] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [speed, setSpeed] = React.useState(1);
  const [muted, setMuted] = React.useState(false);
  const [renderMode, setRenderMode] = React.useState<RenderMode>('studio');
  const [cameraAngle, setCameraAngle] = React.useState<CameraAngle>('front');
  const [ambient, setAmbient] = React.useState<AmbientSoundId>('none');
  const [showAudioModal, setShowAudioModal] = React.useState(false);
  const [completed, setCompleted] = React.useState(false);
  const [effort, setEffort] = React.useState<1 | 2 | 3 | 4 | 5>(4);
  const [savedNotice, setSavedNotice] = React.useState(false);

  const startedAtRef = React.useRef(new Date().toISOString());
  const currentStep = workout.steps[stepIndex] ?? workout.steps[0];
  const nextStep = workout.steps[stepIndex + 1];
  const currentPose = POSE_BY_ID[currentStep.poseId] ?? POSE_BY_ID.mountain;
  const nextPose = nextStep ? POSE_BY_ID[nextStep.poseId] : undefined;

  const totalWorkoutSec = React.useMemo(
    () => workout.steps.reduce((sum, st) => sum + st.durationSec + st.restAfterSec, 0),
    [workout.steps]
  );
  const remainingTotalSec = Math.max(0, totalWorkoutSec - elapsedSec);
  const burnedKcal = estimateCalories(elapsedSec, user.weightKg, currentPose.metValue * 1.15);
  const isFav = favoriteIds.includes(workout.id);
  const progressRatio = Math.min(1, elapsedSec / Math.max(1, totalWorkoutSec));

  // Voice cue on pose transitions
  React.useEffect(() => {
    if (completed || paused) return;
    if (inRest) {
      speakCue(`Rest for ${currentStep.restAfterSec} seconds. Next up: ${nextPose?.name ?? 'finish'}.`, {
        muted,
        pitch: instructor.voicePitch,
        rate: instructor.voiceRate,
      });
    } else {
      speakCue(currentStep.customCue || currentPose.voicePrompt, {
        muted,
        pitch: instructor.voicePitch,
        rate: instructor.voiceRate,
      });
    }
  }, [stepIndex, inRest, muted, completed, paused, currentPose.voicePrompt, currentStep.customCue, currentStep.restAfterSec, nextPose?.name, instructor.voicePitch, instructor.voiceRate]);

  // Ambient sound control
  React.useEffect(() => {
    playAmbient(ambient, muted || paused || completed);
    return () => {
      stopAmbient();
    };
  }, [ambient, muted, paused, completed]);

  React.useEffect(() => () => stopSpeech(), []);

  // Main workout timer tick
  React.useEffect(() => {
    if (paused || completed) return;
    const intervalMs = Math.max(250, Math.round(1000 / speed));
    const timer = setInterval(() => {
      setElapsedSec((e) => e + 1);
      setSecondsLeft((left) => {
        if (left > 1) return left - 1;
        if (!inRest && currentStep.restAfterSec > 0 && stepIndex < workout.steps.length - 1) {
          setInRest(true);
          return currentStep.restAfterSec;
        }
        if (stepIndex < workout.steps.length - 1) {
          const nextIdx = stepIndex + 1;
          setInRest(false);
          setStepIndex(nextIdx);
          return workout.steps[nextIdx].durationSec;
        }
        setCompleted(true);
        return 0;
      });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [paused, completed, speed, inRest, stepIndex, currentStep.restAfterSec, workout.steps]);

  const handleBack = () => {
    if (!completed && elapsedSec > 3) {
      dispatch(
        saveActiveResume({
          workoutId: workout.id,
          sourceType: customMatch ? 'custom_routine' : 'program',
          title: workout.title,
          stepIndex,
          elapsedSec,
          burnedKcal,
          updatedAt: new Date().toISOString(),
        })
      );
    }
    stopAmbient();
    stopSpeech();
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  const handleSaveAndFinish = () => {
    if (savedNotice) {
      router.replace('/(tabs)/progress');
      return;
    }
    const finalDur = Math.max(10, elapsedSec);
    const finalKcal = Math.max(1, estimateCalories(finalDur, user.weightKg, 3.4));
    const xpEarned = Math.max(20, Math.round(finalDur / 10));
    dispatch(
      recordWorkoutSession({
        id: createId('ses'),
        sourceId: workout.id,
        sourceType: customMatch ? 'custom_routine' : 'program',
        title: workout.title,
        category: workout.category,
        instructorId: workout.instructorId,
        startedAt: startedAtRef.current,
        completedAt: new Date().toISOString(),
        dateKey: getTodayKey(),
        durationSec: finalDur,
        completedPoses: stepIndex + 1,
        totalPoses: workout.steps.length,
        estimatedCalories: finalKcal,
        setsCompleted: Math.min(5, stepIndex + 1),
        totalSets: workout.steps.length,
        effortRating: effort,
        xpEarned,
      })
    );
    dispatch(
      addAppNotification({
        title: 'Workout saved!',
        body: `Completed ${workout.title} · ~${finalKcal} est. kcal · +${xpEarned} XP`,
        category: 'workout',
        route: '/(tabs)/progress',
      })
    );
    setSavedNotice(true);
    router.replace('/(tabs)/progress');
  };

  const jumpToStep = (idx: number) => {
    const safe = Math.max(0, Math.min(workout.steps.length - 1, idx));
    setInRest(false);
    setStepIndex(safe);
    setSecondsLeft(workout.steps[safe].durationSec);
  };

  const cycleSpeed = () => {
    const i = SPEEDS.indexOf(speed);
    setSpeed(SPEEDS[(i + 1) % SPEEDS.length]);
  };

  const cycleCamera = () => {
    const i = CAMERA_ANGLES.indexOf(cameraAngle);
    setCameraAngle(CAMERA_ANGLES[(i + 1) % CAMERA_ANGLES.length]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.backgroundAlt }]} edges={['top', 'bottom']}>
      <View style={styles.webFrame}>
        <BotanicalBackdrop intensity="hero" />

        {/* Top Bar matching Screenshot #1 */}
        <View style={styles.topRow}>
          <Pressable
            onPress={handleBack}
            accessibilityLabel="Back"
            style={[styles.backBtn, { backgroundColor: theme.mode === 'dark' ? 'rgba(21,30,25,0.78)' : 'rgba(255,255,255,0.72)' }]}
          >
            <ChevronLeft size={22} color={theme.colors.text} strokeWidth={2.3} />
          </Pressable>

          <Pressable
            onPress={() => setPaused((p) => !p)}
            accessibilityLabel={paused ? 'Resume workout' : 'Pause workout'}
            style={[styles.pauseCircle, { backgroundColor: theme.colors.surfaceLime }, Shadows.card]}
          >
            {paused ? (
              <Play size={20} color={theme.colors.textOnLime} fill={theme.colors.textOnLime} style={{ marginLeft: 2 }} />
            ) : (
              <Pause size={20} color={theme.colors.textOnLime} fill={theme.colors.textOnLime} />
            )}
          </Pressable>
        </View>

        {/* Sub-header: Title + Burned Kcal */}
        <View style={styles.heroMetaRow}>
          <View>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 25, color: theme.colors.text, letterSpacing: -0.6 }}>
              Your Workout
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 12.5, color: theme.colors.textSecondary, marginTop: 2 }}>
              {inRest ? 'Rest & Breathe Deeply' : 'Stay Healthy, Stay Strong'}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>
              Burned (est.)
            </Text>
            <Text
              style={{
                fontFamily: FontFamily.extraBold,
                fontSize: 18,
                color: theme.colors.text,
                fontVariant: ['tabular-nums'],
              }}
            >
              {burnedKcal} Kcal
            </Text>
          </View>
        </View>

        {/* Main Center Stage: Instructor 3D / Studio + Right Vertical Action Pill Stack */}
        <View style={styles.stageWrap}>
          {renderMode === '3d' ? (
            <View style={{ flex: 1, paddingRight: 64 }}>
              <Instructor3DScene
                poseId={currentStep.poseId}
                instructor={instructor}
                cameraAngle={cameraAngle}
                speed={speed}
                paused={paused}
                height={330}
              />
            </View>
          ) : (
            <View style={styles.studioStage}>
              <YogaPoseIllustration
                poseId={currentStep.poseId}
                instructor={instructor}
                width={260}
                height={295}
                showBlob={false}
                showMat
              />
              <View style={[styles.poseNamePill, { backgroundColor: theme.mode === 'dark' ? 'rgba(21,30,25,0.9)' : 'rgba(255,255,255,0.9)' }]}>
                <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.primaryDark }}>
                  {inRest ? 'REST INTERVAL' : currentPose.name}
                </Text>
                <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>
                  {inRest
                    ? `Next: ${nextPose?.name ?? 'Complete'}`
                    : `${currentPose.sanskritName} · ${secondsLeft}s · ${Math.floor(elapsedSec / 4) % 2 === 0 ? 'Inhale deeply' : 'Exhale softly'}`}
                </Text>
              </View>
            </View>
          )}

          {/* Right Vertical Floating Pill Stack matching Screenshot #1 */}
          <View style={[styles.verticalActions, { right: 14 }]}>
            <Pressable
              onPress={() => setRenderMode((m) => (m === 'studio' ? '3d' : 'studio'))}
              accessibilityLabel="Toggle 3D instructor view"
              style={[
                styles.floatBtn,
                {
                  backgroundColor: renderMode === '3d' ? theme.colors.surfaceForest : '#FFFFFF',
                },
                Shadows.card,
              ]}
            >
              <Box size={19} color={renderMode === '3d' ? '#FFFFFF' : theme.colors.primaryDark} />
            </Pressable>

            <Pressable
              onPress={() => dispatch(toggleFavoriteWorkout(workout.id))}
              accessibilityLabel="Favorite workout"
              style={[styles.floatBtn, { backgroundColor: '#FFFFFF' }, Shadows.card]}
            >
              <Heart
                size={19}
                color={isFav ? theme.colors.danger : theme.colors.primaryDark}
                fill={isFav ? theme.colors.danger : 'transparent'}
              />
            </Pressable>

            <Pressable
              onPress={() => setShowAudioModal(true)}
              accessibilityLabel="Ambient music and sound settings"
              style={[
                styles.floatBtn,
                { backgroundColor: ambient !== 'none' ? theme.colors.surfaceLime : '#FFFFFF' },
                Shadows.card,
              ]}
            >
              <Music size={19} color={theme.colors.primaryDark} />
            </Pressable>

            <Pressable
              onPress={() => setMuted((m) => !m)}
              accessibilityLabel={muted ? 'Unmute audio' : 'Mute audio'}
              style={[styles.floatBtn, { backgroundColor: '#FFFFFF' }, Shadows.card]}
            >
              {muted ? (
                <VolumeX size={18} color={theme.colors.textMuted} />
              ) : (
                <Volume2 size={18} color={theme.colors.primaryDark} />
              )}
            </Pressable>
          </View>
        </View>

        {/* Playback Controls Strip (Prev / Repeat / Speed / Angle / Next) */}
        <View style={styles.ctrlStrip}>
          <Pressable onPress={() => jumpToStep(stepIndex - 1)} style={[styles.ctrlChip, { backgroundColor: theme.colors.surface }]}>
            <SkipBack size={16} color={theme.colors.text} />
          </Pressable>
          <Pressable onPress={() => jumpToStep(stepIndex)} style={[styles.ctrlChip, { backgroundColor: theme.colors.surface }]}>
            <RotateCcw size={15} color={theme.colors.text} />
          </Pressable>
          <Pressable onPress={cycleSpeed} style={[styles.ctrlTextChip, { backgroundColor: theme.colors.surface }]}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.primaryDark }}>{speed}x</Text>
          </Pressable>
          {renderMode === '3d' ? (
            <Pressable onPress={cycleCamera} style={[styles.ctrlTextChip, { backgroundColor: theme.colors.primarySoft }]}>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 11.5, color: theme.colors.primaryDark, textTransform: 'uppercase' }}>
                {cameraAngle}
              </Text>
            </Pressable>
          ) : null}
          <Pressable onPress={() => jumpToStep(stepIndex + 1)} style={[styles.ctrlChip, { backgroundColor: theme.colors.surface }]}>
            <SkipForward size={16} color={theme.colors.text} />
          </Pressable>
          <Pressable
            onPress={() => setCompleted(true)}
            style={[styles.ctrlTextChip, { backgroundColor: theme.colors.surfaceForest }]}
          >
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 11.5, color: '#FFFFFF' }}>Finish</Text>
          </Pressable>
        </View>

        {/* Clean White Bottom Footer Card matching Screenshot #1 */}
        <View style={[styles.footerCard, { backgroundColor: theme.colors.surface }, Shadows.floating]}>
          <Text numberOfLines={1} style={{ fontFamily: FontFamily.extraBold, fontSize: 19, color: theme.colors.text, letterSpacing: -0.4 }}>
            {workout.title}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4, marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Activity size={13} color={theme.colors.textMuted} />
              <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textSecondary }}>
                {workout.intensityLabel}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Clock size={13} color={theme.colors.textMuted} />
              <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textSecondary }}>
                {workout.durationMin} min
              </Text>
            </View>
            {nextPose ? (
              <Text numberOfLines={1} style={{ flex: 1, fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.primary, textAlign: 'right' }}>
                Next: {nextPose.name.replace(' Pose', '')}
              </Text>
            ) : null}
          </View>

          {/* Slim Green Progress Bar */}
          <View style={[styles.barTrack, { backgroundColor: theme.colors.surfaceMuted }]}>
            <View
              style={[
                styles.barFill,
                { width: `${Math.max(4, Math.round(progressRatio * 100))}%`, backgroundColor: theme.colors.primary },
              ]}
            />
          </View>

          {/* Bottom 3-Column Timer Row matching Screenshot #1 */}
          <View style={styles.timerRow}>
            <View>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 10.5, letterSpacing: 0.6, color: theme.colors.textMuted }}>
                ELAPSED
              </Text>
              <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 18, color: theme.colors.text, fontVariant: ['tabular-nums'] }}>
                {formatClock(elapsedSec)}
              </Text>
            </View>

            <Text
              style={{
                fontFamily: FontFamily.extraBold,
                fontSize: 38,
                color: theme.colors.text,
                letterSpacing: -1,
                fontVariant: ['tabular-nums'],
              }}
            >
              {formatClock(remainingTotalSec)}
            </Text>

            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 10.5, letterSpacing: 0.6, color: theme.colors.textMuted }}>
                SETS
              </Text>
              <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 18, color: theme.colors.text, fontVariant: ['tabular-nums'] }}>
                {stepIndex + 1}/{workout.steps.length}
              </Text>
            </View>
          </View>
        </View>

        {/* Ambient Audio Modal */}
        <Modal visible={showAudioModal} transparent animationType="fade" onRequestClose={() => setShowAudioModal(false)}>
          <View style={[styles.modalBg, { backgroundColor: theme.colors.overlay }]}>
            <View style={[styles.modalCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 18, color: theme.colors.text, marginBottom: 4 }}>
                Studio Audio & Ambient Sound
              </Text>
              <Text style={{ fontFamily: FontFamily.regular, fontSize: 12.5, color: theme.colors.textMuted, marginBottom: 14 }}>
                Web plays synthesized ambient acoustics live; voice cues use Expo Speech.
              </Text>
              {AMBIENT_OPTIONS.map((opt) => {
                const active = ambient === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => setAmbient(opt.id)}
                    style={[
                      styles.audioRow,
                      {
                        backgroundColor: active ? theme.colors.primarySoft : theme.colors.surfaceMuted,
                        borderColor: active ? theme.colors.primary : 'transparent',
                      },
                    ]}
                  >
                    <View>
                      <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>{opt.label}</Text>
                      <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>{opt.desc}</Text>
                    </View>
                    {active ? (
                      <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.primary }}>Active</Text>
                    ) : null}
                  </Pressable>
                );
              })}
              <View style={{ marginTop: 10 }}>
                <PillButton label="Done" variant="forest" fullWidth onPress={() => setShowAudioModal(false)} />
              </View>
            </View>
          </View>
        </Modal>

        {/* Celebratory Completion Summary Modal */}
        <Modal visible={completed} transparent animationType="slide" onRequestClose={() => setCompleted(false)}>
          <View style={[styles.modalBg, { backgroundColor: theme.colors.overlay }]}>
            <CelebrationConfetti visible={completed} />
            <View style={[styles.modalCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.primary, letterSpacing: 1, textAlign: 'center' }}>
                FLOW COMPLETE
              </Text>
              <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 25, color: theme.colors.text, textAlign: 'center', marginTop: 4 }}>
                Wonderful practice!
              </Text>
              <Text style={{ fontFamily: FontFamily.regular, fontSize: 13.5, color: theme.colors.textMuted, textAlign: 'center', marginTop: 4 }}>
                {workout.title}
              </Text>

              <View style={[styles.summaryGrid, { backgroundColor: theme.colors.surfaceLime }]}>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 22, color: theme.colors.textOnLime }}>
                    {formatClock(Math.max(10, elapsedSec))}
                  </Text>
                  <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textOnLime }}>Duration</Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 22, color: theme.colors.textOnLime }}>
                    {stepIndex + 1}/{workout.steps.length}
                  </Text>
                  <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textOnLime }}>Poses</Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 22, color: theme.colors.textOnLime }}>
                    ~{Math.max(1, estimateCalories(Math.max(10, elapsedSec), user.weightKg, 3.4))}
                  </Text>
                  <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textOnLime }}>Est. Kcal</Text>
                </View>
              </View>

              <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.text, marginBottom: 8 }}>
                How did it feel?
              </Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                {([1, 2, 3, 4, 5] as const).map((lvl) => (
                  <Pressable
                    key={lvl}
                    onPress={() => setEffort(lvl)}
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      borderRadius: Radius.md,
                      alignItems: 'center',
                      backgroundColor: effort === lvl ? theme.colors.surfaceForest : theme.colors.surfaceMuted,
                    }}
                  >
                    <Text style={{ fontFamily: FontFamily.bold, color: effort === lvl ? '#FFFFFF' : theme.colors.text }}>
                      {lvl}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={{ gap: 10 }}>
                <PillButton label="Save Workout & View Analytics" variant="forest" size="lg" fullWidth onPress={handleSaveAndFinish} />
                <PillButton
                  label="Create Reel in Pro Studio"
                  variant="lime"
                  fullWidth
                  leftIcon={<Film size={15} color={theme.colors.textOnLime} />}
                  onPress={() => {
                    setCompleted(false);
                    router.push({
                      pathname: '/video-studio',
                      params: { workoutId: workout.id, kcal: String(burnedKcal) },
                    });
                  }}
                />
                <PillButton
                  label="Share Summary"
                  variant="outline"
                  fullWidth
                  leftIcon={<Share2 size={15} color={theme.colors.text} />}
                  onPress={() =>
                    void Share.share({
                      message: `Just completed "${workout.title}" on Yoga Slim (${formatClock(elapsedSec)}, ~${burnedKcal} est. kcal)!`,
                    })
                  }
                />
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  webFrame: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 6,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  pauseCircle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  heroMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    marginTop: 8,
  },
  stageWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 12,
    position: 'relative',
  },
  studioStage: { alignItems: 'center', justifyContent: 'center' },
  poseNamePill: {
    marginTop: -6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    alignItems: 'center',
  },
  verticalActions: { position: 'absolute', gap: 10, alignItems: 'center' },
  floatBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  ctrlStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10,
    paddingHorizontal: 16,
  },
  ctrlChip: { width: 38, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  ctrlTextChip: { paddingHorizontal: 12, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  footerCard: {
    marginHorizontal: 14,
    marginBottom: 10,
    borderRadius: Radius.xxl,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
  },
  barTrack: { height: 7, borderRadius: 4, overflow: 'hidden', marginBottom: 14 },
  barFill: { height: '100%', borderRadius: 4 },
  timerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalBg: { flex: 1, justifyContent: 'flex-end', padding: 16 },
  modalCard: { borderRadius: Radius.xxl, padding: 20 },
  audioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    marginBottom: 8,
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderRadius: Radius.xl,
    marginVertical: 16,
  },
});
