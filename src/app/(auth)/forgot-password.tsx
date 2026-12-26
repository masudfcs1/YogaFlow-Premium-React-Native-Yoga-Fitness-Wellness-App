import React from 'react';
import { Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { AppHeader, AppScreen, PillButton } from '@/components/common/CommonUI';
import { FormInput } from '@/components/forms/FormControls';
import { forgotPasswordSchema, type ForgotPasswordValues } from '@/features/auth/schemas';
import { useAppTheme } from '@/hooks/useAppTheme';
import { FontFamily } from '@/theme/tokens';

export default function ForgotPasswordScreen() {
  const theme = useAppTheme();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = (values: ForgotPasswordValues) => {
    router.push({ pathname: '/(auth)/otp', params: { email: values.email, mode: 'reset' } });
  };

  return (
    <AppScreen>
      <AppHeader title="Forgot Password" />
      <View style={{ marginTop: 18 }}>
        <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 26, color: theme.colors.text, letterSpacing: -0.5 }}>
          Reset your access
        </Text>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 14, color: theme.colors.textMuted, marginTop: 8, marginBottom: 24 }}>
          Enter your email and we will send a 6-digit one-time verification code.
        </Text>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <FormInput
              label="Account email"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={value}
              onChangeText={onChange}
              error={errors.email?.message}
            />
          )}
        />

        <PillButton label="Send 6-Digit Code" variant="forest" size="lg" fullWidth onPress={handleSubmit(onSubmit)} />
      </View>
    </AppScreen>
  );
}
