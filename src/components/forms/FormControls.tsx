import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { useAppTheme } from '@/hooks/useAppTheme';
import { FontFamily, Radius } from '@/theme/tokens';

export const FormInput: React.FC<
  TextInputProps & { label: string; error?: string; rightElement?: React.ReactNode }
> = ({ label, error, rightElement, style, ...rest }) => {
  const theme = useAppTheme();
  return (
    <View style={{ marginBottom: 14 }}>
      <Text
        style={{
          fontFamily: FontFamily.semiBold,
          fontSize: 12,
          color: theme.colors.textSecondary,
          marginBottom: 6,
        }}
      >
        {label}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: theme.colors.surface,
          borderWidth: 1.5,
          borderColor: error ? theme.colors.danger : theme.colors.border,
          borderRadius: Radius.md,
          paddingHorizontal: 14,
          minHeight: 48,
        }}
      >
        <TextInput
          placeholderTextColor={theme.colors.textMuted}
          style={[
            {
              flex: 1,
              fontFamily: FontFamily.medium,
              fontSize: 14,
              color: theme.colors.text,
              paddingVertical: 10,
            },
            style,
          ]}
          {...rest}
        />
        {rightElement}
      </View>
      {error ? (
        <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.danger, marginTop: 4 }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
};

export const ChipSelector: React.FC<{
  options: Array<{ id: string; label: string }>;
  selected: string[];
  onToggle: (id: string) => void;
  multi?: boolean;
}> = ({ options, selected, onToggle }) => {
  const theme = useAppTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((opt) => {
        const active = selected.includes(opt.id);
        return (
          <Pressable
            key={opt.id}
            onPress={() => onToggle(opt.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: Radius.pill,
              backgroundColor: active ? theme.colors.surfaceForest : theme.colors.surface,
              borderWidth: 1,
              borderColor: active ? theme.colors.surfaceForest : theme.colors.border,
            }}
          >
            <Text
              style={{
                fontFamily: FontFamily.semiBold,
                fontSize: 13,
                color: active ? theme.colors.textOnForest : theme.colors.textSecondary,
              }}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export const StepperControl: React.FC<{
  label: string;
  value: number;
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
}> = ({ label, value, unit = '', step = 1, min = 0, max = 999, onChange }) => {
  const theme = useAppTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: theme.colors.surface,
        borderRadius: Radius.lg,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: theme.colors.border,
      }}
    >
      <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 14, color: theme.colors.text }}>
        {label}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable
          onPress={() => onChange(Math.max(min, value - step))}
          accessibilityLabel={`Decrease ${label}`}
          style={[styles.stepBtn, { backgroundColor: theme.colors.surfaceMuted }]}
        >
          <Minus size={16} color={theme.colors.text} />
        </Pressable>
        <Text
          style={{
            fontFamily: FontFamily.bold,
            fontSize: 15,
            color: theme.colors.text,
            minWidth: 56,
            textAlign: 'center',
            fontVariant: ['tabular-nums'],
          }}
        >
          {value}
          {unit}
        </Text>
        <Pressable
          onPress={() => onChange(Math.min(max, value + step))}
          accessibilityLabel={`Increase ${label}`}
          style={[styles.stepBtn, { backgroundColor: theme.colors.primarySoft }]}
        >
          <Plus size={16} color={theme.colors.primaryDark} />
        </Pressable>
      </View>
    </View>
  );
};

export const OtpInput: React.FC<{ value: string; onChange: (val: string) => void; length?: number }> = ({
  value,
  onChange,
  length = 6,
}) => {
  const theme = useAppTheme();
  return (
    <View style={{ position: 'relative', alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {Array.from({ length }).map((_, idx) => {
          const ch = value[idx] ?? '';
          const focused = idx === value.length;
          return (
            <View
              key={idx}
              style={{
                width: 44,
                height: 54,
                borderRadius: Radius.md,
                borderWidth: 1.5,
                borderColor: focused ? theme.colors.primary : theme.colors.border,
                backgroundColor: theme.colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 20, color: theme.colors.text }}>
                {ch}
              </Text>
            </View>
          );
        })}
      </View>
      <TextInput
        value={value}
        onChangeText={(txt) => onChange(txt.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        maxLength={length}
        style={[StyleSheet.absoluteFill, { opacity: 0.01 }]}
        accessibilityLabel="One-time verification code"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
