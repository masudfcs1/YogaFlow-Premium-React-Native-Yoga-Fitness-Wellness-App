import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Box, Wind } from 'lucide-react-native';
import { AppHeader, AppScreen, MetricBadge } from '@/components/common/CommonUI';
import { YogaPoseIllustration } from '@/components/yoga/YogaPoseIllustration';
import { Instructor3DScene } from '@/features/workout-player/components/Instructor3DScene';
import { INSTRUCTORS } from '@/features/instructors/data/instructors';
import { YOGA_POSES } from '@/features/yoga-poses/data/poses';
import { useAppTheme } from '@/hooks/useAppTheme';
import type { CameraAngle, PoseId } from '@/types/domain';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';

export default function PosesLibraryScreen() {
  const theme = useAppTheme();
  const [selectedPoseId, setSelectedPoseId] = React.useState<PoseId>('garland');
  const [instIndex, setInstIndex] = React.useState(0);
  const [renderMode, setRenderMode] = React.useState<'studio' | '3d'>('3d');
  const [angle, setAngle] = React.useState<CameraAngle>('front');
  const [speed, setSpeed] = React.useState(1);

  const pose = YOGA_POSES.find((p) => p.id === selectedPoseId) ?? YOGA_POSES[0];
  const instructor = INSTRUCTORS[instIndex];

  return (
    <AppScreen>
      <AppHeader title="3D Yoga Poses" subtitle={`${YOGA_POSES.length} core asanas`} />

      {/* Instructor switcher showing SAME character across every pose */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        {INSTRUCTORS.map((inst, idx) => (
          <Pressable
            key={inst.id}
            onPress={() => setInstIndex(idx)}
            style={[
              styles.instPill,
              {
                backgroundColor: instIndex === idx ? theme.colors.surfaceForest : theme.colors.surface,
                borderColor: instIndex === idx ? theme.colors.surfaceForest : theme.colors.border,
              },
            ]}
          >
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 12.5, color: instIndex === idx ? '#FFFFFF' : theme.colors.text }}>
              {inst.name} ({inst.gender === 'male' ? 'M' : 'F'})
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Main Pose Stage */}
      <View style={[styles.stageCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.soft]}>
        {renderMode === '3d' ? (
          <Instructor3DScene
            poseId={pose.id}
            instructor={instructor}
            cameraAngle={angle}
            speed={speed}
            paused={false}
            height={280}
          />
        ) : (
          <View style={{ height: 280, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF3EA', borderRadius: Radius.xl }}>
            <YogaPoseIllustration poseId={pose.id} instructor={instructor} width={220} height={240} showBlob showMat />
          </View>
        )}

        <View style={styles.ctrlRow}>
          <Pressable
            onPress={() => setRenderMode((m) => (m === '3d' ? 'studio' : '3d'))}
            style={[styles.ctrlChip, { backgroundColor: theme.colors.surfaceForest }]}
          >
            <Box size={13} color="#FFFFFF" />
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 11.5, color: '#FFFFFF' }}>
              {renderMode === '3d' ? 'Studio' : '3D View'}
            </Text>
          </Pressable>
          {(['front', 'side', 'rear', 'orbit'] as CameraAngle[]).map((a) => (
            <Pressable
              key={a}
              onPress={() => setAngle(a)}
              style={[
                styles.ctrlChip,
                { backgroundColor: angle === a ? theme.colors.primary : theme.colors.surfaceMuted },
              ]}
            >
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 11, color: angle === a ? '#FFFFFF' : theme.colors.textSecondary, textTransform: 'capitalize' }}>
                {a}
              </Text>
            </Pressable>
          ))}
          <Pressable
            onPress={() => setSpeed((s) => (s === 1 ? 0.5 : s === 0.5 ? 1.5 : 1))}
            style={[styles.ctrlChip, { backgroundColor: theme.colors.primarySoft }]}
          >
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 11, color: theme.colors.primaryDark }}>{speed}x</Text>
          </Pressable>
        </View>

        {/* Active Pose Details */}
        <View style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 20, color: theme.colors.text }}>
              {pose.name}
            </Text>
            <MetricBadge label={pose.difficulty.toUpperCase()} tone="sage" />
          </View>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: theme.colors.primary, marginTop: 2 }}>
            {pose.sanskritName} · MET {pose.metValue}
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 }}>
            <Wind size={14} color={theme.colors.info} />
            <Text style={{ flex: 1, fontFamily: FontFamily.medium, fontSize: 12.5, color: theme.colors.textSecondary }}>
              {pose.breathingCue}
            </Text>
          </View>

          <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.text, marginTop: 12, marginBottom: 4 }}>
            Alignment Cues
          </Text>
          {pose.alignmentCues.map((c) => (
            <Text key={c} style={{ fontFamily: FontFamily.regular, fontSize: 12.5, color: theme.colors.textSecondary, marginBottom: 2 }}>
              • {c}
            </Text>
          ))}
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted, marginTop: 8 }}>
            Modification: {pose.modifications}
          </Text>
        </View>
      </View>

      {/* Grid of all 18 Poses */}
      <Text style={{ fontFamily: FontFamily.bold, fontSize: 17, color: theme.colors.text, marginTop: 18, marginBottom: 10 }}>
        All {YOGA_POSES.length} Poses
      </Text>
      <View style={styles.grid}>
        {YOGA_POSES.map((item) => {
          const active = item.id === pose.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setSelectedPoseId(item.id)}
              style={[
                styles.gridTile,
                {
                  backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <YogaPoseIllustration
                poseId={item.id}
                instructor={instructor}
                width={84}
                height={88}
                showBlob
                blobColor={active ? theme.colors.blobAccent : theme.colors.blobLight}
              />
              <Text
                numberOfLines={1}
                style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.text, marginTop: 4 }}
              >
                {item.name.replace(' Pose', '')}
              </Text>
              <Text numberOfLines={1} style={{ fontFamily: FontFamily.medium, fontSize: 10, color: theme.colors.textMuted }}>
                {item.difficulty}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  instPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill, borderWidth: 1, marginRight: 8 },
  stageCard: { borderRadius: Radius.xxl, padding: 14, borderWidth: 1 },
  ctrlRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  ctrlChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.pill },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridTile: {
    width: '31%',
    borderRadius: Radius.lg,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
});
