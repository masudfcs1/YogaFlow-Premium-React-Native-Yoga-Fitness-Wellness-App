import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  LayoutGrid,
  List,
  MoreHorizontal,
  Play,
  Plus,
  RefreshCw,
  Repeat,
  SkipForward,
  Sparkles,
  StickyNote,
  Trash2,
  Wand2,
} from 'lucide-react-native';
import { ProgressRing } from '@/components/charts/Charts';
import { AppScreen, EmptyState, MetricBadge, PillButton, SectionTitle } from '@/components/common/CommonUI';
import { YogaPoseIllustration } from '@/components/yoga/YogaPoseIllustration';
import { WORKOUT_BY_ID, WORKOUT_PROGRAMS } from '@/features/explore/data/workouts';
import { INSTRUCTOR_BY_ID } from '@/features/instructors/data/instructors';
import { generatePersonalizedWeeklyPlan } from '@/features/onboarding/planGenerator';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import {
  addScheduledWorkout,
  duplicateActivePlan,
  moveScheduledWorkout,
  removeScheduledWorkout,
  replaceActivePlanItems,
  toggleRepeatWeekly,
  updateScheduledWorkout,
} from '@/store/slices/plannerSlice';
import type { DayOfWeek, FitnessGoal, ScheduledWorkout } from '@/types/domain';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { getDayOfWeekIndex } from '@/utils/fitness';
import { CATEGORY_LABELS, DAY_NAMES, DAY_NAMES_FULL } from '@/utils/format';

const PLAN_TEMPLATES: Array<{
  id: string;
  name: string;
  sub: string;
  goals: FitnessGoal[];
  duration: number;
  tone: 'lime' | 'cream' | 'sage';
}> = [
  {
    id: 'tpl_slim',
    name: 'Slim & Energize Week',
    sub: 'Vinyasa, Power & Core · ~30m/day',
    goals: ['weight_loss', 'core_strength'],
    duration: 30,
    tone: 'lime',
  },
  {
    id: 'tpl_flex',
    name: 'Mobility & Posture Week',
    sub: 'Flexibility, Hatha & Back Relief · ~22m/day',
    goals: ['flexibility', 'better_posture'],
    duration: 22,
    tone: 'cream',
  },
  {
    id: 'tpl_calm',
    name: 'Gentle Calm Reset',
    sub: 'Yin, Evening Sleep & Breathing · ~18m/day',
    goals: ['stress_reduction', 'overall_wellness'],
    duration: 18,
    tone: 'sage',
  },
];

function getWeekDates(): Array<{ dayIdx: DayOfWeek; dateNum: number; isToday: boolean }> {
  const now = new Date();
  const todayIdx = getDayOfWeekIndex(now);
  const monday = new Date(now);
  monday.setDate(now.getDate() - todayIdx);
  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { dayIdx: i as DayOfWeek, dateNum: d.getDate(), isToday: i === todayIdx };
  });
}

export default function MyPlanScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const plans = useAppSelector((s) => s.planner.weeklyPlans);
  const activePlanId = useAppSelector((s) => s.planner.activePlanId);
  const customRoutines = useAppSelector((s) => s.planner.customRoutines);
  const user = useAppSelector((s) => s.app.user);

  const activePlan = plans.find((p) => p.id === activePlanId) ?? plans[0];
  const weekDates = React.useMemo(() => getWeekDates(), []);
  const todayIdx = getDayOfWeekIndex();

  const [selectedDay, setSelectedDay] = React.useState<DayOfWeek>(todayIdx);
  const [viewMode, setViewMode] = React.useState<'calendar' | 'weekly'>('calendar');
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [showTemplates, setShowTemplates] = React.useState(false);
  const [noteTarget, setNoteTarget] = React.useState<ScheduledWorkout | null>(null);
  const [noteDraft, setNoteDraft] = React.useState('');
  const [manageTarget, setManageTarget] = React.useState<ScheduledWorkout | null>(null);
  const [replaceTarget, setReplaceTarget] = React.useState<ScheduledWorkout | null>(null);
  const [toast, setToast] = React.useState('');

  const completedCount = activePlan.items.filter((i) => i.status === 'completed').length;
  const skippedCount = activePlan.items.filter((i) => i.status === 'skipped').length;
  const totalCount = activePlan.items.length;
  const completionRatio = totalCount ? completedCount / totalCount : 0;
  const totalPlannedMin = activePlan.items.reduce((s, i) => s + i.durationMin, 0);
  const totalEstKcal = activePlan.items.reduce((s, i) => {
    const wk = i.workoutId ? WORKOUT_BY_ID[i.workoutId] : undefined;
    return s + (wk?.estimatedCalories ?? Math.round(i.durationMin * 5.2));
  }, 0);

  const nextPlanned = React.useMemo(
    () =>
      activePlan.items.find((i) => i.dayOfWeek === todayIdx && i.status === 'planned') ??
      activePlan.items.find((i) => i.status === 'planned') ??
      activePlan.items[0],
    [activePlan.items, todayIdx]
  );

  const dayItems = React.useMemo(
    () =>
      activePlan.items
        .filter((i) => i.dayOfWeek === selectedDay)
        .sort((a, b) => a.order - b.order),
    [activePlan.items, selectedDay]
  );

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2400);
  };

  const renderSessionCard = (item: ScheduledWorkout, compactDayLabel = false) => {
    const inst = INSTRUCTOR_BY_ID[item.instructorId] ?? INSTRUCTOR_BY_ID.inst_maya;
    const wk = item.workoutId ? WORKOUT_BY_ID[item.workoutId] : undefined;
    const customRt = item.customRoutineId
      ? customRoutines.find((r) => r.id === item.customRoutineId)
      : undefined;
    const heroPose = wk?.heroPoseId ?? customRt?.steps[0]?.poseId ?? 'warrior_2';
    const estKcal = wk?.estimatedCalories ?? Math.round(item.durationMin * 5.2);
    const isDone = item.status === 'completed';
    const isSkipped = item.status === 'skipped';

    return (
      <View
        key={item.id}
        style={[
          styles.sessionCard,
          {
            backgroundColor: isDone ? theme.colors.primarySoft : theme.colors.surface,
            borderColor: isDone ? theme.colors.primary : theme.colors.border,
          },
          Shadows.soft,
        ]}
      >
        <View style={styles.sessionTop}>
          {/* Instructor Pose Thumbnail */}
          <View
            style={[
              styles.thumbBox,
              {
                backgroundColor: isDone
                  ? theme.colors.surface
                  : isSkipped
                    ? theme.colors.surfaceMuted
                    : theme.colors.blobLight,
              },
            ]}
          >
            <YogaPoseIllustration
              poseId={heroPose}
              instructorId={item.instructorId}
              width={72}
              height={76}
              showBlob={false}
            />
          </View>

          <View style={{ flex: 1, marginLeft: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <Text
                style={{
                  fontFamily: FontFamily.bold,
                  fontSize: 10.5,
                  color: theme.colors.primary,
                  letterSpacing: 0.4,
                }}
              >
                {compactDayLabel ? `${DAY_NAMES[item.dayOfWeek].toUpperCase()} · ` : ''}
                {item.timeOfDay}
              </Text>
              <MetricBadge
                label={isDone ? 'DONE' : isSkipped ? 'SKIPPED' : (CATEGORY_LABELS[item.category] ?? item.category).toUpperCase()}
                tone={isDone ? 'forest' : isSkipped ? 'muted' : 'sage'}
              />
            </View>

            <Text
              numberOfLines={1}
              style={{
                fontFamily: FontFamily.bold,
                fontSize: 16,
                color: theme.colors.text,
                marginTop: 4,
                textDecorationLine: isSkipped ? 'line-through' : 'none',
                opacity: isSkipped ? 0.58 : 1,
                letterSpacing: -0.2,
              }}
            >
              {item.title}
            </Text>

            <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted, marginTop: 2 }}>
              {inst.name}
            </Text>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 }}>
              <View style={styles.metaInline}>
                <Clock size={12} color={theme.colors.textMuted} />
                <Text style={[styles.metaInlineTxt, { color: theme.colors.textSecondary }]}>
                  {item.durationMin}m
                </Text>
              </View>
              <View style={styles.metaInline}>
                <Flame size={12} color={theme.colors.accentAmber} />
                <Text style={[styles.metaInlineTxt, { color: theme.colors.textSecondary }]}>
                  ~{estKcal} cal*
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={() => {
              const target = item.workoutId ?? item.customRoutineId ?? 'wk_refresh_flow';
              router.push(`/player/${target}`);
            }}
            accessibilityLabel={`Start ${item.title}`}
            style={({ pressed }) => [
              styles.playCircle,
              {
                backgroundColor: isDone ? theme.colors.primary : theme.colors.surfaceForest,
                transform: [{ scale: pressed ? 0.94 : 1 }],
              },
              Shadows.card,
            ]}
          >
            <Play size={16} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
          </Pressable>
        </View>

        {item.notes ? (
          <View style={[styles.noteStrip, { backgroundColor: theme.colors.surfaceMuted }]}>
            <StickyNote size={13} color={theme.colors.primary} />
            <Text numberOfLines={2} style={{ flex: 1, fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textSecondary }}>
              {item.notes}
            </Text>
          </View>
        ) : null}

        {/* Clean Uncluttered Action Footer */}
        <View style={[styles.cardFooter, { borderTopColor: isDone ? 'rgba(94,124,75,0.2)' : theme.colors.border }]}>
          <Pressable
            onPress={() =>
              dispatch(
                updateScheduledWorkout({
                  id: item.id,
                  patch: { status: isDone ? 'planned' : 'completed' },
                })
              )
            }
            style={[
              styles.doneBtn,
              {
                backgroundColor: isDone ? theme.colors.primary : theme.colors.surfaceMuted,
              },
            ]}
          >
            <Check size={13} color={isDone ? '#FFFFFF' : theme.colors.text} strokeWidth={2.5} />
            <Text
              style={{
                fontFamily: FontFamily.bold,
                fontSize: 12,
                color: isDone ? '#FFFFFF' : theme.colors.text,
              }}
            >
              {isDone ? 'Completed' : 'Mark Done'}
            </Text>
          </Pressable>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Pressable
              onPress={() =>
                dispatch(
                  updateScheduledWorkout({
                    id: item.id,
                    patch: { status: isSkipped ? 'planned' : 'skipped' },
                  })
                )
              }
              style={[styles.iconPill, { backgroundColor: theme.colors.surfaceMuted }]}
              accessibilityLabel={isSkipped ? 'Restore workout' : 'Skip workout'}
            >
              <SkipForward size={14} color={isSkipped ? theme.colors.primary : theme.colors.textSecondary} />
            </Pressable>

            <Pressable
              onPress={() => {
                setNoteTarget(item);
                setNoteDraft(item.notes ?? '');
              }}
              style={[
                styles.iconPill,
                { backgroundColor: item.notes ? theme.colors.primarySoft : theme.colors.surfaceMuted },
              ]}
              accessibilityLabel="Add or edit note"
            >
              <StickyNote size={14} color={item.notes ? theme.colors.primaryDark : theme.colors.textSecondary} />
            </Pressable>

            <Pressable
              onPress={() => {
                dispatch(
                  updateScheduledWorkout({
                    id: item.id,
                    patch: { reminderEnabled: !item.reminderEnabled },
                  })
                );
                flash(item.reminderEnabled ? 'Reminder turned off' : 'Reminder enabled');
              }}
              style={[
                styles.iconPill,
                { backgroundColor: item.reminderEnabled ? theme.colors.surfaceLime : theme.colors.surfaceMuted },
              ]}
              accessibilityLabel="Toggle reminder"
            >
              <Bell size={14} color={item.reminderEnabled ? theme.colors.textOnLime : theme.colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => setManageTarget(item)}
              style={[styles.iconPill, { backgroundColor: theme.colors.surfaceMuted }]}
              accessibilityLabel="More options"
            >
              <MoreHorizontal size={15} color={theme.colors.text} />
            </Pressable>
          </View>
        </View>
      </View>
    );
  };

  return (
    <AppScreen padBottomTab>
      {/* Editorial Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 11.5, letterSpacing: 0.9, color: theme.colors.primary }}>
            WEEKLY SCHEDULE
          </Text>
          <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 28, color: theme.colors.text, letterSpacing: -0.7, marginTop: 1 }}>
            My Weekly Plan
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={() => setViewMode(viewMode === 'calendar' ? 'weekly' : 'calendar')}
            style={[styles.headerBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}
            accessibilityLabel="Toggle calendar or full week view"
          >
            {viewMode === 'calendar' ? (
              <List size={18} color={theme.colors.text} />
            ) : (
              <Calendar size={18} color={theme.colors.text} />
            )}
          </Pressable>
          <Pressable
            onPress={() => setShowAddModal(true)}
            style={[styles.headerBtn, { backgroundColor: theme.colors.surfaceForest, borderColor: theme.colors.surfaceForest }, Shadows.card]}
            accessibilityLabel="Add workout to plan"
          >
            <Plus size={19} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      {toast ? (
        <View style={[styles.toastBar, { backgroundColor: theme.colors.surfaceLime }]}>
          <CheckCircle2 size={14} color={theme.colors.textOnLime} />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.textOnLime }}>{toast}</Text>
        </View>
      ) : null}

      {/* Dark Forest Hero Summary Card */}
      <View style={[styles.heroCard, { backgroundColor: theme.colors.surfaceForest }, Shadows.floating]}>
        <View style={styles.heroGlow} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: 14 }}>
            <Pressable
              onPress={() => {
                dispatch(toggleRepeatWeekly());
                flash(activePlan.repeatWeekly ? 'Weekly repeat paused' : 'Repeating weekly');
              }}
              style={styles.repeatBadge}
            >
              <Repeat size={11} color="#D4E3C2" />
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 10.5, color: '#D4E3C2', letterSpacing: 0.4 }}>
                {activePlan.repeatWeekly ? 'REPEATS WEEKLY' : 'ONE-TIME PLAN'}
              </Text>
            </Pressable>

            <Text numberOfLines={1} style={{ fontFamily: FontFamily.extraBold, fontSize: 21, color: '#FFFFFF', marginTop: 8, letterSpacing: -0.4 }}>
              {activePlan.name}
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: 'rgba(255,255,255,0.74)', marginTop: 2 }}>
              {completedCount} of {totalCount} completed{skippedCount ? ` · ${skippedCount} skipped` : ''}
            </Text>
          </View>

          <ProgressRing
            progress={completionRatio}
            size={78}
            strokeWidth={7.5}
            color="#D4E3C2"
            trackColor="rgba(255,255,255,0.16)"
            label={`${Math.round(completionRatio * 100)}%`}
            labelColor="#FFFFFF"
          />
        </View>

        <View style={styles.heroDivider} />

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', gap: 18 }}>
            <View>
              <Text style={styles.heroStatVal}>{totalPlannedMin}m</Text>
              <Text style={styles.heroStatLbl}>Planned</Text>
            </View>
            <View>
              <Text style={styles.heroStatVal}>~{totalEstKcal}</Text>
              <Text style={styles.heroStatLbl}>Est. Cal*</Text>
            </View>
          </View>
          {nextPlanned ? (
            <Pressable
              onPress={() => router.push(`/player/${nextPlanned.workoutId ?? nextPlanned.customRoutineId ?? 'wk_refresh_flow'}`)}
              style={styles.heroCta}
            >
              <Play size={12} color="#0F2A1E" fill="#0F2A1E" />
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: '#0F2A1E' }}>Start Next</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Clean Horizontal Action Toolbar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -20, marginBottom: 18 }}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        <Pressable
          onPress={() => setShowTemplates(true)}
          style={[styles.toolPill, { backgroundColor: theme.colors.surfaceLime }]}
        >
          <LayoutGrid size={13} color={theme.colors.textOnLime} />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.textOnLime }}>Templates</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/ai-coach')}
          style={[styles.toolPill, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1 }]}
        >
          <Sparkles size={13} color={theme.colors.primaryDark} />
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.text }}>AI Build Week</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/routine-builder')}
          style={[styles.toolPill, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1 }]}
        >
          <Wand2 size={13} color={theme.colors.textSecondary} />
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.text }}>
            Routines ({customRoutines.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            dispatch(duplicateActivePlan());
            flash('Duplicated weekly plan');
          }}
          style={[styles.toolPill, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1 }]}
        >
          <Copy size={13} color={theme.colors.textSecondary} />
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.text }}>Duplicate</Text>
        </Pressable>
      </ScrollView>

      {viewMode === 'calendar' ? (
        <>
          {/* Modern Calendar Week Strip */}
          <View style={styles.dayStrip}>
            {weekDates.map(({ dayIdx, dateNum, isToday }) => {
              const active = dayIdx === selectedDay;
              const items = activePlan.items.filter((i) => i.dayOfWeek === dayIdx);
              const allDone = items.length > 0 && items.every((i) => i.status === 'completed');
              const hasPlanned = items.some((i) => i.status === 'planned');

              return (
                <Pressable
                  key={dayIdx}
                  onPress={() => setSelectedDay(dayIdx)}
                  style={[
                    styles.dayPill,
                    {
                      backgroundColor: active ? theme.colors.surfaceForest : theme.colors.surface,
                      borderColor: active
                        ? theme.colors.surfaceForest
                        : isToday
                          ? theme.colors.primary
                          : theme.colors.border,
                      borderWidth: isToday && !active ? 1.8 : 1,
                    },
                    active && Shadows.card,
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: FontFamily.bold,
                      fontSize: 10,
                      color: active ? 'rgba(255,255,255,0.72)' : theme.colors.textMuted,
                    }}
                  >
                    {DAY_NAMES[dayIdx].toUpperCase()}
                  </Text>
                  <Text
                    style={{
                      fontFamily: FontFamily.extraBold,
                      fontSize: 16,
                      color: active ? '#FFFFFF' : theme.colors.text,
                      marginTop: 4,
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    {dateNum}
                  </Text>
                  <View style={styles.dayStatusSlot}>
                    {allDone ? (
                      <Check size={11} color={active ? '#D4E3C2' : theme.colors.primary} strokeWidth={3} />
                    ) : hasPlanned ? (
                      <View
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: active ? '#D4E3C2' : theme.colors.primary,
                        }}
                      />
                    ) : (
                      <View style={{ width: 6, height: 6 }} />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>

          <SectionTitle
            title={`${DAY_NAMES_FULL[selectedDay]}${selectedDay === todayIdx ? ' · Today' : ''}`}
            actionLabel="+ Add"
            onAction={() => setShowAddModal(true)}
          />

          {dayItems.length === 0 ? (
            <EmptyState
              icon={<Calendar size={24} color={theme.colors.primaryDark} />}
              title="Rest & Recovery Day"
              description="No workouts scheduled on this day yet. Keep it mindful or add a light stretch."
              actionLabel="Add Session"
              onAction={() => setShowAddModal(true)}
            />
          ) : (
            dayItems.map((it) => renderSessionCard(it))
          )}

          {/* Custom Routines Shelf */}
          <SectionTitle
            title="Your Custom Routines"
            actionLabel={customRoutines.length ? 'Manage' : '+ Create'}
            onAction={() => router.push(customRoutines.length ? '/routine-builder' : '/routine-builder/edit')}
            style={{ marginTop: 14 }}
          />
          {customRoutines.length === 0 ? (
            <Pressable
              onPress={() => router.push('/routine-builder/edit')}
              style={[styles.createRoutineBanner, { backgroundColor: theme.colors.surfaceWarm, borderColor: theme.colors.border }]}
            >
              <View style={[styles.routineIconCircle, { backgroundColor: theme.colors.surface }]}>
                <Wand2 size={18} color={theme.colors.primaryDark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: FontFamily.bold, fontSize: 14.5, color: theme.colors.text }}>
                  Compose your own sequence
                </Text>
                <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted, marginTop: 1 }}>
                  Pick poses, rest intervals, instructor & warm-up
                </Text>
              </View>
              <Plus size={18} color={theme.colors.primaryDark} />
            </Pressable>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -20, marginBottom: 6 }}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
            >
              {customRoutines.map((rt) => (
                <Pressable
                  key={rt.id}
                  onPress={() => router.push(`/player/${rt.id}`)}
                  style={[styles.miniRoutineCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}
                >
                  <YogaPoseIllustration poseId={rt.steps[0]?.poseId ?? 'mountain'} instructorId={rt.instructorId} width={60} height={60} showBlob />
                  <Text numberOfLines={1} style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.text, marginTop: 6 }}>
                    {rt.name}
                  </Text>
                  <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>
                    {rt.steps.length} poses
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}

          {/* Full Week-at-a-Glance Visual Timeline (eliminates empty space!) */}
          <SectionTitle title="Week at a Glance" style={{ marginTop: 20 }} />
          <View style={[styles.roadmapCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
            {[0, 1, 2, 3, 4, 5, 6].map((dIdx) => {
              const items = activePlan.items.filter((i) => i.dayOfWeek === dIdx);
              const primary = items[0];
              const isSelected = dIdx === selectedDay;
              const isDone = items.length > 0 && items.every((i) => i.status === 'completed');
              const isSkipped = items.length > 0 && items.every((i) => i.status === 'skipped');
              const dayMin = items.reduce((s, i) => s + i.durationMin, 0);

              return (
                <Pressable
                  key={dIdx}
                  onPress={() => setSelectedDay(dIdx as DayOfWeek)}
                  style={[
                    styles.roadmapRow,
                    dIdx < 6 && { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
                    isSelected && { backgroundColor: theme.colors.primarySoft, marginHorizontal: -14, paddingHorizontal: 14, borderRadius: 12 },
                  ]}
                >
                  <View
                    style={[
                      styles.roadmapDot,
                      {
                        backgroundColor: isDone
                          ? theme.colors.primary
                          : isSelected
                            ? theme.colors.surfaceForest
                            : isSkipped
                              ? theme.colors.borderStrong
                              : theme.colors.surfaceMuted,
                      },
                    ]}
                  >
                    {isDone ? (
                      <Check size={11} color="#FFFFFF" strokeWidth={3} />
                    ) : (
                      <Text
                        style={{
                          fontFamily: FontFamily.bold,
                          fontSize: 9.5,
                          color: isSelected ? '#FFFFFF' : theme.colors.textMuted,
                        }}
                      >
                        {DAY_NAMES[dIdx].slice(0, 1)}
                      </Text>
                    )}
                  </View>

                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={{ fontFamily: FontFamily.bold, fontSize: 13.5, color: theme.colors.text }}>
                      {DAY_NAMES_FULL[dIdx]}
                      {dIdx === todayIdx ? (
                        <Text style={{ color: theme.colors.primary, fontSize: 11 }}>  • Today</Text>
                      ) : null}
                    </Text>
                    <Text numberOfLines={1} style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>
                      {primary
                        ? `${primary.title}${items.length > 1 ? ` +${items.length - 1} more` : ''}`
                        : 'Rest & Recovery'}
                    </Text>
                  </View>

                  <Text
                    style={{
                      fontFamily: FontFamily.bold,
                      fontSize: 12,
                      color: isDone ? theme.colors.primary : theme.colors.textSecondary,
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    {dayMin ? `${dayMin}m` : 'Rest'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : (
        <>
          <SectionTitle title="Full Week Schedule" actionLabel="Calendar View" onAction={() => setViewMode('calendar')} />
          {[0, 1, 2, 3, 4, 5, 6].map((dayIdx) => {
            const items = activePlan.items
              .filter((i) => i.dayOfWeek === dayIdx)
              .sort((a, b) => a.order - b.order);
            if (!items.length) return null;
            return (
              <View key={dayIdx} style={{ marginBottom: 8 }}>
                <Text
                  style={{
                    fontFamily: FontFamily.bold,
                    fontSize: 12.5,
                    color: dayIdx === todayIdx ? theme.colors.primary : theme.colors.textMuted,
                    letterSpacing: 0.4,
                    marginBottom: 8,
                  }}
                >
                  {DAY_NAMES_FULL[dayIdx].toUpperCase()}
                  {dayIdx === todayIdx ? ' · TODAY' : ''}
                </Text>
                {items.map((it) => renderSessionCard(it))}
              </View>
            );
          })}
        </>
      )}

      {/* Add Session Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent onRequestClose={() => setShowAddModal(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.background }]}>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 19, color: theme.colors.text }}>
              Add to {DAY_NAMES_FULL[selectedDay]}
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 12.5, color: theme.colors.textMuted, marginTop: 2, marginBottom: 12 }}>
              Choose a studio workout or one of your custom routines.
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
                    flash(`Added "${rt.name}"`);
                  }}
                  style={[styles.pickRow, { backgroundColor: theme.colors.primarySoft }]}
                >
                  <YogaPoseIllustration poseId={rt.steps[0]?.poseId ?? 'mountain'} instructorId={rt.instructorId} width={44} height={44} showBlob={false} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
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
                    flash(`Scheduled "${wk.title}"`);
                  }}
                  style={[styles.pickRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1 }]}
                >
                  <YogaPoseIllustration poseId={wk.heroPoseId} instructorId={wk.instructorId} width={44} height={44} showBlob={false} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>{wk.title}</Text>
                    <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>
                      {wk.durationMin} min · ~{wk.estimatedCalories} cal* · {wk.difficulty}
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

      {/* Replace Workout Modal */}
      <Modal visible={Boolean(replaceTarget)} animationType="slide" transparent onRequestClose={() => setReplaceTarget(null)}>
        <View style={[styles.modalOverlay, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.background }]}>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 18, color: theme.colors.text, marginBottom: 10 }}>
              Swap “{replaceTarget?.title}”
            </Text>
            <ScrollView style={{ maxHeight: 340 }}>
              {WORKOUT_PROGRAMS.map((wk) => (
                <Pressable
                  key={wk.id}
                  onPress={() => {
                    if (replaceTarget) {
                      dispatch(
                        updateScheduledWorkout({
                          id: replaceTarget.id,
                          patch: {
                            workoutId: wk.id,
                            customRoutineId: undefined,
                            title: wk.title,
                            category: wk.category,
                            instructorId: wk.instructorId,
                            durationMin: wk.durationMin,
                            status: 'planned',
                          },
                        })
                      );
                      flash(`Swapped to "${wk.title}"`);
                    }
                    setReplaceTarget(null);
                  }}
                  style={[styles.pickRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1 }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>{wk.title}</Text>
                    <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>
                      {wk.durationMin} min · {wk.difficulty}
                    </Text>
                  </View>
                  <RefreshCw size={15} color={theme.colors.primary} />
                </Pressable>
              ))}
            </ScrollView>
            <View style={{ marginTop: 10 }}>
              <PillButton label="Cancel" variant="secondary" fullWidth onPress={() => setReplaceTarget(null)} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Manage Session Bottom Sheet */}
      <Modal visible={Boolean(manageTarget)} animationType="fade" transparent onRequestClose={() => setManageTarget(null)}>
        <View style={[styles.modalOverlay, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.background }]}>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 17, color: theme.colors.text }}>
              {manageTarget?.title}
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted, marginTop: 2, marginBottom: 14 }}>
              Move to another day, reorder, replace, or remove
            </Text>

            <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.textSecondary, marginBottom: 8 }}>
              Move to Day
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 5, marginBottom: 16 }}>
              {DAY_NAMES.map((dn, idx) => {
                const isCur = manageTarget?.dayOfWeek === idx;
                return (
                  <Pressable
                    key={dn}
                    onPress={() => {
                      if (manageTarget) {
                        dispatch(moveScheduledWorkout({ id: manageTarget.id, targetDay: idx as DayOfWeek }));
                        setSelectedDay(idx as DayOfWeek);
                        flash(`Moved to ${DAY_NAMES_FULL[idx]}`);
                      }
                      setManageTarget(null);
                    }}
                    style={[
                      styles.moveDayChip,
                      {
                        backgroundColor: isCur ? theme.colors.surfaceForest : theme.colors.surface,
                        borderColor: isCur ? theme.colors.surfaceForest : theme.colors.border,
                      },
                    ]}
                  >
                    <Text style={{ fontFamily: FontFamily.bold, fontSize: 11, color: isCur ? '#FFFFFF' : theme.colors.text }}>
                      {dn}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
              <Pressable
                onPress={() => {
                  if (manageTarget) dispatch(moveScheduledWorkout({ id: manageTarget.id, targetDay: manageTarget.dayOfWeek, direction: 'up' }));
                  setManageTarget(null);
                }}
                style={[styles.sheetBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
              >
                <ArrowUp size={15} color={theme.colors.text} />
                <Text style={[styles.sheetBtnTxt, { color: theme.colors.text }]}>Move Up</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (manageTarget) dispatch(moveScheduledWorkout({ id: manageTarget.id, targetDay: manageTarget.dayOfWeek, direction: 'down' }));
                  setManageTarget(null);
                }}
                style={[styles.sheetBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
              >
                <ArrowDown size={15} color={theme.colors.text} />
                <Text style={[styles.sheetBtnTxt, { color: theme.colors.text }]}>Move Down</Text>
              </Pressable>
            </View>

            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
              <Pressable
                onPress={() => {
                  const target = manageTarget;
                  setManageTarget(null);
                  if (target) setReplaceTarget(target);
                }}
                style={[styles.sheetBtn, { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.border }]}
              >
                <RefreshCw size={15} color={theme.colors.primaryDark} />
                <Text style={[styles.sheetBtnTxt, { color: theme.colors.primaryDark }]}>Swap Flow</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (manageTarget) {
                    dispatch(removeScheduledWorkout(manageTarget.id));
                    flash('Removed from schedule');
                  }
                  setManageTarget(null);
                }}
                style={[styles.sheetBtn, { backgroundColor: theme.colors.dangerSoft, borderColor: theme.colors.dangerSoft }]}
              >
                <Trash2 size={15} color={theme.colors.danger} />
                <Text style={[styles.sheetBtnTxt, { color: theme.colors.danger }]}>Remove</Text>
              </Pressable>
            </View>

            <PillButton label="Close" variant="secondary" fullWidth onPress={() => setManageTarget(null)} />
          </View>
        </View>
      </Modal>

      {/* Weekly Plan Templates Modal */}
      <Modal visible={showTemplates} animationType="slide" transparent onRequestClose={() => setShowTemplates(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.background }]}>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 19, color: theme.colors.text }}>
              Weekly Plan Templates
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 12.5, color: theme.colors.textMuted, marginTop: 2, marginBottom: 14 }}>
              Switch your 7-day plan instantly based on your focus.
            </Text>
            {PLAN_TEMPLATES.map((tpl) => (
              <Pressable
                key={tpl.id}
                onPress={() => {
                  const built = generatePersonalizedWeeklyPlan({
                    goals: tpl.goals,
                    fitnessLevel: user.fitnessLevel,
                    preferredDurationMin: tpl.duration,
                    preferredInstructorIds: user.preferredInstructorIds,
                  });
                  dispatch(replaceActivePlanItems({ name: tpl.name, items: built.items }));
                  setShowTemplates(false);
                  flash(`Applied "${tpl.name}"`);
                }}
                style={[
                  styles.tplCard,
                  {
                    backgroundColor:
                      tpl.tone === 'lime'
                        ? theme.colors.surfaceLime
                        : tpl.tone === 'cream'
                          ? theme.colors.surfaceWarm
                          : theme.colors.primarySoft,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FontFamily.bold, fontSize: 15, color: theme.colors.text }}>{tpl.name}</Text>
                  <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 }}>
                    {tpl.sub}
                  </Text>
                </View>
                <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.primaryDark }}>Apply →</Text>
              </Pressable>
            ))}
            <View style={{ marginTop: 6 }}>
              <PillButton label="Close" variant="secondary" fullWidth onPress={() => setShowTemplates(false)} />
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
                minHeight: 92,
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
                  label="Save Note"
                  variant="forest"
                  fullWidth
                  onPress={() => {
                    if (noteTarget) {
                      dispatch(updateScheduledWorkout({ id: noteTarget.id, patch: { notes: noteDraft.trim() } }));
                      flash('Note saved');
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
  headerBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  toastBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    marginBottom: 12,
    alignSelf: 'center',
  },
  heroCard: {
    borderRadius: Radius.xxl,
    padding: 18,
    marginBottom: 14,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    right: -28,
    top: -32,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(212,227,194,0.12)',
  },
  repeatBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(212,227,194,0.14)',
  },
  heroDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.12)', marginVertical: 14 },
  heroStatVal: { fontFamily: FontFamily.extraBold, fontSize: 18, color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  heroStatLbl: { fontFamily: FontFamily.medium, fontSize: 10.5, color: 'rgba(255,255,255,0.68)' },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#D4E3C2',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: Radius.pill,
  },
  toolPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  dayStrip: { flexDirection: 'row', justifyContent: 'space-between', gap: 5, marginBottom: 18 },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: Radius.lg,
  },
  dayStatusSlot: { height: 14, alignItems: 'center', justifyContent: 'center', marginTop: 3 },
  sessionCard: {
    borderRadius: Radius.xl,
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  sessionTop: { flexDirection: 'row', alignItems: 'center' },
  thumbBox: {
    width: 76,
    height: 80,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  metaInline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaInlineTxt: { fontFamily: FontFamily.semiBold, fontSize: 11.5 },
  playCircle: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  noteStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: Radius.md,
    marginTop: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: 1,
  },
  doneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  iconPill: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createRoutineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: Radius.xl,
    borderWidth: 1,
  },
  routineIconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  miniRoutineCard: {
    width: 118,
    padding: 10,
    borderRadius: Radius.xl,
    borderWidth: 1,
    alignItems: 'center',
  },
  roadmapCard: {
    borderRadius: Radius.xl,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
  },
  roadmapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },
  roadmapDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', padding: 14 },
  modalCard: { borderRadius: Radius.xxl, padding: 20 },
  pickRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: Radius.lg, marginBottom: 8 },
  moveDayChip: { flex: 1, paddingVertical: 9, borderRadius: Radius.md, borderWidth: 1, alignItems: 'center' },
  sheetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  sheetBtnTxt: { fontFamily: FontFamily.bold, fontSize: 12.5 },
  tplCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: Radius.xl,
    marginBottom: 10,
  },
});
