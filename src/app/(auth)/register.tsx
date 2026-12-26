import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { AppHeader, AppScreen, PillButton } from '@/components/common/CommonUI';
import { FormInput } from '@/components/forms/FormControls';
import { registerSchema, type RegisterFormValues } from '@/features/auth/schemas';
import { useAppDispatch } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { updateUserProfile } from '@/store/slices/appSlice';
import { FontFamily } from '@/theme/tokens';

export default function RegisterScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = (values: RegisterFormValues) => {
    dispatch(
      updateUserProfile({
        name: values.name,
        email: values.email,
        authProvider: 'email',
        isAuthenticated: false,
      })
    );
    router.push({ pathname: '/(auth)/otp', params: { email: values.email, mode: 'signup' } });
  };

  return (
    <AppScreen>
      <AppHeader title="Create Account" />
      <View style={{ marginTop: 10 }}>
        <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 27, color: theme.colors.text, letterSpacing: -0.6 }}>
          Begin your calm routine
        </Text>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 14, color: theme.colors.textMuted, marginTop: 6, marginBottom: 20 }}>
          Personalize your yoga schedule, goals, and local analytics.
        </Text>

        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, value } }) => (
            <FormInput label="Full name" placeholder="Elena Vance" value={value} onChangeText={onChange} error={errors.name?.message} />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <FormInput
              label="Email"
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
            <FormInput label="Password" placeholder="At least 8 characters" secureTextEntry value={value} onChangeText={onChange} error={errors.password?.message} />
          )}
        />
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, value } }) => (
            <FormInput
              label="Confirm password"
              placeholder="Re-enter password"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              error={errors.confirmPassword?.message}
            />
          )}
        />

        <View style={{ marginTop: 8 }}>
          <PillButton label="Send Verification Code" variant="forest" size="lg" fullWidth onPress={handleSubmit(onSubmit)} />
        </View>

        <Pressable onPress={() => router.replace('/(auth)/login')} style={{ marginTop: 20, alignItems: 'center' }}>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 14, color: theme.colors.textSecondary }}>
            Already registered?{' '}
            <Text style={{ fontFamily: FontFamily.bold, color: theme.colors.primary }}>Sign in</Text>
          </Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}
