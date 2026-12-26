import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
} catch {
  // Web may ignore notification handler configuration
}

export async function requestNotificationPermission(): Promise<'granted' | 'denied' | 'web_simulated'> {
  if (Platform.OS === 'web') return 'web_simulated';
  try {
    const existing = await Notifications.getPermissionsAsync();
    if (existing.status === 'granted') return 'granted';
    const next = await Notifications.requestPermissionsAsync();
    return next.status === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

export async function scheduleDailyReminder(timeHHMM: string): Promise<{ scheduled: boolean; detail: string }> {
  const [hourStr, minStr] = timeHHMM.split(':');
  const hour = Math.min(23, Math.max(0, Number(hourStr) || 7));
  const minute = Math.min(59, Math.max(0, Number(minStr) || 30));

  if (Platform.OS === 'web') {
    return {
      scheduled: true,
      detail: `Saved locally for ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} (push activates on iOS/Android).`,
    };
  }

  try {
    const perm = await requestNotificationPermission();
    if (perm !== 'granted') {
      return { scheduled: false, detail: 'Notification permission was not granted.' };
    }
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Time for your Yoga Slim flow',
        body: 'Even 10 calm minutes keeps your streak glowing.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
    return {
      scheduled: true,
      detail: `Scheduled daily at ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}.`,
    };
  } catch {
    return { scheduled: false, detail: 'Unable to schedule native reminder on this device.' };
  }
}

export async function sendTestLocalNotification(title: string, body: string): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: null,
    });
    return true;
  } catch {
    return false;
  }
}
