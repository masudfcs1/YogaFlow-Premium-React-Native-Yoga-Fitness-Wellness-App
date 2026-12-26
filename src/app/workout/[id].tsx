import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  CheckCircle2,
  Clock,
  Download,
  Flame,
  Heart,
  Play,
  Sparkles,
} from 'lucide-react-native';
import {
  AppHeader,
  AppScreen,
  MetricBadge,
  PillButton,
  SafeAvatar,
  SectionTitle,
} from '@/components/common/CommonUI';
import { PoseSectionCard } from '@/components/cards/WellnessCards';
import { WORKOUT_BY_ID, WORKOUT_PROGRAMS } from '@/features/explore/data/workouts';
import { INSTRUCTOR_BY_ID } from '@/features/instructors/data/instructors';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { toggleDownloadedWorkout, toggleFavoriteWorkout } from '@/store/slices/appSlice';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';

export default function WorkoutDetailScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const { id } = useLocalSearchParams<{ id: string }>();
  const favoriteIds = useAppSelector((s) => s.app.favoriteWorkoutIds);
  const downloadedIds = useAppSelector((s) => s.app.downloadedWorkoutIds);
  const customRoutines = useAppSelector((s) => s.planner.customRoutines);

  const customMatch = customRoutines.find((r) => r.id === id);
  const program =
    WORKOUT_BY_ID[id ?? ''] ??
    (customMatch
      ? {
          id: customMatch.id,
          title: customMatch.name,
          subtitle: 'CUSTOM ROUTINE',
          description: customMatch.notes || 'Your personalized yoga sequence built in Yoga Slim Routine Builder.',
          category: customMatch.category,
          difficulty: 'intermediate' as const,
          instructorId: customMatch.instructorId,
          durationMin: Math.max(
            1,
            Math.round(customMatch.steps.reduce((s, st) => s + st.durationSec + st.restAfterSec, 0) / 60)
          ),
          estimatedCalories: Math.max(
            20,
            Math.round((customMatch.steps.reduce((s, st) => s + st.durationSec, 0) / 60) * 5.2)
          ),
          equipment: ['Yoga mat'],
          benefits: ['Personalized pacing', 'Saved locally for offline use'],
          intensityLabel: 'Moderate' as const,
          rating: 5.0,
          completionsLabel: 'Personal',
          cardTone: 'cream' as const,
          heroPoseId: customMatch.steps[0]?.poseId ?? 'mountain',
          steps: customMatch.steps,
        }
      : WORKOUT_PROGRAMS[0]);

  const instructor = INSTRUCTOR_BY_ID[program.instructorId] ?? INSTRUCTOR_BY_ID.inst_maya;
  const isFav = favoriteIds.includes(program.id);
  const isSavedOffline = downloadedIds.includes(program.id);

  return (
    <AppScreen>
      {/* Header matching Screenshot #3 ("50 Fun and Easy Yoga Pose") */}
      <AppHeader
        title={program.title}
        right={
          <Pressable
            onPress={() => dispatch(toggleFavoriteWorkout(program.id))}
            style={[styles.favBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
            accessibilityLabel={isFav ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Heart
              size={18}
              color={isFav ? theme.colors.danger : theme.colors.text}
              fill={isFav ? theme.colors.danger : 'transparent'}
            />
          </Pressable>
        }
      />

      {/* Quick Meta Pills Row */}
      <View style={styles.metaStrip}>
        <MetricBadge label={program.difficulty.toUpperCase()} tone="sage" />
        <View style={styles.metaChip}>
          <Clock size={13} color={theme.colors.textSecondary} />
          <Text style={[styles.metaTxt, { color: theme.colors.textSecondary }]}>{program.durationMin} min</Text>
        </View>
        <View style={styles.metaChip}>
          <Flame size={13} color={theme.colors.accentAmber} />
          <Text style={[styles.metaTxt, { color: theme.colors.textSecondary }]}>~{program.estimatedCalories} kcal*</Text>
        </View>
        <View style={styles.metaChip}>
          <Sparkles size={13} color={theme.colors.primary} />
          <Text style={[styles.metaTxt, { color: theme.colors.textSecondary }]}>{program.steps.length} poses</Text>
        </View>
      </View>

      {/* Stacked Section Pose Cards (Exact visual match to Screenshot #3!) */}
      <View style={{ marginTop: 8 }}>
        {program.steps.map((step, idx) => (
          <PoseSectionCard
            key={step.id}
            index={idx}
            step={step}
            instructorId={program.instructorId}
            onStart={() =>
              router.push({ pathname: '/player/[id]', params: { id: program.id, startStep: String(idx) } })
            }
          />
        ))}
      </View>

      {/* Start Full Workout CTA + Offline Save */}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 6, marginBottom: 18 }}>
        <View style={{ flex: 1 }}>
          <PillButton
            label="Start Full Workout (3D)"
            variant="forest"
            size="lg"
            fullWidth
            leftIcon={<Play size={16} color="#FFFFFF" fill="#FFFFFF" />}
            onPress={() => router.push(`/player/${program.id}`)}
          />
        </View>
        <Pressable
          onPress={() => dispatch(toggleDownloadedWorkout(program.id))}
          style={[
            styles.offlineBtn,
            {
              backgroundColor: isSavedOffline ? theme.colors.primarySoft : theme.colors.surface,
              borderColor: isSavedOffline ? theme.colors.primary : theme.colors.border,
            },
          ]}
          accessibilityLabel="Toggle offline availability"
        >
          {isSavedOffline ? (
            <CheckCircle2 size={20} color={theme.colors.primaryDark} />
          ) : (
            <Download size={20} color={theme.colors.text} />
          )}
        </Pressable>
      </View>

      {/* Program Details, Benefits, Equipment & Instructor */}
      <View
        style={[
          styles.infoCard,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          Shadows.card,
        ]}
      >
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 15.5, color: theme.colors.text }}>
          About this flow
        </Text>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 13.5, lineHeight: 20, color: theme.colors.textSecondary, marginTop: 6 }}>
          {program.description}
        </Text>

        <SectionTitle title="Benefits" style={{ marginTop: 16, marginBottom: 8 }} />
        {program.benefits.map((b) => (
          <View key={b} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: theme.colors.primary }} />
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: theme.colors.textSecondary }}>{b}</Text>
          </View>
        ))}

        <SectionTitle title="Equipment" style={{ marginTop: 14, marginBottom: 6 }} />
        <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: theme.colors.textSecondary }}>
          {program.equipment.join(' · ')}
        </Text>

        <Pressable
          onPress={() => router.push(`/instructors/${instructor.id}`)}
          style={[styles.instRow, { backgroundColor: theme.colors.surfaceMuted }]}
        >
          <SafeAvatar
            initials={instructor.name
              .split(' ')
              .map((n) => n[0])
              .join('')}
            size={42}
            backgroundColor={instructor.avatarBg}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>
              {instructor.name}
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>
              {instructor.role}
            </Text>
          </View>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.primary }}>View 3D →</Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  favBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  metaStrip: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 14 },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaTxt: { fontFamily: FontFamily.semiBold, fontSize: 12.5 },
  offlineBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  infoCard: {
    borderRadius: Radius.xl,
    padding: 18,
    borderWidth: 1,
  },
  instRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: Radius.lg,
    marginTop: 16,
  },
});
