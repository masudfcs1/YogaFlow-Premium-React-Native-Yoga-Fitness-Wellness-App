import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { BrandLogo } from '@/components/common/BrandLogo';
import { AppHeader, AppScreen, PillButton } from '@/components/common/CommonUI';
import { FormInput } from '@/components/forms/FormControls';
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas';
import { useAppDispatch } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { secureStorage } from '@/services/storage/secureStorage';
import { updateUserProfile } from '@/store/slices/appSlice';
import { FontFamily, Radius } from '@/theme/tokens';

export default function LoginScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const [submitting, setSubmitting] = React.useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      const localToken = `local_session_${Date.now()}`;
      await secureStorage.saveTokens(localToken);
      dispatch(
        updateUserProfile({
          email: values.email,
          isAuthenticated: true,
          isOnboarded: true,
          authProvider: 'email',
        })
      );
      router.replace('/(tabs)');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocial = async (provider: 'google' | 'apple') => {
    await secureStorage.saveTokens(`local_${provider}_${Date.now()}`);
    dispatch(
      updateUserProfile({
        isAuthenticated: true,
        isOnboarded: true,
        authProvider: provider,
      })
    );
    router.replace('/(tabs)');
  };

  return (
    <AppScreen>
      <AppHeader title="Welcome Back" />
      <View style={{ marginTop: 12 }}>
        <BrandLogo size="lg" showTagline style={{ marginBottom: 18 }} />
        <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 28, color: theme.colors.text, letterSpacing: -0.6 }}>
          Sign in to Yoga Slim
        </Text>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 14, color: theme.colors.textMuted, marginTop: 6, marginBottom: 24 }}>
          Your saved routines, progress, and preferences sync locally and are ready for NestJS auth.
        </Text>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <FormInput
              label="Email address"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={value}
              onChangeText={onChange}
              error={errors.email?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value } }) => (
            <FormInput
              label="Password"
              placeholder="Minimum 6 characters"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              error={errors.password?.message}
            />
          )}
        />

        <Pressable
          onPress={() => router.push('/(auth)/forgot-password')}
          style={{ alignSelf: 'flex-end', marginBottom: 20 }}
        >
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 13, color: theme.colors.primary }}>
            Forgot password?
          </Text>
        </Pressable>

        <PillButton
          label="Sign In"
          variant="forest"
          size="lg"
          fullWidth
          loading={submitting}
          onPress={handleSubmit(onSubmit)}
        />

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 22 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: theme.colors.border }} />
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.textMuted }}>OR</Text>
          <View style={{ flex: 1, height: 1, backgroundColor: theme.colors.border }} />
        </View>

        <View style={{ gap: 10 }}>
          <PillButton
            label="Continue with Apple"
            variant="secondary"
            size="md"
            fullWidth
            onPress={() => void handleSocial('apple')}
          />
          <PillButton
            label="Continue with Google"
            variant="outline"
            size="md"
            fullWidth
            onPress={() => void handleSocial('google')}
          />
        </View>

        <View
          style={{
            marginTop: 18,
            padding: 12,
            borderRadius: Radius.md,
            backgroundColor: theme.colors.primarySoft,
          }}
        >
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textSecondary }}>
            Local dev auth mode active. Connect EXPO_PUBLIC_API_BASE_URL to enable live NestJS JWT & OAuth tokens stored via SecureStore.
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/(auth)/register')}
          style={{ marginTop: 22, alignItems: 'center' }}
        >
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 14, color: theme.colors.textSecondary }}>
            New to Yoga Slim?{' '}
            <Text style={{ fontFamily: FontFamily.bold, color: theme.colors.primary }}>Create account</Text>
          </Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}
