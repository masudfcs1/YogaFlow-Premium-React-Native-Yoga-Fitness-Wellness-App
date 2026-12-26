import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Award, Flame, Trophy } from 'lucide-react-native';
import { ProgressRing } from '@/components/charts/Charts';
import { AppHeader, AppScreen, MetricBadge, SafeAvatar, SectionTitle } from '@/components/common/CommonUI';
import { BADGES_CATALOG, LEADERBOARD_SAMPLE } from '@/features/challenges/data/catalog';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { toggleJoinChallenge } from '@/store/slices/socialSlice';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { calculateStreak, calculateXpLevel, getTodayKey } from '@/utils/fitness';
import { formatCompactNumber } from '@/utils/format';

export default function ChallengesScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.app.user);
  const sessions = useAppSelector((s) => s.fitness.sessions);
  const wellnessLogs = useAppSelector((s) => s.fitness.wellnessLogs);
  const hasShared = useAppSelector((s) => s.app.hasCompletedFirstShare);
  const challenges = useAppSelector((s) => s.social.challenges);

  const streak = calculateStreak(sessions);
  const totalXp = sessions.reduce((s, r) => s + r.xpEarned, 0);
  const totalMin = Math.round(sessions.reduce((s, r) => s + r.durationSec, 0) / 60);
  const totalKcal = sessions.reduce((s, r) => s + r.estimatedCalories, 0);
  const xpInfo = calculateXpLevel(totalXp);
  const waterGoalHit = (wellnessLogs[getTodayKey()]?.waterMl ?? 0) >= user.dailyWaterGoalMl;

  const isBadgeUnlocked = (cat: string, threshold: number) => {
    if (cat === 'sessions') return sessions.length >= threshold;
    if (cat === 'streak') return streak.longestStreak >= threshold;
    if (cat === 'minutes') return totalMin >= threshold;
    if (cat === 'wellness') return waterGoalHit;
    if (cat === 'social') return hasShared;
    return false;
  };

  const progressForChallenge = (unit: string, target: number) => {
    const val =
      unit === 'sessions'
        ? sessions.length
        : unit === 'minutes'
          ? totalMin
          : unit === 'calories'
            ? totalKcal
            : unit === 'streak_days'
              ? streak.currentStreak
              : waterGoalHit
                ? 1
                : 0;
    return { val, ratio: Math.min(1, val / Math.max(1, target)) };
  };

  const leaderboard = [
    ...LEADERBOARD_SAMPLE,
    {
      id: 'me',
      name: `${user.name} (You)`,
      initials: user.avatarInitials,
      bg: user.avatarColor,
      xp: totalXp,
      streak: streak.currentStreak,
      isSample: false,
    },
  ].sort((a, b) => b.xp - a.xp);

  return (
    <AppScreen>
      <AppHeader title="Challenges & Rewards" />

      {/* XP & Level Card */}
      <View style={[styles.heroCard, { backgroundColor: theme.colors.surfaceForest }]}>
        <ProgressRing
          progress={xpInfo.progress}
          size={82}
          strokeWidth={8}
          color="#D4E3C2"
          trackColor="rgba(255,255,255,0.18)"
          label={`Lv ${xpInfo.level}`}
          labelColor="#FFFFFF"
        />
        <View style={{ flex: 1, marginLeft: 16 }}>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 11, color: '#D4E3C2', letterSpacing: 0.6 }}>
            {xpInfo.title.toUpperCase()}
          </Text>
          <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 22, color: '#FFFFFF', marginTop: 2 }}>
            {totalXp} XP
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>
            {xpInfo.nextLevelXp - xpInfo.currentLevelXp} XP to Level {xpInfo.level + 1} · {streak.currentStreak}d streak
          </Text>
        </View>
      </View>

      {/* Active & Available Challenges */}
      <SectionTitle title="Challenges" />
      {challenges.map((ch) => {
        const prog = progressForChallenge(ch.unit, ch.targetValue);
        return (
          <View
            key={ch.id}
            style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <MetricBadge label={ch.period.toUpperCase()} tone={ch.joined ? 'sage' : 'muted'} />
                <Text style={{ fontFamily: FontFamily.bold, fontSize: 15.5, color: theme.colors.text, marginTop: 6 }}>
                  {ch.title}
                </Text>
                <Text style={{ fontFamily: FontFamily.regular, fontSize: 12.5, color: theme.colors.textMuted, marginTop: 2 }}>
                  {ch.description}
                </Text>
              </View>
              <Pressable
                onPress={() => dispatch(toggleJoinChallenge(ch.id))}
                style={[
                  styles.joinBtn,
                  { backgroundColor: ch.joined ? theme.colors.primarySoft : theme.colors.surfaceForest },
                ]}
              >
                <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: ch.joined ? theme.colors.primaryDark : '#FFFFFF' }}>
                  {ch.joined ? 'Joined' : 'Join'}
                </Text>
              </Pressable>
            </View>
            <View style={[styles.track, { backgroundColor: theme.colors.surfaceMuted }]}>
              <View style={[styles.fill, { width: `${Math.round(prog.ratio * 100)}%`, backgroundColor: theme.colors.primary }]} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 11.5, color: theme.colors.textSecondary }}>
                {prog.val}/{ch.targetValue} · +{ch.xpReward} XP
              </Text>
              <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>
                {formatCompactNumber(ch.participantsCount)} members
              </Text>
            </View>
          </View>
        );
      })}

      {/* Badges */}
      <SectionTitle title="Achievement Badges" style={{ marginTop: 8 }} />
      <View style={styles.badgeGrid}>
        {BADGES_CATALOG.map((b) => {
          const unlocked = isBadgeUnlocked(b.category, b.threshold);
          return (
            <View
              key={b.id}
              style={[
                styles.badgeTile,
                {
                  backgroundColor: unlocked ? theme.colors.surfaceLime : theme.colors.surface,
                  borderColor: unlocked ? theme.colors.primary : theme.colors.border,
                  opacity: unlocked ? 1 : 0.65,
                },
              ]}
            >
              <Award size={22} color={unlocked ? theme.colors.surfaceForest : theme.colors.textMuted} />
              <Text
                numberOfLines={1}
                style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.text, marginTop: 6 }}
              >
                {b.title}
              </Text>
              <Text numberOfLines={2} style={{ fontFamily: FontFamily.regular, fontSize: 10, color: theme.colors.textMuted, textAlign: 'center', marginTop: 2 }}>
                {unlocked ? 'Unlocked!' : b.description}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Leaderboard */}
      <SectionTitle title="Weekly Leaderboard (Sample Peers)" style={{ marginTop: 18 }} />
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        {leaderboard.map((row, idx) => (
          <View
            key={row.id}
            style={[
              styles.lbRow,
              idx < leaderboard.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
              row.id === 'me' && { backgroundColor: theme.colors.primarySoft, marginHorizontal: -16, paddingHorizontal: 16 },
            ]}
          >
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 14, color: idx < 3 ? theme.colors.gold : theme.colors.textMuted, width: 22 }}>
              {idx + 1}
            </Text>
            <SafeAvatar initials={row.initials} size={34} backgroundColor={row.bg} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 13.5, color: theme.colors.text }}>{row.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Flame size={11} color={theme.colors.accentAmber} />
                <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>
                  {row.streak}d streak {row.isSample ? '· Sample' : ''}
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Trophy size={13} color={theme.colors.primary} />
              <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 13.5, color: theme.colors.text }}>
                {row.xp}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  heroCard: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.xxl, padding: 18, marginBottom: 18 },
  card: { borderRadius: Radius.xl, padding: 16, borderWidth: 1, marginBottom: 10 },
  joinBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', marginVertical: 10 },
  fill: { height: '100%', borderRadius: 3 },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badgeTile: { width: '31.5%', borderRadius: Radius.lg, padding: 10, alignItems: 'center', borderWidth: 1 },
  lbRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
});
