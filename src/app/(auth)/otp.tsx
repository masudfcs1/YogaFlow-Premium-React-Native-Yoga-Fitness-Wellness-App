import React from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppHeader, AppScreen, PillButton } from '@/components/common/CommonUI';
import { OtpInput } from '@/components/forms/FormControls';
import { useAppDispatch } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { secureStorage } from '@/services/storage/secureStorage';
import { updateUserProfile } from '@/store/slices/appSlice';
import { FontFamily, Radius } from '@/theme/tokens';

export default function OtpScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams<{ email?: string; mode?: string }>();
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState('');

  const handleVerify = async () => {
    if (code.length !== 6) {
      setError('Enter the 6-digit verification code (any 6 digits work in local preview mode).');
      return;
    }
    setError('');
    await secureStorage.saveTokens(`verified_local_${Date.now()}`);
    dispatch(updateUserProfile({ isAuthenticated: true }));
    if (params.mode === 'signup') {
      router.replace('/(auth)/profile-setup');
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <AppScreen>
      <AppHeader title="OTP Verification" />
      <View style={{ marginTop: 22, alignItems: 'center' }}>
        <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 26, color: theme.colors.text, textAlign: 'center' }}>
          Verify your email
        </Text>
        <Text
          style={{
            fontFamily: FontFamily.regular,
            fontSize: 14,
            color: theme.colors.textMuted,
            textAlign: 'center',
            marginTop: 8,
            marginBottom: 28,
          }}
        >
          We prepared a 6-digit code for {params.email || 'your account'}.
        </Text>

        <OtpInput value={code} onChange={setCode} />

        {error ? (
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.danger, marginTop: 12, textAlign: 'center' }}>
            {error}
          </Text>
        ) : null}

        <View style={{ width: '100%', marginTop: 28 }}>
          <PillButton label="Verify & Continue" variant="forest" size="lg" fullWidth onPress={() => void handleVerify()} />
        </View>

        <View
          style={{
            marginTop: 18,
            padding: 12,
            borderRadius: Radius.md,
            backgroundColor: theme.colors.primarySoft,
            width: '100%',
          }}
        >
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textSecondary, textAlign: 'center' }}>
            Preview mode: enter any 6 digits (e.g. 123456) to verify locally.
          </Text>
        </View>
      </View>
    </AppScreen>
  );
}
