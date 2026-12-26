import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, WifiOff } from 'lucide-react-native';
import { router } from 'expo-router';
import { useAppTheme } from '@/hooks/useAppTheme';
import { FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';

export const AppScreen: React.FC<{
  children: React.ReactNode;
  scroll?: boolean;
  edges?: Array<'top' | 'bottom' | 'left' | 'right'>;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  padBottomTab?: boolean;
  backgroundColor?: string;
}> = ({
  children,
  scroll = true,
  edges = ['top'],
  style,
  contentStyle,
  padBottomTab = false,
  backgroundColor,
}) => {
  const theme = useAppTheme();
  const bg = backgroundColor ?? theme.colors.background;

  return (
    <SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: bg }, style]}>
      <View style={styles.webFrame}>
        {scroll ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              {
                paddingHorizontal: Spacing.screenH,
                paddingTop: Spacing.xs,
                paddingBottom: padBottomTab ? Spacing.tabBarClearance : Spacing.xxl,
              },
              contentStyle,
            ]}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
        )}
      </View>
    </SafeAreaView>
  );
};

export const AppHeader: React.FC<{
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  right?: React.ReactNode;
}> = ({ title, subtitle, showBack = true, onBack, right }) => {
  const theme = useAppTheme();
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {showBack ? (
          <IconCircleButton
            accessibilityLabel="Go back"
            onPress={() => (onBack ? onBack() : router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          >
            <ChevronLeft size={20} color={theme.colors.text} strokeWidth={2.2} />
          </IconCircleButton>
        ) : null}
      </View>
      <View style={styles.headerCenter}>
        <Text
          numberOfLines={1}
          style={{
            fontFamily: FontFamily.bold,
            fontSize: 17,
            color: theme.colors.text,
            letterSpacing: -0.3,
          }}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={1}
            style={{
              fontFamily: FontFamily.medium,
              fontSize: 12,
              color: theme.colors.textMuted,
              marginTop: 1,
            }}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
};

export const IconCircleButton: React.FC<{
  onPress?: () => void;
  children: React.ReactNode;
  size?: number;
  backgroundColor?: string;
  accessibilityLabel: string;
  style?: ViewStyle;
}> = ({ onPress, children, size = 42, backgroundColor, accessibilityLabel, style }) => {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: backgroundColor ?? theme.colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
        Shadows.card,
        style,
      ]}
    >
      {children}
    </Pressable>
  );
};

export const PillButton: React.FC<{
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'forest' | 'secondary' | 'outline' | 'lime' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
}) => {
  const theme = useAppTheme();
  const bg =
    variant === 'forest'
      ? theme.colors.surfaceForest
      : variant === 'secondary'
        ? theme.colors.surfaceMuted
        : variant === 'lime'
          ? theme.colors.surfaceLime
          : variant === 'danger'
            ? theme.colors.dangerSoft
            : variant === 'outline'
              ? 'transparent'
              : theme.colors.primary;
  const fg =
    variant === 'forest'
      ? theme.colors.textOnForest
      : variant === 'lime'
        ? theme.colors.textOnLime
        : variant === 'secondary' || variant === 'outline'
          ? theme.colors.text
          : variant === 'danger'
            ? theme.colors.danger
            : '#FFFFFF';
  const height = size === 'sm' ? 36 : size === 'lg' ? 54 : 46;
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 16 : 14;
  const padH = size === 'sm' ? 14 : size === 'lg' ? 24 : 18;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        {
          height,
          paddingHorizontal: padH,
          borderRadius: Radius.pill,
          backgroundColor: bg,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderColor: variant === 'outline' ? theme.colors.borderStrong : 'transparent',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          width: fullWidth ? '100%' : undefined,
          opacity: disabled ? 0.5 : pressed ? 0.88 : 1,
          transform: [{ scale: pressed && !disabled ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={fg} />
      ) : (
        <>
          {leftIcon}
          <Text style={{ fontFamily: FontFamily.semiBold, fontSize, color: fg }}>{label}</Text>
          {rightIcon}
        </>
      )}
    </Pressable>
  );
};

export const SectionTitle: React.FC<{
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}> = ({ title, actionLabel, onAction, style }) => {
  const theme = useAppTheme();
  return (
    <View style={[styles.sectionRow, style]}>
      <Text
        style={{
          fontFamily: FontFamily.bold,
          fontSize: 18,
          color: theme.colors.text,
          letterSpacing: -0.3,
        }}
      >
        {title}
      </Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text
            style={{
              fontFamily: FontFamily.semiBold,
              fontSize: 13,
              color: theme.colors.primary,
            }}
          >
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
};

export const MetricBadge: React.FC<{
  label: string;
  tone?: 'sage' | 'amber' | 'forest' | 'muted' | 'danger';
}> = ({ label, tone = 'sage' }) => {
  const theme = useAppTheme();
  const bg =
    tone === 'amber'
      ? theme.colors.accentAmberSoft
      : tone === 'forest'
        ? theme.colors.surfaceForest
        : tone === 'muted'
          ? theme.colors.surfaceMuted
          : tone === 'danger'
            ? theme.colors.dangerSoft
            : theme.colors.primarySoft;
  const fg =
    tone === 'amber'
      ? theme.colors.accentAmber
      : tone === 'forest'
        ? theme.colors.textOnForest
        : tone === 'muted'
          ? theme.colors.textSecondary
          : tone === 'danger'
            ? theme.colors.danger
            : theme.colors.primaryDark;
  return (
    <View
      style={{
        backgroundColor: bg,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: Radius.pill,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 11, color: fg }}>{label}</Text>
    </View>
  );
};

export const SafeAvatar: React.FC<{
  initials: string;
  backgroundColor?: string;
  size?: number;
  textColor?: string;
  borderColor?: string;
}> = ({ initials, backgroundColor, size = 40, textColor, borderColor }) => {
  const theme = useAppTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: backgroundColor ?? theme.colors.surfaceLime,
        borderWidth: borderColor ? 2 : 1,
        borderColor: borderColor ?? theme.colors.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          fontFamily: FontFamily.bold,
          fontSize: Math.max(11, Math.round(size * 0.34)),
          color: textColor ?? theme.colors.textOnLime,
        }}
      >
        {initials.slice(0, 2).toUpperCase()}
      </Text>
    </View>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, description, actionLabel, onAction }) => {
  const theme = useAppTheme();
  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: Radius.xl,
        padding: Spacing.xl,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.border,
      }}
    >
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: theme.colors.primarySoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: Spacing.sm,
        }}
      >
        {icon}
      </View>
      <Text
        style={{
          fontFamily: FontFamily.bold,
          fontSize: 16,
          color: theme.colors.text,
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontFamily: FontFamily.regular,
          fontSize: 13,
          lineHeight: 19,
          color: theme.colors.textMuted,
          textAlign: 'center',
          marginTop: 6,
          maxWidth: 280,
        }}
      >
        {description}
      </Text>
      {actionLabel && onAction ? (
        <View style={{ marginTop: Spacing.md }}>
          <PillButton label={actionLabel} onPress={onAction} size="sm" variant="forest" />
        </View>
      ) : null}
    </View>
  );
};

export const SkeletonCard: React.FC<{ height?: number }> = ({ height = 88 }) => {
  const theme = useAppTheme();
  return (
    <View
      style={{
        height,
        borderRadius: Radius.xl,
        backgroundColor: theme.colors.skeleton,
        marginBottom: Spacing.sm,
        opacity: 0.72,
      }}
    />
  );
};

export const OfflineBanner: React.FC<{ visible: boolean; message?: string }> = ({
  visible,
  message = 'Offline mode — saved workouts & local data are available.',
}) => {
  const theme = useAppTheme();
  if (!visible) return null;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: theme.colors.accentAmberSoft,
        borderRadius: Radius.md,
        paddingHorizontal: 12,
        paddingVertical: 9,
        marginBottom: Spacing.sm,
      }}
    >
      <WifiOff size={15} color={theme.colors.accentAmber} />
      <Text
        style={{
          flex: 1,
          fontFamily: FontFamily.medium,
          fontSize: 12,
          color: theme.colors.text,
        }}
      >
        {message}
      </Text>
    </View>
  );
};

interface ErrorBoundaryState {
  hasError: boolean;
  errorMsg: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMsg: error?.message ?? 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.errorWrap}>
          <Text style={styles.errorTitle}>Something paused unexpectedly</Text>
          <Text style={styles.errorDesc}>{this.state.errorMsg}</Text>
          <Pressable
            onPress={() => this.setState({ hasError: false, errorMsg: '' })}
            style={styles.errorBtn}
          >
            <Text style={styles.errorBtnText}>Try again</Text>
          </Pressable>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  webFrame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 480 : undefined,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screenH,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.sm,
    minHeight: 54,
  },
  headerLeft: { width: 46, alignItems: 'flex-start' },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerRight: { minWidth: 46, alignItems: 'flex-end' },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  errorWrap: {
    flex: 1,
    backgroundColor: '#F6F7F4',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#15201A',
    textAlign: 'center',
  },
  errorDesc: {
    fontSize: 13,
    color: '#526058',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  errorBtn: {
    backgroundColor: '#163B2A',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
  },
  errorBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
});
