import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Calendar,
  Check,
  Copy,
  List,
  Play,
  Plus,
  Repeat,
  SkipForward,
  Trash2,
  Wand2,
} from 'lucide-react-native';
import { AppScreen, EmptyState, PillButton, SectionTitle } from '@/components/common/CommonUI';
import { WORKOUT_PROGRAMS } from '@/features/explore/data/workouts';
import { INSTRUCTOR_BY_ID } from '@/features/instructors/data/instructors';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import {
  addScheduledWorkout,
  duplicateActivePlan,
  moveScheduledWorkout,
  removeScheduledWorkout,
  toggleRepeatWeekly,
  updateScheduledWorkout,
} from '@/store/slices/plannerSlice';
import type { DayOfWeek, ScheduledWorkout } from '@/types/domain';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { getDayOfWeekIndex } from '@/utils/fitness';
import { DAY_NAMES, DAY_NAMES_FULL } from '@/utils/format';

export default function MyPlanScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const plans = useAppSelector((s) => s.planner.weeklyPlans);
  const activePlanId = useAppSelector((s) => s.planner.activePlanId);
  const customRoutines = useAppSelector((s) => s.planner.customRoutines);

  const activePlan = plans.find((p) => p.id === activePlanId) ?? plans[0];
  const [selectedDay, setSelectedDay] = React.useState<DayOfWeek>(getDayOfWeekIndex());
  const [viewMode, setViewMode] = React.useState<'calendar' | 'weekly'>('calendar');
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [noteTarget, setNoteTarget] = React.useState<ScheduledWorkout | null>(null);
  const [noteDraft, setNoteDraft] = React.useState('');

  const completedCount = activePlan.items.filter((i) => i.status === 'completed').length;
  const totalCount = activePlan.items.length;
  const totalPlannedMin = activePlan.items.reduce((s, i) => s + i.durationMin, 0);

  const dayItems = React.useMemo(
    () =>
      activePlan.items
        .filter((i) => i.dayOfWeek === selectedDay)
        .sort((a, b) => a.order - b.order),
    [activePlan.items, selectedDay]
  );

  const renderItemCard = (item: ScheduledWorkout, showDayLabel = false) => {
    const inst = INSTRUCTOR_BY_ID[item.instructorId];
    const isDone = item.status === 'completed';
    const isSkipped = item.status === 'skipped';

    return (
      <View
        key={item.id}
        style={[
          styles.planCard,
          {
            backgroundColor: isDone ? theme.colors.primarySoft : theme.colors.surface,
            borderColor: isDone ? theme.colors.primary : theme.colors.border,
          },
          Shadows.card,
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 10.5, color: theme.colors.primary, letterSpacing: 0.4 }}>
              {showDayLabel ? `${DAY_NAMES_FULL[item.dayOfWeek].toUpperCase()} · ` : ''}
              {item.timeOfDay} · {item.durationMin} MIN
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: FontFamily.bold,
                fontSize: 15.5,
                color: theme.colors.text,
                marginTop: 2,
                textDecorationLine: isSkipped ? 'line-through' : 'none',
                opacity: isSkipped ? 0.6 : 1,
              }}
            >
              {item.title}
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted, marginTop: 1 }}>
              {inst?.name ?? 'Studio Coach'} · {isDone ? 'Completed' : isSkipped ? 'Skipped' : 'Planned'}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              const target = item.workoutId ?? item.customRoutineId ?? 'wk_refresh_flow';
              router.push(`/player/${target}`);
            }}
            style={[styles.playSmall, { backgroundColor: theme.colors.surfaceForest }]}
            accessibilityLabel={`Start ${item.title}`}
          >
            <Play size={14} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 1 }} />
          </Pressable>
        </View>

        {item.notes ? (
          <Text
            style={{
              fontFamily: FontFamily.regular,
              fontSize: 12,
              color: theme.colors.textSecondary,
              marginTop: 8,
              backgroundColor: theme.colors.surfaceMuted,
              padding: 8,
              borderRadius: Radius.sm,
            }}
          >
            Note: {item.notes}
          </Text>
        ) : null}

        <View style={styles.actionRow}>
          <Pressable
            onPress={() =>
              dispatch(
                updateScheduledWorkout({
                  id: item.id,
                  patch: { status: isDone ? 'planned' : 'completed' },
                })
              )
            }
            style={[styles.actChip, { backgroundColor: isDone ? theme.colors.primary : theme.colors.surfaceMuted }]}
          >
            <Check size={12} color={isDone ? '#FFFFFF' : theme.colors.text} />
            <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 11, color: isDone ? '#FFFFFF' : theme.colors.text }}>
              {isDone ? 'Done' : 'Complete'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              dispatch(
                updateScheduledWorkout({
                  id: item.id,
                  patch: { status: isSkipped ? 'planned' : 'skipped' },
                })
              )
            }
            style={[styles.actChip, { backgroundColor: theme.colors.surfaceMuted }]}
          >
            <SkipForward size={12} color={theme.colors.textSecondary} />
            <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 11, color: theme.colors.textSecondary }}>
              {isSkipped ? 'Restore' : 'Skip'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setNoteTarget(item);
              setNoteDraft(item.notes ?? '');
            }}
            style={[styles.actChip, { backgroundColor: theme.colors.surfaceMuted }]}
          >
            <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 11, color: theme.colors.textSecondary }}>Note</Text>
          </Pressable>

          <Pressable
            onPress={() =>
              dispatch(
                updateScheduledWorkout({
                  id: item.id,
                  patch: { reminderEnabled: !item.reminderEnabled },
                })
              )
            }
            style={[
              styles.actChip,
              {
                backgroundColor: item.reminderEnabled ? theme.colors.primarySoft : theme.colors.surfaceMuted,
              },
            ]}
          >
            <Bell size={12} color={item.reminderEnabled ? theme.colors.primaryDark : theme.colors.textMuted} />
          </Pressable>

          <Pressable
            onPress={() =>
              dispatch(moveScheduledWorkout({ id: item.id, targetDay: item.dayOfWeek, direction: 'up' }))
            }
            style={[styles.actChip, { backgroundColor: theme.colors.surfaceMuted }]}
          >
            <ArrowUp size={12} color={theme.colors.textSecondary} />
          </Pressable>

          <Pressable
            onPress={() =>
              dispatch(moveScheduledWorkout({ id: item.id, targetDay: item.dayOfWeek, direction: 'down' }))
            }
            style={[styles.actChip, { backgroundColor: theme.colors.surfaceMuted }]}
          >
            <ArrowDown size={12} color={theme.colors.textSecondary} />
          </Pressable>

          <Pressable
            onPress={() => dispatch(removeScheduledWorkout(item.id))}
            style={[styles.actChip, { backgroundColor: theme.colors.dangerSoft }]}
          >
            <Trash2 size={12} color={theme.colors.danger} />
          </Pressable>
        </View>

        {/* Quick Reschedule Day Mover */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 }}>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 10.5, color: theme.colors.textMuted, marginRight: 2 }}>
            Move:
          </Text>
          {DAY_NAMES.map((dn, idx) => (
            <Pressable
              key={dn}
              onPress={() =>
                dispatch(moveScheduledWorkout({ id: item.id, targetDay: idx as DayOfWeek }))
              }
              style={{
                paddingHorizontal: 6,
                paddingVertical: 3,
                borderRadius: 6,
                backgroundColor: idx === item.dayOfWeek ? theme.colors.surfaceForest : theme.colors.surfaceMuted,
              }}
            >
              <Text
                style={{
                  fontFamily: FontFamily.bold,
                  fontSize: 9.5,
                  color: idx === item.dayOfWeek ? '#FFFFFF' : theme.colors.textMuted,
                }}
              >
                {dn.slice(0, 1)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  };

  return (
    <AppScreen padBottomTab>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 28, color: theme.colors.text, letterSpacing: -0.7 }}>
            My Weekly Plan
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: theme.colors.textMuted }}>
            {activePlan.name} · {completedCount}/{totalCount} done · {totalPlannedMin} min/wk
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable
            onPress={() => setViewMode(viewMode === 'calendar' ? 'weekly' : 'calendar')}
            style={[styles.modeBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
            accessibilityLabel="Toggle calendar or list view"
          >
            {viewMode === 'calendar' ? (
              <List size={18} color={theme.colors.text} />
            ) : (
              <Calendar size={18} color={theme.colors.text} />
            )}
          </Pressable>
          <Pressable
            onPress={() => setShowAddModal(true)}
            style={[styles.modeBtn, { backgroundColor: theme.colors.surfaceForest, borderColor: theme.colors.surfaceForest }]}
            accessibilityLabel="Add workout to schedule"
          >
            <Plus size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      {/* Plan Toolbar */}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
        <Pressable
          onPress={() => dispatch(toggleRepeatWeekly())}
          style={[
            styles.toolChip,
            {
              backgroundColor: activePlan.repeatWeekly ? theme.colors.primarySoft : theme.colors.surface,
              borderColor: activePlan.repeatWeekly ? theme.colors.primary : theme.colors.border,
            },
          ]}
        >
          <Repeat size={13} color={theme.colors.primaryDark} />
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.primaryDark }}>
            Repeat: {activePlan.repeatWeekly ? 'On' : 'Off'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => dispatch(duplicateActivePlan())}
          style={[styles.toolChip, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
        >
          <Copy size={13} color={theme.colors.textSecondary} />
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.textSecondary }}>
            Duplicate
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/routine-builder')}
          style={[styles.toolChip, { backgroundColor: theme.colors.surfaceWarm, borderColor: theme.colors.border }]}
        >
          <Wand2 size={13} color={theme.colors.text} />
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.text }}>
            Routines ({customRoutines.length})
          </Text>
        </Pressable>
      </View>

      {/* Planned vs Completed Progress Strip */}
      <View
        style={[
          styles.summaryStrip,
          { backgroundColor: theme.colors.surfaceLime },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 13.5, color: theme.colors.textOnLime }}>
            Weekly completion
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textOnLime, opacity: 0.78 }}>
            {completedCount} completed · {Math.max(0, totalCount - completedCount)} remaining
          </Text>
        </View>
        <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 22, color: theme.colors.textOnLime, fontVariant: ['tabular-nums'] }}>
          {totalCount ? Math.round((completedCount / totalCount) * 100) : 0}%
        </Text>
      </View>

      {viewMode === 'calendar' ? (
        <>
          {/* Day selector */}
          <View style={styles.dayStrip}>
            {DAY_NAMES.map((dn, idx) => {
              const active = idx === selectedDay;
              const count = activePlan.items.filter((i) => i.dayOfWeek === idx).length;
              const allDone =
                count > 0 &&
                activePlan.items
                  .filter((i) => i.dayOfWeek === idx)
                  .every((i) => i.status === 'completed');
              return (
                <Pressable
                  key={dn}
                  onPress={() => setSelectedDay(idx as DayOfWeek)}
                  style={[
                    styles.dayPill,
                    {
                      backgroundColor: active ? theme.colors.surfaceForest : theme.colors.surface,
                      borderColor: active ? theme.colors.surfaceForest : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: FontFamily.bold,
                      fontSize: 11,
                      color: active ? 'rgba(255,255,255,0.75)' : theme.colors.textMuted,
                    }}
                  >
                    {dn}
                  </Text>
                  <Text
                    style={{
                      fontFamily: FontFamily.extraBold,
                      fontSize: 14,
                      color: active ? '#FFFFFF' : theme.colors.text,
                      marginTop: 2,
                    }}
                  >
                    {count}
                  </Text>
                  <View
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: 3,
                      marginTop: 4,
                      backgroundColor: allDone
                        ? theme.colors.blobAccent
                        : count > 0
                          ? active
                            ? '#FFFFFF'
                            : theme.colors.primary
                          : 'transparent',
                    }}
                  />
                </Pressable>
              );
            })}
          </View>

          <SectionTitle
            title={DAY_NAMES_FULL[selectedDay]}
            actionLabel="+ Add session"
            onAction={() => setShowAddModal(true)}
          />
          {dayItems.length === 0 ? (
            <EmptyState
              icon={<Calendar size={24} color={theme.colors.primaryDark} />}
              title="Rest day"
              description="No workouts scheduled on this day yet. Add a flow or enjoy recovery."
              actionLabel="Add workout"
              onAction={() => setShowAddModal(true)}
            />
          ) : (
            dayItems.map((it) => renderItemCard(it))
          )}
        </>
      ) : (
        <>
          <SectionTitle title="Full Week Schedule" />
          {[0, 1, 2, 3, 4, 5, 6].map((dayIdx) => {
            const items = activePlan.items
              .filter((i) => i.dayOfWeek === dayIdx)
              .sort((a, b) => a.order - b.order);
            if (!items.length) return null;
            return items.map((it) => renderItemCard(it, true));
          })}
        </>
      )}

      {/* Add Workout Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent onRequestClose={() => setShowAddModal(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.background }]}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 18, color: theme.colors.text, marginBottom: 4 }}>
              Add to {DAY_NAMES_FULL[selectedDay]}
            </Text>
            <Text style={{ fontFamily: FontFamily.regular, fontSize: 12.5, color: theme.colors.textMuted, marginBottom: 12 }}>
              Choose a studio program or custom routine.
            </Text>
            <ScrollView style={{ maxHeight: 360 }}>
              {customRoutines.map((rt) => (
                <Pressable
                  key={rt.id}
                  onPress={() => {
                    const mins = Math.max(
                      5,
                      Math.round(rt.steps.reduce((s, st) => s + st.durationSec + st.restAfterSec, 0) / 60)
                    );
                    dispatch(
                      addScheduledWorkout({
                        dayOfWeek: selectedDay,
                        customRoutineId: rt.id,
                        title: rt.name,
                        category: rt.category,
                        instructorId: rt.instructorId,
                        durationMin: mins,
                        timeOfDay: '07:30',
                        status: 'planned',
                        reminderEnabled: true,
                      })
                    );
                    setShowAddModal(false);
                  }}
                  style={[styles.pickRow, { backgroundColor: theme.colors.primarySoft }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.primaryDark }}>
                      {rt.name} (Custom)
                    </Text>
                    <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textSecondary }}>
                      {rt.steps.length} poses
                    </Text>
                  </View>
                  <Plus size={18} color={theme.colors.primaryDark} />
                </Pressable>
              ))}
              {WORKOUT_PROGRAMS.map((wk) => (
                <Pressable
                  key={wk.id}
                  onPress={() => {
                    dispatch(
                      addScheduledWorkout({
                        dayOfWeek: selectedDay,
                        workoutId: wk.id,
                        title: wk.title,
                        category: wk.category,
                        instructorId: wk.instructorId,
                        durationMin: wk.durationMin,
                        timeOfDay: '07:30',
                        status: 'planned',
                        reminderEnabled: true,
                      })
                    );
                    setShowAddModal(false);
                  }}
                  style={[styles.pickRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1 }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>
                      {wk.title}
                    </Text>
                    <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>
                      {wk.durationMin} min · {wk.difficulty}
                    </Text>
                  </View>
                  <Plus size={18} color={theme.colors.primary} />
                </Pressable>
              ))}
            </ScrollView>
            <View style={{ marginTop: 12 }}>
              <PillButton label="Close" variant="secondary" fullWidth onPress={() => setShowAddModal(false)} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Note Editor Modal */}
      <Modal visible={Boolean(noteTarget)} animationType="fade" transparent onRequestClose={() => setNoteTarget(null)}>
        <View style={[styles.modalOverlay, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.background }]}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 17, color: theme.colors.text, marginBottom: 10 }}>
              Session note
            </Text>
            <TextInput
              value={noteDraft}
              onChangeText={setNoteDraft}
              multiline
              placeholder="e.g. Keep blocks handy for Triangle Pose..."
              placeholderTextColor={theme.colors.textMuted}
              style={{
                minHeight: 88,
                backgroundColor: theme.colors.surface,
                borderRadius: Radius.md,
                borderWidth: 1,
                borderColor: theme.colors.border,
                padding: 12,
                fontFamily: FontFamily.regular,
                fontSize: 14,
                color: theme.colors.text,
                textAlignVertical: 'top',
              }}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <View style={{ flex: 1 }}>
                <PillButton label="Cancel" variant="secondary" fullWidth onPress={() => setNoteTarget(null)} />
              </View>
              <View style={{ flex: 1 }}>
                <PillButton
                  label="Save"
                  variant="forest"
                  fullWidth
                  onPress={() => {
                    if (noteTarget) {
                      dispatch(updateScheduledWorkout({ id: noteTarget.id, patch: { notes: noteDraft.trim() } }));
                    }
                    setNoteTarget(null);
                  }}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 12, gap: 10 },
  modeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: Radius.xl,
    marginBottom: 14,
  },
  dayStrip: { flexDirection: 'row', justifyContent: 'space-between', gap: 5, marginBottom: 18 },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  planCard: {
    borderRadius: Radius.xl,
    padding: 14,
    borderWidth: 1,
    marginBottom: 11,
  },
  playSmall: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  actChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', padding: 16 },
  modalCard: { borderRadius: Radius.xxl, padding: 20 },
  pickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: Radius.lg,
    marginBottom: 8,
  },
});
