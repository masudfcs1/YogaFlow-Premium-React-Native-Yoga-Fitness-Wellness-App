import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CalendarPlus, Copy, Edit3, Play, Plus, Trash2, Wand2 } from 'lucide-react-native';
import { AppHeader, AppScreen, EmptyState, PillButton } from '@/components/common/CommonUI';
import { INSTRUCTOR_BY_ID } from '@/features/instructors/data/instructors';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import {
  addScheduledWorkout,
  deleteCustomRoutine,
  duplicateCustomRoutine,
} from '@/store/slices/plannerSlice';
import type { CustomRoutine, DayOfWeek } from '@/types/domain';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { CATEGORY_LABELS, DAY_NAMES_FULL } from '@/utils/format';

export default function RoutineBuilderListScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const routines = useAppSelector((s) => s.planner.customRoutines);
  const [scheduleTarget, setScheduleTarget] = React.useState<CustomRoutine | null>(null);
  const [notice, setNotice] = React.useState('');

  return (
    <AppScreen>
      <AppHeader
        title="Custom Routines"
        right={
          <Pressable
            onPress={() => router.push('/routine-builder/edit')}
            style={[styles.addBtn, { backgroundColor: theme.colors.surfaceForest }]}
            accessibilityLabel="Create custom routine"
          >
            <Plus size={18} color="#FFFFFF" />
          </Pressable>
        }
      />

      {notice ? (
        <View style={[styles.notice, { backgroundColor: theme.colors.primarySoft }]}>
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12.5, color: theme.colors.primaryDark }}>
            {notice}
          </Text>
        </View>
      ) : null}

      {routines.length === 0 ? (
        <EmptyState
          icon={<Wand2 size={24} color={theme.colors.primaryDark} />}
          title="No custom routines yet"
          description="Compose your own sequence with custom pose durations, rest intervals, warm-up, cooldown, and your preferred instructor."
          actionLabel="Create First Routine"
          onAction={() => router.push('/routine-builder/edit')}
        />
      ) : (
        routines.map((rt) => {
          const inst = INSTRUCTOR_BY_ID[rt.instructorId];
          const totalSec =
            rt.warmupSec +
            rt.cooldownSec +
            rt.steps.reduce((s, st) => s + st.durationSec + st.restAfterSec, 0);
          return (
            <View
              key={rt.id}
              style={[
                styles.card,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
                Shadows.card,
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FontFamily.bold, fontSize: 10.5, color: theme.colors.primary }}>
                    {(CATEGORY_LABELS[rt.category] ?? rt.category).toUpperCase()}
                  </Text>
                  <Text style={{ fontFamily: FontFamily.bold, fontSize: 16, color: theme.colors.text, marginTop: 2 }}>
                    {rt.name}
                  </Text>
                  <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted, marginTop: 2 }}>
                    {inst?.name ?? 'Maya Lin'} · {rt.steps.length} poses · ~{Math.max(1, Math.round(totalSec / 60))} min
                  </Text>
                </View>
                <Pressable
                  onPress={() => router.push(`/player/${rt.id}`)}
                  style={[styles.playBtn, { backgroundColor: theme.colors.surfaceForest }]}
                >
                  <Play size={15} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
                </Pressable>
              </View>

              <View style={styles.actions}>
                <Pressable
                  onPress={() => router.push({ pathname: '/routine-builder/edit', params: { id: rt.id } })}
                  style={[styles.chip, { backgroundColor: theme.colors.surfaceMuted }]}
                >
                  <Edit3 size={12} color={theme.colors.text} />
                  <Text style={[styles.chipTxt, { color: theme.colors.text }]}>Edit</Text>
                </Pressable>
                <Pressable
                  onPress={() => dispatch(duplicateCustomRoutine(rt.id))}
                  style={[styles.chip, { backgroundColor: theme.colors.surfaceMuted }]}
                >
                  <Copy size={12} color={theme.colors.text} />
                  <Text style={[styles.chipTxt, { color: theme.colors.text }]}>Duplicate</Text>
                </Pressable>
                <Pressable
                  onPress={() => setScheduleTarget(rt)}
                  style={[styles.chip, { backgroundColor: theme.colors.primarySoft }]}
                >
                  <CalendarPlus size={12} color={theme.colors.primaryDark} />
                  <Text style={[styles.chipTxt, { color: theme.colors.primaryDark }]}>Add to Plan</Text>
                </Pressable>
                <Pressable
                  onPress={() => dispatch(deleteCustomRoutine(rt.id))}
                  style={[styles.chip, { backgroundColor: theme.colors.dangerSoft }]}
                >
                  <Trash2 size={12} color={theme.colors.danger} />
                </Pressable>
              </View>
            </View>
          );
        })
      )}

      <View style={{ marginTop: 14 }}>
        <PillButton
          label="New Custom Routine"
          variant="forest"
          size="lg"
          fullWidth
          leftIcon={<Plus size={18} color="#FFFFFF" />}
          onPress={() => router.push('/routine-builder/edit')}
        />
      </View>

      <Modal visible={Boolean(scheduleTarget)} transparent animationType="fade" onRequestClose={() => setScheduleTarget(null)}>
        <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 17, color: theme.colors.text, marginBottom: 10 }}>
              Schedule “{scheduleTarget?.name}”
            </Text>
            {DAY_NAMES_FULL.map((dayName, idx) => (
              <Pressable
                key={dayName}
                onPress={() => {
                  if (!scheduleTarget) return;
                  const mins = Math.max(
                    5,
                    Math.round(scheduleTarget.steps.reduce((s, st) => s + st.durationSec + st.restAfterSec, 0) / 60)
                  );
                  dispatch(
                    addScheduledWorkout({
                      dayOfWeek: idx as DayOfWeek,
                      customRoutineId: scheduleTarget.id,
                      title: scheduleTarget.name,
                      category: scheduleTarget.category,
                      instructorId: scheduleTarget.instructorId,
                      durationMin: mins,
                      timeOfDay: '07:30',
                      status: 'planned',
                      reminderEnabled: true,
                    })
                  );
                  setNotice(`Added "${scheduleTarget.name}" to ${dayName}.`);
                  setScheduleTarget(null);
                }}
                style={[styles.dayRow, { backgroundColor: theme.colors.surfaceMuted }]}
              >
                <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 14, color: theme.colors.text }}>
                  {dayName}
                </Text>
              </Pressable>
            ))}
            <View style={{ marginTop: 8 }}>
              <PillButton label="Cancel" variant="secondary" fullWidth onPress={() => setScheduleTarget(null)} />
            </View>
          </View>
        </View>
      </Modal>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  addBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  notice: { padding: 12, borderRadius: Radius.md, marginBottom: 12 },
  card: { borderRadius: Radius.xl, padding: 14, borderWidth: 1, marginBottom: 12 },
  playBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: Radius.pill },
  chipTxt: { fontFamily: FontFamily.semiBold, fontSize: 11.5 },
  overlay: { flex: 1, justifyContent: 'center', padding: 20 },
  modalCard: { borderRadius: Radius.xxl, padding: 18 },
  dayRow: { paddingVertical: 11, paddingHorizontal: 14, borderRadius: Radius.md, marginBottom: 6 },
});
