import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Tabs } from 'expo-router';

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { BarChart3, CalendarDays, Compass, User } from 'lucide-react-native';
import { t } from '@/constants/i18n';
import { useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';

const LotusIcon: React.FC<{ color: string; size?: number }> = ({ color, size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 4.2C13.6 7 14.3 10.1 12 13.8C9.7 10.1 10.4 7 12 4.2Z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinejoin="round"
    />
    <Path
      d="M12 13.8C10 11.4 6.6 9.8 4 10.2C4.5 13.8 7.5 16.4 12 16.4C16.5 16.4 19.5 13.8 20 10.2C17.4 9.8 14 11.4 12 13.8Z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinejoin="round"
    />
    <Path
      d="M6.2 18.6C8.1 19.6 10 20 12 20C14 20 15.9 19.6 17.8 18.6"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  </Svg>
);

export const FloatingTabBar: React.FC<TabBarProps> = ({
  state,
  emitter,
  navigateToTab,
  insets,
}) => {
  const theme = useAppTheme();
  const lang = useAppSelector((s) => s.app.language);
  const safeInsets = useSafeAreaInsets();
  const bottomPad = Math.max(insets?.bottom ?? safeInsets.bottom, 12);

  const meta: Record<string, { label: string }> = {
    index: { label: t(lang, 'tabHome') },
    explore: { label: t(lang, 'tabExplore') },
    plan: { label: t(lang, 'tabPlan') },
    progress: { label: t(lang, 'tabProgress') },
    profile: { label: t(lang, 'tabProfile') },
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.outer,
        {
          paddingBottom: bottomPad,
        },
      ]}
    >
      <View
        style={[
          styles.pill,
          {
            backgroundColor: theme.colors.tabBarBg,
            borderColor: theme.colors.border,
          },
          Shadows.floating,
        ]}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const info = meta[route.name] ?? { label: route.name };
          const iconColor = isFocused ? theme.colors.tabActiveIcon : theme.colors.tabInactiveIcon;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          const renderIcon = () => {
            switch (route.name) {
              case 'index':
                return <LotusIcon color={iconColor} size={22} />;
              case 'explore':
                return <Compass size={20} color={iconColor} strokeWidth={isFocused ? 2.3 : 1.9} />;
              case 'plan':
                return <CalendarDays size={20} color={iconColor} strokeWidth={isFocused ? 2.3 : 1.9} />;
              case 'progress':
                return <BarChart3 size={20} color={iconColor} strokeWidth={isFocused ? 2.3 : 1.9} />;
              default:
                return <User size={20} color={iconColor} strokeWidth={isFocused ? 2.3 : 1.9} />;
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={info.label}
              onPress={onPress}
              style={styles.tabBtn}
            >
              <View
                style={[
                  styles.iconWrap,
                  isFocused && {
                    backgroundColor: theme.colors.tabActiveBg,
                    ...Shadows.card,
                  },
                ]}
              >
                {renderIcon()}
              </View>
              {isFocused ? (
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: FontFamily.bold,
                    fontSize: 9.5,
                    color: theme.colors.primaryDark,
                    marginTop: 2,
                  }}
                >
                  {info.label}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  pill: {
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 430 : 420,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
