import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import {
  Activity,
  Download,
  Flame,
  HeartPulse,
  Plus,
  Trash2,
  Trophy,
} from 'lucide-react-native';
import {
  ActivityHeatmap,
  AnimatedBarChart,
  AnimatedLineChart,
  ProgressRing,
} from '@/components/charts/Charts';
import { AppScreen, EmptyState, PillButton, SectionTitle } from '@/components/common/CommonUI';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { exportTextFile } from '@/services/export/exportService';
import {
  addWeightEntry,
  clearSamplePreviewData,
  loadSamplePreviewData,
} from '@/store/slices/fitnessSlice';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import {
  calculateBmi,
  calculateStreak,
  calculateXpLevel,
  getTodayKey,
  sessionsToCsv,
  shiftDateKey,
} from '@/utils/fitness';
import { DAY_NAMES, formatMinutesLabel } from '@/utils/format';

type RangeKey = 'day' | 'week' | 'month' | 'year';

export default function ProgressScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.app.user);
  const sessions = useAppSelector((s) => s.fitness.sessions);
  const weights = useAppSelector((s) => s.fitness.weightEntries);

  const [range, setRange] = React.useState<RangeKey>('week');
  const [newWeight, setNewWeight] = React.useState('');
  const [exportMsg, setExportMsg] = React.useState('');

  const hasSample = sessions.some((s) => s.isSampleData) || weights.some((w) => w.isSampleData);
  const todayKey = getTodayKey();

  const rangeSessions = React.useMemo(() => {
    const daysBack = range === 'day' ? 0 : range === 'week' ? 6 : range === 'month' ? 29 : 364;
    const cutoff = shiftDateKey(-daysBack);
    return sessions.filter((s) => s.dateKey >= cutoff && s.dateKey <= todayKey);
  }, [sessions, range, todayKey]);

  const totalMin = Math.round(rangeSessions.reduce((s, r) => s + r.durationSec, 0) / 60);
  const totalKcal = rangeSessions.reduce((s, r) => s + r.estimatedCalories, 0);
  const activeDays = new Set(rangeSessions.map((r) => r.dateKey)).size;
  const completionRate =
    rangeSessions.length === 0
      ? 0
      : Math.round(
          (rangeSessions.reduce((s, r) => s + r.completedPoses / Math.max(1, r.totalPoses), 0) /
            rangeSessions.length) *
            100
        );
  const streak = calculateStreak(sessions);
  const totalXp = sessions.reduce((s, r) => s + r.xpEarned, 0);
  const xpInfo = calculateXpLevel(totalXp);

  const latestWeight = weights.length ? weights[weights.length - 1].weightKg : user.weightKg;
  const bmi = calculateBmi(user.heightCm, latestWeight);
  const last7Min = Math.round(
    sessions.filter((s) => s.dateKey >= shiftDateKey(-6)).reduce((sum, s) => sum + s.durationSec, 0) / 60
  );
  const prev7Min = Math.round(
    sessions
      .filter((s) => s.dateKey >= shiftDateKey(-13) && s.dateKey <= shiftDateKey(-7))
      .reduce((sum, s) => sum + s.durationSec, 0) / 60
  );
  const weekDeltaMin = last7Min - prev7Min;

  // Bar chart data (last 7 days or buckets)
  const barData = React.useMemo(() => {
    if (range === 'week' || range === 'day') {
      return Array.from({ length: 7 }).map((_, i) => {
        const dk = shiftDateKey(i - 6);
        const mins = Math.round(
          sessions.filter((s) => s.dateKey === dk).reduce((sum, s) => sum + s.durationSec, 0) / 60
        );
        const d = new Date(`${dk}T12:00:00`);
        return {
          label: DAY_NAMES[(d.getDay() + 6) % 7],
          value: mins,
          highlight: dk === todayKey,
        };
      });
    }
    if (range === 'month') {
      return [0, 1, 2, 3].map((wkIdx) => {
        const start = shiftDateKey(-27 + wkIdx * 7);
        const end = shiftDateKey(-21 + wkIdx * 7);
        const mins = Math.round(
          sessions
            .filter((s) => s.dateKey >= start && s.dateKey <= end)
            .reduce((sum, s) => sum + s.durationSec, 0) / 60
        );
        return { label: `W${wkIdx + 1}`, value: mins, highlight: wkIdx === 3 };
      });
    }
    return ['Q1', 'Q2', 'Q3', 'Q4'].map((q, qi) => ({
      label: q,
      value: Math.round(
        sessions
          .filter((s) => {
            const m = Number(s.dateKey.slice(5, 7));
            return Math.floor((m - 1) / 3) === qi;
          })
          .reduce((sum, s) => sum + s.durationSec, 0) / 60
      ),
      highlight: qi === Math.floor(new Date().getMonth() / 3),
    }));
  }, [sessions, range, todayKey]);

  // 70-day activity heatmap (10 weeks x 7 days)
  const heatmapCells = React.useMemo(() => {
    const map = new Map<string, number>();
    sessions.forEach((s) => map.set(s.dateKey, (map.get(s.dateKey) ?? 0) + s.durationSec / 60));
    return Array.from({ length: 70 }).map((_, i) => {
      const dk = shiftDateKey(i - 69);
      const m = map.get(dk) ?? 0;
      const level: 0 | 1 | 2 | 3 = m === 0 ? 0 : m < 15 ? 1 : m < 30 ? 2 : 3;
      return { dateKey: dk, level };
    });
  }, [sessions]);

  const weightLinePoints = weights.slice(-6).map((w) => ({
    label: w.dateKey.slice(5),
    value: w.weightKg,
  }));

  const longestSessionMin = sessions.length
    ? Math.round(Math.max(...sessions.map((s) => s.durationSec)) / 60)
    : 0;
  const maxKcalSession = sessions.length
    ? Math.max(...sessions.map((s) => s.estimatedCalories))
    : 0;

  const handleExport = async () => {
    const csv = sessionsToCsv(sessions, weights);
    const res = await exportTextFile(`yoga-slim-report-${todayKey}.csv`, csv, 'text/csv');
    setExportMsg(res.message);
  };

  return (
    <AppScreen padBottomTab>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 28, color: theme.colors.text, letterSpacing: -0.7 }}>
            Daily Analytics
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12.5, color: theme.colors.textMuted }}>
            Estimated metrics derived from saved workout logs
          </Text>
        </View>
        <Pressable
          onPress={() => void handleExport()}
          style={[styles.exportBtn, { backgroundColor: theme.colors.primarySoft }]}
          accessibilityLabel="Export CSV progress report"
        >
          <Download size={16} color={theme.colors.primaryDark} />
        </Pressable>
      </View>

      {exportMsg ? (
        <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.primary, marginBottom: 10 }}>
          {exportMsg}
        </Text>
      ) : null}

      {hasSample ? (
        <View style={[styles.sampleBanner, { backgroundColor: theme.colors.accentAmberSoft }]}>
          <Text style={{ flex: 1, fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.text }}>
            Showing Sample Preview entries alongside your personal logs.
          </Text>
          <Pressable
            onPress={() => dispatch(clearSamplePreviewData())}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
          >
            <Trash2 size={13} color={theme.colors.danger} />
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 11.5, color: theme.colors.danger }}>Clear</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Range Segmented Control */}
      <View style={[styles.segmentWrap, { backgroundColor: theme.colors.surfaceMuted }]}>
        {(['day', 'week', 'month', 'year'] as RangeKey[]).map((rk) => (
          <Pressable
            key={rk}
            onPress={() => setRange(rk)}
            style={[
              styles.segBtn,
              range === rk && { backgroundColor: theme.colors.surface, ...Shadows.card },
            ]}
          >
            <Text
              style={{
                fontFamily: FontFamily.bold,
                fontSize: 12.5,
                color: range === rk ? theme.colors.text : theme.colors.textMuted,
                textTransform: 'capitalize',
              }}
            >
              {rk}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Primary KPI Grid */}
      <View style={styles.kpiGrid}>
        <View style={[styles.kpiTile, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
          <Text style={[styles.tileLbl, { color: theme.colors.textMuted }]}>Active Minutes</Text>
          <Text style={[styles.tileVal, { color: theme.colors.text }]}>{formatMinutesLabel(totalMin)}</Text>
          <Text style={[styles.tileSub, { color: theme.colors.primary }]}>{rangeSessions.length} sessions</Text>
        </View>
        <View style={[styles.kpiTile, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
          <Text style={[styles.tileLbl, { color: theme.colors.textMuted }]}>Est. Calories*</Text>
          <Text style={[styles.tileVal, { color: theme.colors.text }]}>{totalKcal}</Text>
          <Text style={[styles.tileSub, { color: theme.colors.accentAmber }]}>{activeDays} active days</Text>
        </View>
        <View style={[styles.kpiTile, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
          <Text style={[styles.tileLbl, { color: theme.colors.textMuted }]}>Current Streak</Text>
          <Text style={[styles.tileVal, { color: theme.colors.text }]}>{streak.currentStreak}d</Text>
          <Text style={[styles.tileSub, { color: theme.colors.textMuted }]}>Best: {streak.longestStreak}d</Text>
        </View>
        <View style={[styles.kpiTile, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
          <Text style={[styles.tileLbl, { color: theme.colors.textMuted }]}>BMI (Est.)*</Text>
          <Text style={[styles.tileVal, { color: theme.colors.text }]}>{bmi.value}</Text>
          <Text numberOfLines={1} style={[styles.tileSub, { color: theme.colors.info }]}>
            {bmi.category}
          </Text>
        </View>
      </View>

      {/* Minutes Bar Chart */}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 16, color: theme.colors.text }}>
            Workout Minutes
          </Text>
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 11.5, color: theme.colors.primary }}>
            {range === 'week' && (last7Min > 0 || prev7Min > 0)
              ? `${weekDeltaMin >= 0 ? '+' : ''}${weekDeltaMin}m vs prev wk`
              : `${range.toUpperCase()} VIEW`}
          </Text>
        </View>
        <AnimatedBarChart data={barData} unit="m" />
      </View>

      {/* Completion Rate + XP Level Rings */}
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
        <View style={[styles.ringCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
          <ProgressRing
            progress={completionRate / 100}
            size={84}
            strokeWidth={8}
            label={`${completionRate}%`}
          />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.text, marginTop: 10 }}>
            Completion Rate
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>
            Poses finished
          </Text>
        </View>
        <View style={[styles.ringCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
          <ProgressRing
            progress={xpInfo.progress}
            size={84}
            strokeWidth={8}
            color={theme.colors.gold}
            label={`Lv ${xpInfo.level}`}
          />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.text, marginTop: 10 }}>
            {xpInfo.title}
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>
            {totalXp} total XP
          </Text>
        </View>
      </View>

      {/* Activity Heatmap */}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 16, color: theme.colors.text, marginBottom: 14 }}>
          10-Week Activity Heatmap
        </Text>
        <ActivityHeatmap cells={heatmapCells} />
      </View>

      {/* Weight Progress + Log Weight */}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 16, color: theme.colors.text }}>
          Weight Progress
        </Text>
        <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted, marginBottom: 12 }}>
          Current: {latestWeight} kg · Target: {user.targetWeightKg} kg
        </Text>
        {weightLinePoints.length > 0 ? (
          <AnimatedLineChart points={weightLinePoints} unit="kg" />
        ) : (
          <Text style={{ fontFamily: FontFamily.regular, fontSize: 13, color: theme.colors.textMuted, marginBottom: 10 }}>
            Log your first weight entry below to visualize trends over time.
          </Text>
        )}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <TextInput
            value={newWeight}
            onChangeText={setNewWeight}
            keyboardType="decimal-pad"
            placeholder="Log kg (e.g. 61.5)"
            placeholderTextColor={theme.colors.textMuted}
            style={[
              styles.weightInput,
              {
                backgroundColor: theme.colors.surfaceMuted,
                color: theme.colors.text,
              },
            ]}
          />
          <PillButton
            label="Log"
            size="md"
            variant="forest"
            leftIcon={<Plus size={15} color="#FFFFFF" />}
            onPress={() => {
              const val = Number(newWeight);
              if (val >= 30 && val <= 250) {
                dispatch(addWeightEntry({ weightKg: val }));
                setNewWeight('');
              }
            }}
          />
        </View>
      </View>

      {/* Personal Records */}
      <View style={[styles.card, { backgroundColor: theme.colors.surfaceLime }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Trophy size={18} color={theme.colors.textOnLime} />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 15.5, color: theme.colors.textOnLime }}>
            Personal Records
          </Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 20, color: theme.colors.textOnLime }}>
              {longestSessionMin}m
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textOnLime, opacity: 0.78 }}>
              Longest flow
            </Text>
          </View>
          <View>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 20, color: theme.colors.textOnLime }}>
              {maxKcalSession}
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textOnLime, opacity: 0.78 }}>
              Peak est. kcal
            </Text>
          </View>
          <View>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 20, color: theme.colors.textOnLime }}>
              {streak.longestStreak}d
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textOnLime, opacity: 0.78 }}>
              Best streak
            </Text>
          </View>
        </View>
      </View>

      {/* Wellness Shortcut */}
      <Pressable
        onPress={() => router.push('/wellness')}
        style={[styles.wellnessRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}
      >
        <HeartPulse size={20} color={theme.colors.accentAmber} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 14.5, color: theme.colors.text }}>
            Water, Sleep, Mood & Breathing
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted }}>
            Open full daily wellness journal & Health sync
          </Text>
        </View>
      </Pressable>

      {/* Recent Workout History */}
      <SectionTitle title="Workout History" />
      {sessions.length === 0 ? (
        <EmptyState
          icon={<Activity size={24} color={theme.colors.primaryDark} />}
          title="No completed sessions yet"
          description="Finish any guided workout to track real analytics, or preview sample charts."
          actionLabel="Load Sample Preview"
          onAction={() => dispatch(loadSamplePreviewData())}
        />
      ) : (
        sessions.slice(0, 12).map((s) => (
          <View
            key={s.id}
            style={[styles.historyRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          >
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text numberOfLines={1} style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>
                  {s.title}
                </Text>
                {s.isSampleData ? (
                  <Text style={{ fontFamily: FontFamily.bold, fontSize: 9, color: theme.colors.accentAmber }}>SAMPLE</Text>
                ) : null}
              </View>
              <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted, marginTop: 2 }}>
                {s.dateKey} · {Math.round(s.durationSec / 60)}m · {s.completedPoses}/{s.totalPoses} poses
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                <Flame size={13} color={theme.colors.accentAmber} />
                <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.text }}>
                  {s.estimatedCalories}
                </Text>
              </View>
              <Text style={{ fontFamily: FontFamily.medium, fontSize: 10.5, color: theme.colors.primary }}>
                +{s.xpEarned} XP
              </Text>
            </View>
          </View>
        ))
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 12 },
  exportBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  sampleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.md,
    marginBottom: 12,
  },
  segmentWrap: {
    flexDirection: 'row',
    borderRadius: Radius.pill,
    padding: 4,
    marginBottom: 14,
  },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: Radius.pill, alignItems: 'center' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  kpiTile: {
    width: '48.4%',
    borderRadius: Radius.xl,
    padding: 14,
    borderWidth: 1,
  },
  tileLbl: { fontFamily: FontFamily.semiBold, fontSize: 11.5 },
  tileVal: { fontFamily: FontFamily.extraBold, fontSize: 24, marginTop: 4, fontVariant: ['tabular-nums'] },
  tileSub: { fontFamily: FontFamily.semiBold, fontSize: 11.5, marginTop: 2 },
  card: {
    borderRadius: Radius.xl,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  ringCard: {
    flex: 1,
    borderRadius: Radius.xl,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  weightInput: {
    flex: 1,
    height: 46,
    borderRadius: Radius.pill,
    paddingHorizontal: 16,
    fontFamily: FontFamily.medium,
    fontSize: 14,
  },
  wellnessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: Radius.xl,
    borderWidth: 1,
    marginBottom: 20,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: 8,
  },
});
