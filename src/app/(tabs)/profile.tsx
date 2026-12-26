import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  Bell,
  ChevronRight,
  Crown,
  Film,
  Heart,
  HeartPulse,
  Moon,
  Settings,
  Sparkles,
  Trophy,
  Users,
  Wand2,
} from 'lucide-react-native';
import { BrandLogo } from '@/components/common/BrandLogo';
import { AppScreen, MetricBadge, SafeAvatar } from '@/components/common/CommonUI';
import { useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { getActiveStorageEngine } from '@/services/storage/localStorage';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { calculateStreak, calculateXpLevel } from '@/utils/fitness';
import { GOAL_LABELS } from '@/utils/format';

export default function ProfileScreen() {
  const theme = useAppTheme();
  const user = useAppSelector((s) => s.app.user);
  const favorites = useAppSelector((s) => s.app.favoriteWorkoutIds);
  const followed = useAppSelector((s) => s.app.followedInstructorIds);
  const sessions = useAppSelector((s) => s.fitness.sessions);
  const customRoutines = useAppSelector((s) => s.planner.customRoutines);
  const subscription = useAppSelector((s) => s.social.subscription);
  const lastPersisted = useAppSelector((s) => s.app.lastPersistedAt);

  const streak = calculateStreak(sessions);
  const totalXp = sessions.reduce((s, r) => s + r.xpEarned, 0);
  const xpInfo = calculateXpLevel(totalXp);

  const rows = [
    { icon: Film, label: 'Pro Video Studio', sub: 'Timeline, LUTs, overlays & export', route: '/video-studio' },
    { icon: Wand2, label: 'Custom Routines', sub: `${customRoutines.length} saved routines`, route: '/routine-builder' },
    { icon: Sparkles, label: 'AI Yoga Coach', sub: 'Personalized chat & flow builder', route: '/ai-coach' },
    { icon: HeartPulse, label: 'Wellness Journal', sub: 'Water, sleep, mood & breathing', route: '/wellness' },
    { icon: Trophy, label: 'Challenges & Badges', sub: `Level ${xpInfo.level} · ${xpInfo.title}`, route: '/challenges' },
    { icon: Users, label: 'Community Feed', sub: `Following ${followed.length} instructors`, route: '/community' },
    { icon: Bell, label: 'Notifications', sub: 'Daily & streak reminders', route: '/notifications' },
    { icon: Settings, label: 'Settings & Data', sub: 'Theme, language, export, delete', route: '/settings' },
  ];

  return (
    <AppScreen padBottomTab>
      <View style={styles.header}>
        <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 28, color: theme.colors.text, letterSpacing: -0.7 }}>
          Profile
        </Text>
        <Pressable
          onPress={() => router.push('/settings')}
          style={[styles.settingsBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
        >
          <Settings size={18} color={theme.colors.text} />
        </Pressable>
      </View>

      {/* Profile Hero Card */}
      <View
        style={[
          styles.heroCard,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          Shadows.soft,
        ]}
      >
        <SafeAvatar initials={user.avatarInitials} size={64} backgroundColor={user.avatarColor} />
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 20, color: theme.colors.text }}>
            {user.name}
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12.5, color: theme.colors.textMuted }}>
            {user.email}
          </Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
            <MetricBadge label={user.fitnessLevel.toUpperCase()} tone="sage" />
            <MetricBadge
              label={subscription.tier === 'free' ? 'FREE PLAN' : subscription.tier.replace('_', ' ').toUpperCase()}
              tone={subscription.tier === 'free' ? 'muted' : 'forest'}
            />
          </View>
        </View>
      </View>

      {/* Mini Stats Row */}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
        <Pressable
          onPress={() => router.push('/(tabs)/progress')}
          style={[styles.statBox, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
        >
          <Text style={[styles.statVal, { color: theme.colors.text }]}>{sessions.length}</Text>
          <Text style={[styles.statLbl, { color: theme.colors.textMuted }]}>Sessions</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/challenges')}
          style={[styles.statBox, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
        >
          <Text style={[styles.statVal, { color: theme.colors.text }]}>{streak.currentStreak}d</Text>
          <Text style={[styles.statLbl, { color: theme.colors.textMuted }]}>Streak</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push({ pathname: '/(tabs)/explore', params: { filter: 'favorites' } })}
          style={[styles.statBox, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
        >
          <Text style={[styles.statVal, { color: theme.colors.text }]}>{favorites.length}</Text>
          <Text style={[styles.statLbl, { color: theme.colors.textMuted }]}>Saved</Text>
        </Pressable>
      </View>

      {/* Subscription Upgrade Card */}
      <Pressable
        onPress={() => router.push('/subscriptions')}
        style={[styles.subCard, { backgroundColor: theme.colors.surfaceForest }]}
      >
        <View style={[styles.crownWrap, { backgroundColor: 'rgba(255,255,255,0.14)' }]}>
          <Crown size={20} color="#E6CF8B" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF' }}>
            {subscription.tier === 'free' ? 'Upgrade to Yoga Slim Pro' : 'Manage Your Subscription'}
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>
            {subscription.tier === 'free'
              ? 'Unlock 18 categories, 3D views & unlimited AI Coach'
              : `Status: ${subscription.status} (${subscription.billingCycle})`}
          </Text>
        </View>
        <ChevronRight size={18} color="#FFFFFF" />
      </Pressable>

      {/* Fitness Goals Summary */}
      <View
        style={[
          styles.goalsCard,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
        ]}
      >
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 13.5, color: theme.colors.text, marginBottom: 8 }}>
          Active Goals & Body Specs
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {user.goals.map((g) => (
            <MetricBadge key={g} label={GOAL_LABELS[g] ?? g} tone="sage" />
          ))}
        </View>
        <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted }}>
          Age {user.age} · {user.heightCm} cm · {user.weightKg} kg (Goal {user.targetWeightKg} kg)
        </Text>
      </View>

      {/* Menu List */}
      <View
        style={[
          styles.menuCard,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          Shadows.card,
        ]}
      >
        {rows.map((r, i) => {
          const IconComp = r.icon;
          return (
            <Pressable
              key={r.label}
              onPress={() => router.push(r.route as never)}
              style={[
                styles.menuRow,
                i < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
              ]}
            >
              <View style={[styles.menuIcon, { backgroundColor: theme.colors.primarySoft }]}>
                <IconComp size={17} color={theme.colors.primaryDark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 14.5, color: theme.colors.text }}>
                  {r.label}
                </Text>
                <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>
                  {r.sub}
                </Text>
              </View>
              <ChevronRight size={17} color={theme.colors.textMuted} />
            </Pressable>
          );
        })}
      </View>

      {/* Quick Theme & Brand Footer */}
      <View style={{ alignItems: 'center', marginTop: 18, gap: 6 }}>
        <BrandLogo size="sm" showTagline />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Heart size={11} color={theme.colors.primary} />
          <Moon size={11} color={theme.colors.textMuted} />
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>
            v1.0.0 · {getActiveStorageEngine()} {lastPersisted ? '· Auto-saved' : ''}
          </Text>
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, marginBottom: 14 },
  settingsBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.xl,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
    borderRadius: Radius.lg,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  statVal: { fontFamily: FontFamily.extraBold, fontSize: 20, fontVariant: ['tabular-nums'] },
  statLbl: { fontFamily: FontFamily.medium, fontSize: 11, marginTop: 2 },
  subCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: Radius.xl,
    marginBottom: 12,
  },
  crownWrap: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  goalsCard: {
    borderRadius: Radius.xl,
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  menuCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  menuIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
