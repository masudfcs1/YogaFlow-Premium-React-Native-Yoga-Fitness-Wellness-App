import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Box, Star, UserCheck, UserPlus } from 'lucide-react-native';
import { AppHeader, AppScreen, MetricBadge, SectionTitle } from '@/components/common/CommonUI';
import { ProgramRowCard } from '@/components/cards/WellnessCards';
import { YogaPoseIllustration } from '@/components/yoga/YogaPoseIllustration';
import { Instructor3DScene } from '@/features/workout-player/components/Instructor3DScene';
import { INSTRUCTOR_BY_ID, INSTRUCTORS } from '@/features/instructors/data/instructors';
import { WORKOUT_PROGRAMS } from '@/features/explore/data/workouts';
import { YOGA_POSES } from '@/features/yoga-poses/data/poses';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { toggleFollowInstructor } from '@/store/slices/appSlice';
import type { CameraAngle, PoseId } from '@/types/domain';
import { FontFamily, Radius } from '@/theme/tokens';
import { formatCompactNumber } from '@/utils/format';

export default function InstructorDetailScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const { id } = useLocalSearchParams<{ id: string }>();
  const followedIds = useAppSelector((s) => s.app.followedInstructorIds);

  const inst = INSTRUCTOR_BY_ID[id ?? ''] ?? INSTRUCTORS[0];
  const following = followedIds.includes(inst.id);
  const [selectedPose, setSelectedPose] = React.useState<PoseId>(inst.featuredPoseId);
  const [mode, setMode] = React.useState<'studio' | '3d'>('3d');
  const [angle, setAngle] = React.useState<CameraAngle>('front');

  const classes = WORKOUT_PROGRAMS.filter((w) => w.instructorId === inst.id);

  return (
    <AppScreen>
      <AppHeader
        title={inst.name}
        subtitle={inst.appearance.buildLabel}
        right={
          <Pressable
            onPress={() => dispatch(toggleFollowInstructor(inst.id))}
            style={[
              styles.followBtn,
              { backgroundColor: following ? theme.colors.primarySoft : theme.colors.surfaceForest },
            ]}
          >
            {following ? (
              <UserCheck size={16} color={theme.colors.primaryDark} />
            ) : (
              <UserPlus size={16} color="#FFFFFF" />
            )}
          </Pressable>
        }
      />

      {/* Interactive Instructor Viewer (3D / Studio) */}
      <View style={[styles.viewerBox, { backgroundColor: inst.avatarBg }]}>
        {mode === '3d' ? (
          <Instructor3DScene poseId={selectedPose} instructor={inst} cameraAngle={angle} speed={1} paused={false} height={290} />
        ) : (
          <View style={{ height: 290, alignItems: 'center', justifyContent: 'center' }}>
            <YogaPoseIllustration poseId={selectedPose} instructor={inst} width={230} height={250} showBlob showMat />
          </View>
        )}
      </View>

      <View style={styles.controlsRow}>
        <Pressable
          onPress={() => setMode((m) => (m === '3d' ? 'studio' : '3d'))}
          style={[styles.ctrlPill, { backgroundColor: theme.colors.surfaceForest }]}
        >
          <Box size={14} color="#FFFFFF" />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: '#FFFFFF' }}>
            {mode === '3d' ? 'Studio Guide' : 'Live 3D Rig'}
          </Text>
        </Pressable>
        {mode === '3d'
          ? (['front', 'side', 'rear', 'orbit'] as CameraAngle[]).map((a) => (
              <Pressable
                key={a}
                onPress={() => setAngle(a)}
                style={[
                  styles.ctrlPill,
                  { backgroundColor: angle === a ? theme.colors.primary : theme.colors.surfaceMuted },
                ]}
              >
                <Text
                  style={{
                    fontFamily: FontFamily.bold,
                    fontSize: 11.5,
                    color: angle === a ? '#FFFFFF' : theme.colors.textSecondary,
                    textTransform: 'capitalize',
                  }}
                >
                  {a}
                </Text>
              </Pressable>
            ))
          : null}
      </View>

      {/* Pose Preview Strip (same instructor across ALL poses!) */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 14 }}>
        {YOGA_POSES.map((p) => {
          const active = p.id === selectedPose;
          return (
            <Pressable
              key={p.id}
              onPress={() => setSelectedPose(p.id)}
              style={[
                styles.poseChip,
                {
                  backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: active ? theme.colors.primaryDark : theme.colors.textSecondary }}>
                {p.name.replace(' Pose', '')}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[styles.bioCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 16, color: theme.colors.text }}>{inst.role}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Star size={14} color={theme.colors.gold} fill={theme.colors.gold} />
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.text }}>{inst.rating}</Text>
          </View>
        </View>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 13.5, lineHeight: 20, color: theme.colors.textSecondary }}>
          {inst.bio}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <MetricBadge label={`${inst.experienceYears} years exp.`} tone="sage" />
          <MetricBadge label={`${formatCompactNumber(inst.followersCount)} followers`} tone="muted" />
        </View>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 11, color: theme.colors.textMuted, marginTop: 10 }}>
          {inst.glbFallbackNote}
        </Text>
      </View>

      <SectionTitle title={`Classes by ${inst.name.split(' ')[0]}`} style={{ marginTop: 18 }} />
      {classes.map((wk) => (
        <ProgramRowCard key={wk.id} workout={wk} onPress={() => router.push(`/workout/${wk.id}`)} />
      ))}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  followBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  viewerBox: { borderRadius: Radius.xxl, overflow: 'hidden', marginBottom: 10 },
  controlsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  ctrlPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: Radius.pill },
  poseChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: Radius.pill, borderWidth: 1, marginRight: 8 },
  bioCard: { borderRadius: Radius.xl, padding: 16, borderWidth: 1 },
});
