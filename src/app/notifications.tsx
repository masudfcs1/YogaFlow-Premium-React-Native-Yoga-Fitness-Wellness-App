import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Bell, CheckCheck } from 'lucide-react-native';
import { AppHeader, AppScreen, PillButton, SectionTitle } from '@/components/common/CommonUI';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { scheduleDailyReminder } from '@/services/notifications/notificationService';
import {
  markAllNotificationsRead,
  markNotificationRead,
  updateNotificationPrefs,
} from '@/store/slices/socialSlice';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { formatRelativeTime } from '@/utils/format';

export default function NotificationsScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const prefs = useAppSelector((s) => s.social.notificationPrefs);
  const notifications = useAppSelector((s) => s.social.notifications);
  const [statusMsg, setStatusMsg] = React.useState('');

  const toggles: Array<{ key: keyof typeof prefs; label: string; sub: string }> = [
    { key: 'dailyWorkoutReminder', label: 'Daily workout reminders', sub: `Scheduled around ${prefs.dailyReminderTime}` },
    { key: 'scheduleReminders', label: 'Weekly schedule reminders', sub: 'Nudges before planned classes' },
    { key: 'streakReminders', label: 'Streak protection', sub: 'Evening reminder when streak is active' },
    { key: 'dailyMotivation', label: 'Daily motivation', sub: 'Short wellness & breathwork quotes' },
    { key: 'weeklyProgressReport', label: 'Weekly progress report', sub: 'Sunday estimated analytics digest' },
    { key: 'challengeNotifications', label: 'Challenge updates', sub: 'Milestones and badge unlocks' },
    { key: 'subscriptionReminders', label: 'Subscription reminders', sub: 'Trial & renewal alerts' },
  ];

  const handleScheduleTest = async () => {
    const res = await scheduleDailyReminder(prefs.dailyReminderTime);
    setStatusMsg(res.detail);
  };

  return (
    <AppScreen>
      <AppHeader
        title="Notifications"
        right={
          <Pressable
            onPress={() => dispatch(markAllNotificationsRead())}
            style={[styles.readBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
            accessibilityLabel="Mark all read"
          >
            <CheckCheck size={17} color={theme.colors.primaryDark} />
          </Pressable>
        }
      />

      <SectionTitle title="Recent Alerts" />
      {notifications.map((n) => (
        <Pressable
          key={n.id}
          onPress={() => {
            dispatch(markNotificationRead(n.id));
            if (n.route) router.push(n.route as never);
          }}
          style={[
            styles.notifCard,
            {
              backgroundColor: n.read ? theme.colors.surface : theme.colors.primarySoft,
              borderColor: n.read ? theme.colors.border : theme.colors.primary,
            },
          ]}
        >
          <View style={[styles.bellDot, { backgroundColor: n.read ? theme.colors.surfaceMuted : theme.colors.surfaceLime }]}>
            <Bell size={16} color={theme.colors.primaryDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 13.5, color: theme.colors.text }}>{n.title}</Text>
            <Text style={{ fontFamily: FontFamily.regular, fontSize: 12.5, color: theme.colors.textSecondary, marginTop: 2 }}>
              {n.body}
            </Text>
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 10.5, color: theme.colors.textMuted, marginTop: 4 }}>
              {formatRelativeTime(n.createdAt)}
            </Text>
          </View>
        </Pressable>
      ))}

      <SectionTitle title="Notification Preferences" style={{ marginTop: 18 }} />
      <View style={[styles.prefCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        {toggles.map((item, idx) => (
          <View
            key={item.key}
            style={[
              styles.prefRow,
              idx < toggles.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
            ]}
          >
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 14, color: theme.colors.text }}>{item.label}</Text>
              <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted }}>{item.sub}</Text>
            </View>
            <Switch
              value={Boolean(prefs[item.key])}
              onValueChange={(val) => {
                dispatch(updateNotificationPrefs({ [item.key]: val }));
              }}
              trackColor={{ false: theme.colors.borderStrong, true: theme.colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        ))}
      </View>

      <View style={{ marginTop: 14 }}>
        <PillButton label="Sync Daily Reminder Schedule" variant="forest" fullWidth onPress={() => void handleScheduleTest()} />
        {statusMsg ? (
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.primary, textAlign: 'center', marginTop: 8 }}>
            {statusMsg}
          </Text>
        ) : null}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  readBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  notifCard: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: Radius.xl, borderWidth: 1, marginBottom: 8 },
  bellDot: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  prefCard: { borderRadius: Radius.xl, borderWidth: 1, overflow: 'hidden' },
  prefRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12 },
});
