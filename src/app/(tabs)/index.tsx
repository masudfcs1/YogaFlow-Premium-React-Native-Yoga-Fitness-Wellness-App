import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  Bell,
  Box,
  Droplets,
  Film,
  Flame,
  HeartPulse,
  Play,
  Plus,
  Sparkles,
  Trophy,
  Users,
  Wand2,
} from 'lucide-react-native';
import { BrandLogo } from '@/components/common/BrandLogo';
import {
  AppScreen,
  IconCircleButton,
  OfflineBanner,
  PillButton,
  SafeAvatar,
  SectionTitle,
} from '@/components/common/CommonUI';
import {
  ActivityCard,
  CoachTipCard,
  InstructorCard,
  SummaryKpiCard,
} from '@/components/cards/WellnessCards';
import { COACH_TIPS, WORKOUT_PROGRAMS } from '@/features/explore/data/workouts';
import { INSTRUCTORS } from '@/features/instructors/data/instructors';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { addWaterMl, loadSamplePreviewData } from '@/store/slices/fitnessSlice';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { calculateStreak, getTodayKey, shiftDateKey } from '@/utils/fitness';
import { t } from '@/constants/i18n';
import { DAY_NAMES, formatGreeting, formatHeaderDate } from '@/utils/format';

export default function HomeScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.app.user);
  const lang = useAppSelector((s) => s.app.language);
  const offline = useAppSelector((s) => s.app.offlineSimulated);
  const followedIds = useAppSelector((s) => s.app.followedInstructorIds);
  const sessions = useAppSelector((s) => s.fitness.sessions);
  const wellnessLogs = useAppSelector((s) => s.fitness.wellnessLogs);
  const activeResume = useAppSelector((s) => s.fitness.activeResume);
  const notifications = useAppSelector((s) => s.social.notifications);
  const subscription = useAppSelector((s) => s.social.subscription);

  const todayKey = getTodayKey();
  const todaySessions = React.useMemo(
    () => sessions.filter((s) => s.dateKey === todayKey),
    [sessions, todayKey]
  );
  const burnedToday = todaySessions.reduce((acc, s) => acc + s.estimatedCalories, 0);
  const minutesToday = Math.round(todaySessions.reduce((acc, s) => acc + s.durationSec, 0) / 60);
  const setsCompleted = todaySessions.reduce((acc, s) => acc + s.setsCompleted, 0);
  const hasSampleToday = todaySessions.some((s) => s.isSampleData);
  const streak = React.useMemo(() => calculateStreak(sessions), [sessions]);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const waterMl = wellnessLogs[todayKey]?.waterMl ?? 0;

  // Last 7 days completion dots
  const weekDays = React.useMemo(() => {
    const set = new Set(sessions.map((s) => s.dateKey));
    return Array.from({ length: 7 }).map((_, i) => {
      const dk = shiftDateKey(i - 6);
      const dateObj = new Date(`${dk}T12:00:00`);
      return {
        dk,
        label: DAY_NAMES[(dateObj.getDay() + 6) % 7].slice(0, 1),
        active: set.has(dk),
        isToday: dk === todayKey,
      };
    });
  }, [sessions, todayKey]);

  const tipIndex = new Date().getDate() % COACH_TIPS.length;
  const activeTip = COACH_TIPS[tipIndex];
  const beginnerWk = WORKOUT_PROGRAMS.find((w) => w.id === 'wk_beginners') ?? WORKOUT_PROGRAMS[0];
  const funEasyWk = WORKOUT_PROGRAMS.find((w) => w.id === 'wk_50_fun_easy') ?? WORKOUT_PROGRAMS[1];
  const refreshWk = WORKOUT_PROGRAMS.find((w) => w.id === 'wk_refresh_flow') ?? WORKOUT_PROGRAMS[2];
  const isPaid = subscription.tier !== 'free';

  return (
    <AppScreen padBottomTab>
      {/* Top Header matching Yoga Slim screenshot */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, marginBottom: 2 }}>
        <BrandLogo size="sm" />
        <Text
          style={{
            fontFamily: FontFamily.semiBold,
            fontSize: 11,
            letterSpacing: 0.7,
            color: theme.colors.textMuted,
          }}
        >
          {formatHeaderDate()}
        </Text>
      </View>

      <View style={styles.topHeader}>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: FontFamily.extraBold,
              fontSize: 28,
              color: theme.colors.text,
              letterSpacing: -0.7,
            }}
          >
            {t(lang, 'summaryTitle')}
          </Text>
        </View>

        <View style={styles.topActions}>
          <IconCircleButton
            accessibilityLabel="Open notifications"
            onPress={() => router.push('/notifications')}
          >
            <Bell size={19} color={theme.colors.text} strokeWidth={2} />
            {unreadCount > 0 ? (
              <View style={[styles.unreadDot, { backgroundColor: theme.colors.danger }]} />
            ) : null}
          </IconCircleButton>
          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            accessibilityLabel="Open profile"
          >
            <SafeAvatar
              initials={user.avatarInitials}
              size={44}
              backgroundColor={user.avatarColor}
              borderColor={theme.colors.surface}
            />
          </Pressable>
        </View>
      </View>

      <Text
        style={{
          fontFamily: FontFamily.medium,
          fontSize: 13,
          color: theme.colors.textSecondary,
          marginBottom: 14,
        }}
      >
        {formatGreeting(user.name)} · {streak.currentStreak > 0 ? `${streak.currentStreak}-day streak` : 'Let’s start your streak today'}
      </Text>

      <OfflineBanner visible={offline} />

      {/* Main KPI Summary Card */}
      <SummaryKpiCard
        burnedKcal={burnedToday}
        goalKcal={user.dailyCalorieGoal}
        minutes={minutesToday}
        setsCompleted={setsCompleted}
        setsGoal={5}
        isSample={hasSampleToday}
        onPress={() => router.push('/(tabs)/progress')}
      />

      {/* First-time honest zero-state helper banner */}
      {sessions.length === 0 ? (
        <View
          style={[
            styles.emptyHelper,
            { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.border },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.primaryDark }}>
              Fresh account — real tracking active
            </Text>
            <Text style={{ fontFamily: FontFamily.regular, fontSize: 11.5, color: theme.colors.textSecondary, marginTop: 2 }}>
              Start a flow to record live stats, or load clearly badged sample data to preview charts.
            </Text>
          </View>
          <PillButton
            label="Preview"
            size="sm"
            variant="forest"
            onPress={() => dispatch(loadSamplePreviewData())}
          />
        </View>
      ) : null}

      {/* Soft Lime-Sage Highlight Quote / AI Tip Card */}
      <CoachTipCard
        quote={activeTip.quote}
        author={activeTip.author}
        role={activeTip.role}
        onPress={() => router.push(`/workout/${activeTip.workoutId}`)}
      />

      {/* Continue Workout Banner (live snapshot) */}
      {activeResume ? (
        <Pressable
          onPress={() => router.push(`/player/${activeResume.workoutId}`)}
          style={[
            styles.resumeCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.primary },
            Shadows.card,
          ]}
        >
          <View style={[styles.resumeBadge, { backgroundColor: theme.colors.primarySoft }]}>
            <Play size={16} color={theme.colors.primaryDark} fill={theme.colors.primaryDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 11, color: theme.colors.primary, letterSpacing: 0.5 }}>
              CONTINUE WORKOUT
            </Text>
            <Text numberOfLines={1} style={{ fontFamily: FontFamily.bold, fontSize: 14.5, color: theme.colors.text }}>
              {activeResume.title}
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>
              Pose {activeResume.stepIndex + 1} · ~{activeResume.burnedKcal} kcal est.
            </Text>
          </View>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.primary }}>Resume</Text>
        </Pressable>
      ) : null}

      {/* My activities matching screenshot */}
      <SectionTitle
        title={t(lang, 'myActivities')}
        actionLabel={t(lang, 'seeAll')}
        onAction={() => router.push('/(tabs)/explore')}
      />
      <ActivityCard
        workout={beginnerWk}
        tone="forest"
        onPress={() => router.push(`/workout/${beginnerWk.id}`)}
      />
      <ActivityCard
        workout={funEasyWk}
        tone="cream"
        locked={Boolean(funEasyWk.isPremium && !isPaid)}
        onPress={() => router.push(`/workout/${funEasyWk.id}`)}
      />

      {/* Quick Action Studio Strip */}
      <View style={styles.quickGrid}>
        <Pressable
          onPress={() => router.push('/ai-coach')}
          style={[styles.quickTile, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}
        >
          <View style={[styles.quickIcon, { backgroundColor: theme.colors.primarySoft }]}>
            <Sparkles size={18} color={theme.colors.primaryDark} />
          </View>
          <Text style={[styles.quickTitle, { color: theme.colors.text }]}>AI Coach</Text>
          <Text style={[styles.quickSub, { color: theme.colors.textMuted }]}>Custom flow</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/routine-builder')}
          style={[styles.quickTile, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}
        >
          <View style={[styles.quickIcon, { backgroundColor: theme.colors.surfaceWarm }]}>
            <Wand2 size={18} color={theme.colors.primaryDark} />
          </View>
          <Text style={[styles.quickTitle, { color: theme.colors.text }]}>Builder</Text>
          <Text style={[styles.quickSub, { color: theme.colors.textMuted }]}>Your routines</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/poses')}
          style={[styles.quickTile, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}
        >
          <View style={[styles.quickIcon, { backgroundColor: theme.colors.infoSoft }]}>
            <Box size={18} color={theme.colors.info} />
          </View>
          <Text style={[styles.quickTitle, { color: theme.colors.text }]}>3D Poses</Text>
          <Text style={[styles.quickSub, { color: theme.colors.textMuted }]}>18 asanas</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/wellness')}
          style={[styles.quickTile, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}
        >
          <View style={[styles.quickIcon, { backgroundColor: theme.colors.accentAmberSoft }]}>
            <HeartPulse size={18} color={theme.colors.accentAmber} />
          </View>
          <Text style={[styles.quickTitle, { color: theme.colors.text }]}>Wellness</Text>
          <Text style={[styles.quickSub, { color: theme.colors.textMuted }]}>Sleep & mood</Text>
        </Pressable>
      </View>

      {/* Pro Video Studio Feature Banner */}
      <Pressable
        onPress={() => router.push('/video-studio')}
        style={[
          styles.studioBanner,
          { backgroundColor: theme.colors.surfaceForestDeep },
          Shadows.soft,
        ]}
      >
        <View style={[styles.studioIcon, { backgroundColor: 'rgba(212,227,194,0.16)' }]}>
          <Film size={20} color="#D4E3C2" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 10.5, color: '#D4E3C2', letterSpacing: 0.9 }}>
            PRO VIDEO STUDIO
          </Text>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF', marginTop: 1 }}>
            Edit Yoga Reels & Flow Clips
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: 'rgba(255,255,255,0.72)', marginTop: 1 }}>
            Trim, split, LUT color grade, text cues & WebM/EDL export
          </Text>
        </View>
        <View style={{ backgroundColor: '#D4E3C2', paddingHorizontal: 13, paddingVertical: 8, borderRadius: Radius.pill }}>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: '#0F2A1E' }}>Open</Text>
        </View>
      </Pressable>

      {/* Weekly Streak & Progress Card */}
      <View
        style={[
          styles.weekCard,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          Shadows.card,
        ]}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Flame size={18} color={theme.colors.accentAmber} fill={theme.colors.accentAmber} />
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 15, color: theme.colors.text }}>
              Weekly consistency
            </Text>
          </View>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.primary }}>
            {weekDays.filter((d) => d.active).length}/7 days
          </Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {weekDays.map((d) => (
            <View key={d.dk} style={{ alignItems: 'center', gap: 6 }}>
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: d.active ? theme.colors.primary : theme.colors.surfaceMuted,
                  borderWidth: d.isToday ? 2 : 0,
                  borderColor: theme.colors.surfaceForest,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    fontFamily: FontFamily.bold,
                    fontSize: 12,
                    color: d.active ? '#FFFFFF' : theme.colors.textMuted,
                  }}
                >
                  {d.label}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Hydration quick logger */}
      <View
        style={[
          styles.waterCard,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          Shadows.card,
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <View style={[styles.miniWaterIcon, { backgroundColor: theme.colors.infoSoft }]}>
            <Droplets size={18} color={theme.colors.info} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>
              Water intake
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted }}>
              {waterMl} / {user.dailyWaterGoalMl} ml logged today
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => dispatch(addWaterMl({ amountMl: 250 }))}
          style={[styles.addWaterBtn, { backgroundColor: theme.colors.infoSoft }]}
        >
          <Plus size={14} color={theme.colors.info} />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.info }}>250ml</Text>
        </Pressable>
      </View>

      {/* Recommended Today Hero Shortcut */}
      <SectionTitle
        title="Today’s recommended flow"
        actionLabel="Start 3D"
        onAction={() => router.push(`/player/${refreshWk.id}`)}
      />
      <ActivityCard
        workout={refreshWk}
        tone="cream"
        onPress={() => router.push(`/workout/${refreshWk.id}`)}
      />

      {/* Recommended Instructors */}
      <SectionTitle
        title="Recommended instructors"
        actionLabel="3D Studio"
        onAction={() => router.push('/poses')}
        style={{ marginTop: 10 }}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }}>
        {INSTRUCTORS.map((inst) => (
          <InstructorCard
            key={inst.id}
            instructor={inst}
            following={followedIds.includes(inst.id)}
            onPress={() => router.push(`/instructors/${inst.id}`)}
          />
        ))}
      </ScrollView>

      {/* Community & Challenges Quick Row */}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
        <Pressable
          onPress={() => router.push('/challenges')}
          style={[styles.socialPill, { backgroundColor: theme.colors.surfaceWarm, borderColor: theme.colors.border }]}
        >
          <Trophy size={18} color={theme.colors.gold} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 13.5, color: theme.colors.text }}>Challenges</Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>Badges & XP</Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => router.push('/community')}
          style={[styles.socialPill, { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.border }]}
        >
          <Users size={18} color={theme.colors.primaryDark} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 13.5, color: theme.colors.text }}>Community</Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>Studio feed</Text>
          </View>
        </Pressable>
      </View>

      <Text style={{ fontFamily: FontFamily.regular, fontSize: 10.5, color: theme.colors.textMuted, textAlign: 'center', marginTop: 18 }}>
        *Calorie and BMI figures are wellness estimates calculated from MET formulas and profile inputs.
      </Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 4,
  },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  unreadDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  emptyHelper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: 14,
  },
  resumeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    marginBottom: 18,
  },
  resumeBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 8,
    marginBottom: 18,
  },
  quickTile: {
    flex: 1,
    borderRadius: Radius.lg,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
  },
  quickIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickTitle: { fontFamily: FontFamily.bold, fontSize: 12 },
  quickSub: { fontFamily: FontFamily.medium, fontSize: 10, marginTop: 1 },
  studioBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 15,
    borderRadius: Radius.xl,
    marginBottom: 14,
  },
  studioIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekCard: {
    borderRadius: Radius.xl,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  waterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.xl,
    padding: 14,
    borderWidth: 1,
    marginBottom: 20,
  },
  miniWaterIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addWaterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  socialPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: Radius.xl,
    borderWidth: 1,
  },
});
