import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react-native';
import { AppHeader, AppScreen, PillButton } from '@/components/common/CommonUI';
import { ChipSelector, FormInput, StepperControl } from '@/components/forms/FormControls';
import { YogaPoseIllustration } from '@/components/yoga/YogaPoseIllustration';
import { WORKOUT_CATEGORIES } from '@/features/explore/data/workouts';
import { INSTRUCTORS } from '@/features/instructors/data/instructors';
import { POSE_BY_ID, YOGA_POSES } from '@/features/yoga-poses/data/poses';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { saveCustomRoutine } from '@/store/slices/plannerSlice';
import type { PoseId, WorkoutCategory, WorkoutPoseStep } from '@/types/domain';
import { FontFamily, Radius } from '@/theme/tokens';
import { createId } from '@/utils/id';

export default function RoutineBuilderEditScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useAppSelector((s) => s.planner.customRoutines.find((r) => r.id === id));

  const [name, setName] = React.useState(existing?.name ?? 'My Morning Slim Flow');
  const [category, setCategory] = React.useState<WorkoutCategory>(existing?.category ?? 'morning');
  const [instructorId, setInstructorId] = React.useState(existing?.instructorId ?? 'inst_maya');
  const [warmupSec, setWarmupSec] = React.useState(existing?.warmupSec ?? 60);
  const [cooldownSec, setCooldownSec] = React.useState(existing?.cooldownSec ?? 60);
  const [notes, setNotes] = React.useState(existing?.notes ?? '');
  const [steps, setSteps] = React.useState<WorkoutPoseStep[]>(
    existing?.steps ?? [
      { id: createId('stp'), poseId: 'cat_cow', durationSec: 60, restAfterSec: 10 },
      { id: createId('stp'), poseId: 'downward_dog', durationSec: 60, restAfterSec: 10 },
      { id: createId('stp'), poseId: 'garland', durationSec: 75, restAfterSec: 10 },
      { id: createId('stp'), poseId: 'savasana', durationSec: 90, restAfterSec: 0 },
    ]
  );
  const [showPosePicker, setShowPosePicker] = React.useState(false);
  const [previewPoseId, setPreviewPoseId] = React.useState<PoseId | null>(null);
  const [error, setError] = React.useState('');

  const totalSec = warmupSec + cooldownSec + steps.reduce((s, st) => s + st.durationSec + st.restAfterSec, 0);

  const moveStep = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= steps.length) return;
    setSteps((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const adjustStep = (index: number, field: 'durationSec' | 'restAfterSec', delta: number) => {
    setSteps((prev) =>
      prev.map((s, i) =>
        i === index ? { ...s, [field]: Math.max(field === 'restAfterSec' ? 0 : 15, s[field] + delta) } : s
      )
    );
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError('Enter a name for your routine.');
      return;
    }
    if (steps.length === 0) {
      setError('Add at least one yoga pose.');
      return;
    }
    setError('');
    const now = new Date().toISOString();
    dispatch(
      saveCustomRoutine({
        id: existing?.id ?? createId('rtn'),
        name: name.trim(),
        category,
        instructorId,
        warmupSec,
        cooldownSec,
        steps,
        notes: notes.trim(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      })
    );
    router.replace('/routine-builder');
  };

  return (
    <AppScreen>
      <AppHeader
        title={existing ? 'Edit Routine' : 'Create Routine'}
        subtitle={`~${Math.max(1, Math.round(totalSec / 60))} min total`}
      />

      <FormInput label="Routine name" value={name} onChangeText={setName} placeholder="e.g. Evening Hip Release" error={error || undefined} />

      <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.text, marginBottom: 8 }}>Instructor</Text>
      <View style={{ marginBottom: 14 }}>
        <ChipSelector
          options={INSTRUCTORS.map((i) => ({ id: i.id, label: i.name }))}
          selected={[instructorId]}
          onToggle={(val) => setInstructorId(val)}
        />
      </View>

      <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.text, marginBottom: 8 }}>Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
        {WORKOUT_CATEGORIES.map((c) => {
          const active = c.id === category;
          return (
            <Pressable
              key={c.id}
              onPress={() => setCategory(c.id)}
              style={{
                paddingHorizontal: 13,
                paddingVertical: 8,
                borderRadius: Radius.pill,
                backgroundColor: active ? theme.colors.surfaceForest : theme.colors.surface,
                borderWidth: 1,
                borderColor: active ? theme.colors.surfaceForest : theme.colors.border,
                marginRight: 8,
              }}
            >
              <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: active ? '#FFFFFF' : theme.colors.textSecondary }}>
                {c.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ gap: 8, marginBottom: 16 }}>
        <StepperControl label="Warm-up" value={warmupSec} unit="s" step={15} min={0} max={300} onChange={setWarmupSec} />
        <StepperControl label="Cooldown" value={cooldownSec} unit="s" step={15} min={0} max={300} onChange={setCooldownSec} />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 16, color: theme.colors.text }}>
          Poses ({steps.length})
        </Text>
        <PillButton
          label="Add Pose"
          size="sm"
          variant="lime"
          leftIcon={<Plus size={14} color={theme.colors.textOnLime} />}
          onPress={() => setShowPosePicker(true)}
        />
      </View>

      {steps.map((st, idx) => {
        const pose = POSE_BY_ID[st.poseId] ?? POSE_BY_ID.mountain;
        return (
          <View
            key={st.id}
            style={[
              styles.stepCard,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
            ]}
          >
            <Pressable onPress={() => setPreviewPoseId(st.poseId)}>
              <YogaPoseIllustration poseId={st.poseId} instructorId={instructorId} width={60} height={64} showBlob />
            </Pressable>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>
                {idx + 1}. {pose.name}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                <Pressable onPress={() => adjustStep(idx, 'durationSec', -15)} style={[styles.tinyBtn, { backgroundColor: theme.colors.surfaceMuted }]}>
                  <Text style={{ fontFamily: FontFamily.bold, fontSize: 11, color: theme.colors.text }}>-15s</Text>
                </Pressable>
                <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.primaryDark, alignSelf: 'center' }}>
                  {st.durationSec}s
                </Text>
                <Pressable onPress={() => adjustStep(idx, 'durationSec', 15)} style={[styles.tinyBtn, { backgroundColor: theme.colors.primarySoft }]}>
                  <Text style={{ fontFamily: FontFamily.bold, fontSize: 11, color: theme.colors.primaryDark }}>+15s</Text>
                </Pressable>
                <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted, alignSelf: 'center' }}>
                  Rest:
                </Text>
                <Pressable onPress={() => adjustStep(idx, 'restAfterSec', 5)} style={[styles.tinyBtn, { backgroundColor: theme.colors.surfaceMuted }]}>
                  <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 11, color: theme.colors.text }}>
                    {st.restAfterSec}s+
                  </Text>
                </Pressable>
              </View>
            </View>
            <View style={{ gap: 4 }}>
              <Pressable onPress={() => moveStep(idx, -1)} style={[styles.iconSm, { backgroundColor: theme.colors.surfaceMuted }]}>
                <ArrowUp size={13} color={theme.colors.text} />
              </Pressable>
              <Pressable onPress={() => moveStep(idx, 1)} style={[styles.iconSm, { backgroundColor: theme.colors.surfaceMuted }]}>
                <ArrowDown size={13} color={theme.colors.text} />
              </Pressable>
              <Pressable
                onPress={() => setSteps((prev) => prev.filter((item) => item.id !== st.id))}
                style={[styles.iconSm, { backgroundColor: theme.colors.dangerSoft }]}
              >
                <Trash2 size={13} color={theme.colors.danger} />
              </Pressable>
            </View>
          </View>
        );
      })}

      <FormInput
        label="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
        placeholder="Focus on shoulder relaxation..."
        multiline
      />

      <PillButton label="Save Routine" variant="forest" size="lg" fullWidth onPress={handleSave} />

      {/* Add Pose Modal */}
      <Modal visible={showPosePicker} transparent animationType="slide" onRequestClose={() => setShowPosePicker(false)}>
        <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.background }]}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 18, color: theme.colors.text, marginBottom: 10 }}>
              Browse Yoga Poses
            </Text>
            <ScrollView style={{ maxHeight: 380 }}>
              {YOGA_POSES.map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() => {
                    setSteps((prev) => [
                      ...prev,
                      { id: createId('stp'), poseId: p.id, durationSec: p.defaultDurationSec, restAfterSec: 10 },
                    ]);
                    setShowPosePicker(false);
                  }}
                  style={[styles.pickRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
                >
                  <YogaPoseIllustration poseId={p.id} instructorId={instructorId} width={48} height={50} showBlob />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>{p.name}</Text>
                    <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>
                      {p.sanskritName} · {p.defaultDurationSec}s
                    </Text>
                  </View>
                  <Plus size={18} color={theme.colors.primary} />
                </Pressable>
              ))}
            </ScrollView>
            <View style={{ marginTop: 10 }}>
              <PillButton label="Close" variant="secondary" fullWidth onPress={() => setShowPosePicker(false)} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Pose Preview Modal */}
      <Modal visible={Boolean(previewPoseId)} transparent animationType="fade" onRequestClose={() => setPreviewPoseId(null)}>
        <View style={[styles.overlay, { backgroundColor: theme.colors.overlay, justifyContent: 'center' }]}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.surface, alignItems: 'center' }]}>
            {previewPoseId ? (
              <>
                <YogaPoseIllustration poseId={previewPoseId} instructorId={instructorId} width={220} height={240} showBlob showMat />
                <Text style={{ fontFamily: FontFamily.bold, fontSize: 18, color: theme.colors.text }}>
                  {POSE_BY_ID[previewPoseId]?.name}
                </Text>
                <Text style={{ fontFamily: FontFamily.regular, fontSize: 12.5, color: theme.colors.textSecondary, textAlign: 'center', marginTop: 6, marginBottom: 14 }}>
                  {POSE_BY_ID[previewPoseId]?.breathingCue}
                </Text>
              </>
            ) : null}
            <PillButton label="Close Preview" variant="forest" fullWidth onPress={() => setPreviewPoseId(null)} />
          </View>
        </View>
      </Modal>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.xl,
    padding: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  tinyBtn: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  iconSm: { width: 28, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  overlay: { flex: 1, justifyContent: 'flex-end', padding: 16 },
  modalCard: { borderRadius: Radius.xxl, padding: 18 },
  pickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.lg,
    padding: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
});
