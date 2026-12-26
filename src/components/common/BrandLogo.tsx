import React from 'react';
import { Text, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useAppTheme } from '@/hooks/useAppTheme';
import { FontFamily } from '@/theme/tokens';

export const BrandMark: React.FC<{
  size?: number;
  variant?: 'forest' | 'light' | 'lime' | 'mono';
  rounded?: boolean;
}> = ({ size = 44, variant = 'forest', rounded = true }) => {
  const gradId = `yf_grad_${variant}_${size}`;
  const isForest = variant === 'forest';
  const isLime = variant === 'lime';
  const strokeMain = isForest ? '#D4E3C2' : isLime ? '#0F2A1E' : '#163B2A';
  const strokeAccent = isForest ? '#F4F7F0' : isLime ? '#1E4631' : '#5E7C4B';
  const bgStart = isForest ? '#1E4A34' : isLime ? '#DDE9CC' : '#F4F7F0';
  const bgEnd = isForest ? '#0F2A1E' : isLime ? '#C7DAB2' : '#E6EEE0';

  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Defs>
        <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor={variant === 'mono' ? '#15201A' : bgStart} />
          <Stop offset="100%" stopColor={variant === 'mono' ? '#15201A' : bgEnd} />
        </LinearGradient>
      </Defs>
      {rounded ? (
        <Rect x="2" y="2" width="116" height="116" rx="30" fill={`url(#${gradId})`} />
      ) : (
        <Rect x="0" y="0" width="120" height="120" fill={`url(#${gradId})`} />
      )}
      {/* Subtle outer aura halo */}
      <Circle cx="60" cy="60" r="42" stroke={strokeMain} strokeOpacity="0.16" strokeWidth="1.8" />
      {/* Center ascending lotus petal */}
      <Path
        d="M60 22 C69 38 72 54 60 72 C48 54 51 38 60 22 Z"
        fill={variant === 'mono' ? '#FFFFFF' : strokeAccent}
        fillOpacity={isForest ? 0.92 : 0.88}
      />
      {/* Left sculpted petal */}
      <Path
        d="M57 72 C43 60 28 53 20 55 C24 72 39 83 57 81 Z"
        fill={variant === 'mono' ? '#D6DCD7' : strokeMain}
        fillOpacity="0.88"
      />
      {/* Right sculpted petal */}
      <Path
        d="M63 72 C77 60 92 53 100 55 C96 72 81 83 63 81 Z"
        fill={variant === 'mono' ? '#D6DCD7' : strokeMain}
        fillOpacity="0.88"
      />
      {/* Flowing breath horizon wave */}
      <Path
        d="M28 92 C42 98 54 90 60 90 C66 90 78 98 92 92"
        stroke={variant === 'mono' ? '#FFFFFF' : strokeMain}
        strokeWidth="4.2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Crown dot */}
      <Circle cx="60" cy="14" r="3.2" fill={variant === 'mono' ? '#FFFFFF' : strokeMain} opacity="0.9" />
    </Svg>
  );
};

export const BrandLogo: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  tone?: 'auto' | 'light' | 'dark';
  showTagline?: boolean;
  style?: ViewStyle;
}> = ({ size = 'md', tone = 'auto', showTagline = false, style }) => {
  const theme = useAppTheme();
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 48 : 36;
  const wordSize = size === 'sm' ? 14 : size === 'lg' ? 24 : 18;
  const textColor =
    tone === 'light' ? '#F4F7F0' : tone === 'dark' ? '#15201A' : theme.colors.text;
  const subColor =
    tone === 'light' ? '#D4E3C2' : tone === 'dark' ? '#5E7C4B' : theme.colors.primary;

  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: size === 'sm' ? 8 : 10 }, style]}>
      <BrandMark size={iconSize} variant={tone === 'light' ? 'lime' : 'forest'} />
      <View>
        <Text
          style={{
            fontFamily: FontFamily.extraBold,
            fontSize: wordSize,
            lineHeight: wordSize + 3,
            color: textColor,
            letterSpacing: -0.5,
          }}
        >
          Yoga<Text style={{ color: subColor }}>Flow</Text>
        </Text>
        {showTagline ? (
          <Text
            style={{
              fontFamily: FontFamily.semiBold,
              fontSize: size === 'lg' ? 11 : 9.5,
              letterSpacing: 1.2,
              color: tone === 'light' ? 'rgba(212,227,194,0.8)' : theme.colors.textMuted,
              marginTop: 1,
            }}
          >
            PRO WELLNESS STUDIO
          </Text>
        ) : null}
      </View>
    </View>
  );
};
