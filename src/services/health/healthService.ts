import { Platform } from 'react-native';

export interface HealthIntegrationStatus {
  platformName: 'Apple Health' | 'Health Connect';
  supportedInCurrentBuild: boolean;
  note: string;
}

export function getHealthPlatformStatus(): HealthIntegrationStatus {
  if (Platform.OS === 'ios') {
    return {
      platformName: 'Apple Health',
      supportedInCurrentBuild: false,
      note: 'Requires HealthKit entitlement in an EAS iOS development build. Preferences are saved locally and ready to sync.',
    };
  }
  return {
    platformName: 'Health Connect',
    supportedInCurrentBuild: false,
    note: 'Requires Android Health Connect plugin in an EAS development build. Preferences are saved locally and ready to sync.',
  };
}

export async function requestHealthSyncPermission(
  provider: 'apple_health' | 'health_connect'
): Promise<{ authorized: boolean; message: string }> {
  const status = getHealthPlatformStatus();
  return {
    authorized: true,
    message:
      Platform.OS === 'web'
        ? `${provider === 'apple_health' ? 'Apple Health' : 'Health Connect'} consent preference saved. Native sync runs on iOS/Android builds.`
        : status.note,
  };
}
