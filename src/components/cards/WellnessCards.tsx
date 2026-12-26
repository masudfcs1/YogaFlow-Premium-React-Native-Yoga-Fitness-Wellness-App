import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Clock, Flame, Lock, Play, Star } from 'lucide-react-native';
import { ProgressRing } from '@/components/charts/Charts';
import { YogaPoseIllustration } from '@/components/yoga/YogaPoseIllustration';
import { SafeAvatar } from '@/components/common/CommonUI';
import { INSTRUCTOR_BY_ID } from '@/features/instructors/data/instructors';
import { POSE_BY_ID } from '@/features/yoga-poses/data/poses';
import { useAppTheme } from '@/hooks/useAppTheme';
import type { Instructor, WorkoutPoseStep, WorkoutProgram } from '@/types/domain';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { CATEGORY_LABELS } from '@/utils/format';

/**
 * Matches the uploaded Yoga Slim Summary KPI Card:
 * "Great move!" / large tabular calories "660 /750 CAL" / crisp right ring "75%"
 * and 3-column mini metrics row (Kcal, Min, Sets).
 */
export const SummaryKpiCard: React.FC<{
  burnedKcal: number;
  goalKcal: number;
  minutes: number;
  setsCompleted: number;
  setsGoal: number;
  isSample?: boolean;
  onPress?: () => void;
}> = ({ burnedKcal, goalKcal, minutes, setsCompleted, setsGoal, isSample, onPress }) => {
  const theme = useAppTheme();
  const safeGoal = Math.max(1, goalKcal);
  const ratio = Math.min(1, burnedKcal / safeGoal);
  const pct = Math.round(ratio * 100);
  const headline =
    pct >= 100 ? 'Goal achieved!' : pct >= 50 ? 'Great move!' : burnedKcal > 0 ? 'Keep flowing!' : 'Ready to flow?';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.kpiCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.94 : 1,
        },
        Shadows.soft,
      ]}
    >
      <View style={styles.kpiTopRow}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 13, color: theme.colors.textSecondary }}>
              {headline}
            </Text>
            {isSample ? (
              <View style={[styles.sampleBadge, { backgroundColor: theme.colors.accentAmberSoft }]}>
                <Text style={{ fontFamily: FontFamily.bold, fontSize: 9.5, color: theme.colors.accentAmber }}>
                  SAMPLE
                </Text>
              </View>
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 4, gap: 5 }}>
            <Text
              style={{
                fontFamily: FontFamily.extraBold,
                fontSize: 38,
                lineHeight: 42,
                color: theme.colors.text,
                letterSpacing: -1,
                fontVariant: ['tabular-nums'],
              }}
            >
              {Math.round(burnedKcal)}
            </Text>
            <Text
              style={{
                fontFamily: FontFamily.semiBold,
                fontSize: 14,
                color: theme.colors.textMuted,
              }}
            >
              /{goalKcal} CAL*
            </Text>
          </View>
        </View>
        <ProgressRing
          progress={ratio}
          size={80}
          strokeWidth={8}
          color={theme.colors.primary}
          trackColor={theme.colors.ringTrack}
          label={`${pct}%`}
        />
      </View>

      <View
        style={{
          height: 1,
          backgroundColor: theme.colors.border,
          marginVertical: 14,
        }}
      />

      <View style={styles.kpiBottomRow}>
        <View style={styles.kpiMini}>
          <View style={[styles.miniIcon, { backgroundColor: theme.colors.accentAmberSoft }]}>
            <Flame size={15} color={theme.colors.accentAmber} fill={theme.colors.accentAmber} />
          </View>
          <View>
            <Text style={[styles.miniVal, { color: theme.colors.text }]}>{Math.round(burnedKcal)}</Text>
            <Text style={[styles.miniLbl, { color: theme.colors.textMuted }]}>Est. Kcal</Text>
          </View>
        </View>
        <View style={styles.kpiMini}>
          <View style={[styles.miniIcon, { backgroundColor: theme.colors.surfaceMuted }]}>
            <Clock size={15} color={theme.colors.textSecondary} />
          </View>
          <View>
            <Text style={[styles.miniVal, { color: theme.colors.text }]}>{Math.round(minutes)}</Text>
            <Text style={[styles.miniLbl, { color: theme.colors.textMuted }]}>Min</Text>
          </View>
        </View>
        <View style={styles.kpiMini}>
          <View style={[styles.miniIcon, { backgroundColor: theme.colors.primarySoft }]}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2 }}>
              <View style={{ width: 3, height: 6, borderRadius: 2, backgroundColor: theme.colors.primary }} />
              <View style={{ width: 3, height: 10, borderRadius: 2, backgroundColor: theme.colors.primary }} />
              <View style={{ width: 3, height: 14, borderRadius: 2, backgroundColor: theme.colors.primaryDark }} />
            </View>
          </View>
          <View>
            <Text style={[styles.miniVal, { color: theme.colors.text }]}>
              {setsCompleted}/{setsGoal}
            </Text>
            <Text style={[styles.miniLbl, { color: theme.colors.textMuted }]}>Sets</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
};

/**
 * Soft lime-sage quote / AI coach tip card matching screenshot center card.
 */
export const CoachTipCard: React.FC<{
  quote: string;
  author: string;
  role: string;
  onPress: () => void;
}> = ({ quote, author, role, onPress }) => {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tipCard,
        {
          backgroundColor: theme.colors.surfaceLime,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text
          style={{
            fontFamily: FontFamily.extraBold,
            fontSize: 24,
            lineHeight: 20,
            color: theme.colors.textOnLime,
            opacity: 0.45,
          }}
        >
          “
        </Text>
        <Text
          numberOfLines={2}
          style={{
            fontFamily: FontFamily.bold,
            fontSize: 17,
            lineHeight: 22,
            color: theme.colors.textOnLime,
            letterSpacing: -0.3,
          }}
        >
          {quote}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
          <SafeAvatar
            initials={author
              .split(' ')
              .map((w) => w[0])
              .join('')}
            size={24}
            backgroundColor={theme.colors.surface}
            textColor={theme.colors.primaryDark}
          />
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.textOnLime }}>
            {author}{' '}
            <Text style={{ fontFamily: FontFamily.regular, opacity: 0.72 }}>({role})</Text>
          </Text>
        </View>
      </View>
      <View style={[styles.tipPlay, { backgroundColor: theme.colors.surfaceForest }]}>
        <Play size={18} color={theme.colors.textOnForest} fill={theme.colors.textOnForest} style={{ marginLeft: 2 }} />
      </View>
    </Pressable>
  );
};

/**
 * Matches the "My activities" horizontal dark forest / warm cream cards in screenshot.
 */
export const ActivityCard: React.FC<{
  workout: WorkoutProgram;
  tone?: 'forest' | 'cream';
  locked?: boolean;
  onPress: () => void;
}> = ({ workout, tone, locked = false, onPress }) => {
  const theme = useAppTheme();
  const resolved = tone ?? (workout.cardTone === 'forest' ? 'forest' : 'cream');
  const isForest = resolved === 'forest';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.activityCard,
        {
          backgroundColor: isForest ? theme.colors.surfaceForest : theme.colors.surfaceWarm,
          borderColor: isForest ? theme.colors.surfaceForest : theme.colors.border,
          opacity: pressed ? 0.93 : 1,
        },
        Shadows.card,
      ]}
    >
      <View
        style={[
          styles.activityThumb,
          { backgroundColor: isForest ? '#EBF1E2' : '#FFFFFF' },
        ]}
      >
        <YogaPoseIllustration
          poseId={workout.heroPoseId}
          instructorId={workout.instructorId}
          width={58}
          height={60}
          showBlob
          blobColor={isForest ? '#D4E3C2' : '#EBF1E2'}
        />
      </View>
      <View style={{ flex: 1, paddingHorizontal: 12 }}>
        <Text
          numberOfLines={1}
          style={{
            fontFamily: FontFamily.bold,
            fontSize: 15,
            color: isForest ? theme.colors.textOnForest : theme.colors.text,
            letterSpacing: -0.2,
          }}
        >
          {workout.title}
        </Text>
        <Text
          numberOfLines={1}
          style={{
            fontFamily: FontFamily.medium,
            fontSize: 10.5,
            letterSpacing: 0.4,
            color: isForest ? 'rgba(255,255,255,0.72)' : theme.colors.textMuted,
            marginTop: 3,
          }}
        >
          {workout.subtitle} · {workout.durationMin} MIN
        </Text>
      </View>
      <View
        style={[
          styles.activityBtn,
          {
            backgroundColor: locked
              ? theme.colors.primary
              : isForest
                ? '#FFFFFF'
                : theme.colors.primarySoft,
          },
        ]}
      >
        {locked ? (
          <Lock size={15} color="#FFFFFF" />
        ) : (
          <Play
            size={15}
            color={theme.colors.surfaceForest}
            fill={theme.colors.surfaceForest}
            style={{ marginLeft: 2 }}
          />
        )}
      </View>
    </Pressable>
  );
};

/**
 * Matches Screenshot #3 ("50 Fun and Easy Yoga Pose" stacked section pose cards):
 * Title left ("Section 1 : Garland"), duration subtitle, olive pill Start button,
 * pose figure neatly resting right over a pale sage organic blob.
 */
export const PoseSectionCard: React.FC<{
  index: number;
  step: WorkoutPoseStep;
  instructorId: string;
  onStart: () => void;
}> = ({ index, step, instructorId, onStart }) => {
  const theme = useAppTheme();
  const pose = POSE_BY_ID[step.poseId] ?? POSE_BY_ID.mountain;
  const mins = Math.max(1, Math.round(step.durationSec / 60));
  const durationLabel = step.durationSec >= 90 ? `${mins} minutes` : `${step.durationSec} seconds`;

  return (
    <Pressable
      onPress={onStart}
      style={({ pressed }) => [
        styles.poseCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.94 : 1,
        },
        Shadows.card,
      ]}
    >
      <View style={{ flex: 1, justifyContent: 'space-between', paddingVertical: 6 }}>
        <View>
          <Text
            numberOfLines={1}
            style={{
              fontFamily: FontFamily.bold,
              fontSize: 16,
              color: theme.colors.text,
              letterSpacing: -0.2,
            }}
          >
            Section {index + 1} : {pose.name.replace(' Pose', '')}
          </Text>
          <Text
            style={{
              fontFamily: FontFamily.medium,
              fontSize: 13,
              color: theme.colors.textMuted,
              marginTop: 4,
            }}
          >
            {durationLabel}
            {step.sideLabel && step.sideLabel !== 'Both' ? ` · ${step.sideLabel}` : ''}
          </Text>
        </View>
        <View style={[styles.startPill, { backgroundColor: theme.colors.primary }]}>
          <Play size={11} color="#FFFFFF" fill="#FFFFFF" />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 12.5, color: '#FFFFFF' }}>Start</Text>
        </View>
      </View>
      <View style={{ width: 126, height: 118, alignItems: 'center', justifyContent: 'center' }}>
        <YogaPoseIllustration
          poseId={step.poseId}
          instructorId={instructorId}
          width={126}
          height={120}
          showBlob
          blobColor={
            pose.thumbnailBg === 'cream'
              ? theme.colors.surfaceWarm
              : theme.colors.blobLight
          }
        />
      </View>
    </Pressable>
  );
};

export const InstructorCard: React.FC<{
  instructor: Instructor;
  following?: boolean;
  onPress: () => void;
}> = ({ instructor, following, onPress }) => {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.instCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.93 : 1,
        },
        Shadows.card,
      ]}
    >
      <View
        style={{
          height: 114,
          borderRadius: Radius.lg,
          backgroundColor: instructor.avatarBg,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <YogaPoseIllustration
          poseId={instructor.featuredPoseId}
          instructor={instructor}
          width={110}
          height={112}
          showBlob={false}
        />
      </View>
      <Text
        numberOfLines={1}
        style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text, marginTop: 10 }}
      >
        {instructor.name}
      </Text>
      <Text numberOfLines={1} style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>
        {instructor.experienceYears} yrs · {CATEGORY_LABELS[instructor.specialties[0]] ?? 'Yoga'}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
          <Star size={12} color={theme.colors.gold} fill={theme.colors.gold} />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 11.5, color: theme.colors.text }}>
            {instructor.rating.toFixed(1)}
          </Text>
        </View>
        {following ? (
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 10.5, color: theme.colors.primary }}>Following</Text>
        ) : null}
      </View>
    </Pressable>
  );
};

export const ProgramRowCard: React.FC<{
  workout: WorkoutProgram;
  locked?: boolean;
  onPress: () => void;
}> = ({ workout, locked, onPress }) => {
  const theme = useAppTheme();
  const inst = INSTRUCTOR_BY_ID[workout.instructorId];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.programRow,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.94 : 1,
        },
        Shadows.card,
      ]}
    >
      <View style={[styles.programThumb, { backgroundColor: theme.colors.blobLight }]}>
        <YogaPoseIllustration
          poseId={workout.heroPoseId}
          instructorId={workout.instructorId}
          width={76}
          height={82}
          showBlob={false}
        />
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text
            style={{
              fontFamily: FontFamily.bold,
              fontSize: 10,
              color: theme.colors.primary,
              letterSpacing: 0.4,
            }}
          >
            {(CATEGORY_LABELS[workout.category] ?? workout.category).toUpperCase()}
          </Text>
          {locked ? <Lock size={11} color={theme.colors.gold} /> : null}
        </View>
        <Text numberOfLines={1} style={{ fontFamily: FontFamily.bold, fontSize: 15, color: theme.colors.text, marginTop: 2 }}>
          {workout.title}
        </Text>
        <Text numberOfLines={1} style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted, marginTop: 2 }}>
          {inst?.name ?? 'Studio Coach'} · {workout.difficulty}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Clock size={12} color={theme.colors.textMuted} />
            <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 11.5, color: theme.colors.textSecondary }}>
              {workout.durationMin}m
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Flame size={12} color={theme.colors.accentAmber} />
            <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 11.5, color: theme.colors.textSecondary }}>
              ~{workout.estimatedCalories} kcal
            </Text>
          </View>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>
            {workout.steps.length} poses
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  kpiCard: {
    borderRadius: Radius.xl,
    padding: 18,
    borderWidth: 1,
    marginBottom: 14,
  },
  kpiTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sampleBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.pill },
  kpiBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kpiMini: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  miniIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  miniVal: { fontFamily: FontFamily.bold, fontSize: 13.5, fontVariant: ['tabular-nums'] },
  miniLbl: { fontFamily: FontFamily.medium, fontSize: 11 },
  tipCard: {
    borderRadius: Radius.xl,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  tipPlay: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  activityCard: {
    borderRadius: Radius.xl,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 11,
  },
  activityThumb: {
    width: 62,
    height: 62,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  activityBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  poseCard: {
    borderRadius: Radius.xl,
    paddingLeft: 18,
    paddingRight: 10,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'stretch',
    borderWidth: 1,
    marginBottom: 12,
    minHeight: 138,
  },
  startPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  instCard: {
    width: 146,
    borderRadius: Radius.xl,
    padding: 10,
    borderWidth: 1,
    marginRight: 12,
  },
  programRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.xl,
    padding: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  programThumb: {
    width: 78,
    height: 84,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
