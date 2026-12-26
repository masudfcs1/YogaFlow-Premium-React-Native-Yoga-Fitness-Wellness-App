import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { useAppTheme } from '@/hooks/useAppTheme';

export const OrganicBlob: React.FC<{
  size?: number;
  color?: string;
  variant?: 1 | 2 | 3;
  style?: object;
}> = ({ size = 130, color, variant = 1, style }) => {
  const theme = useAppTheme();
  const fill = color ?? theme.colors.blobLight;
  const path =
    variant === 1
      ? 'M45,10 C68,6 92,22 94,48 C96,74 78,94 52,93 C24,92 6,74 8,48 C10,24 22,14 45,10 Z'
      : variant === 2
        ? 'M52,8 C78,12 96,34 90,60 C84,86 60,96 34,90 C10,84 4,56 14,32 C22,14 34,6 52,8 Z'
        : 'M40,12 C64,4 94,18 92,46 C90,74 68,94 40,92 C14,90 4,66 8,42 C12,22 22,18 40,12 Z';

  return (
    <View pointerEvents="none" style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path d={path} fill={fill} opacity={0.92} />
      </Svg>
    </View>
  );
};

export const BotanicalBackdrop: React.FC<{ intensity?: 'subtle' | 'hero' }> = ({
  intensity = 'hero',
}) => {
  const theme = useAppTheme();
  const opacity = intensity === 'hero' ? 1 : 0.45;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity, overflow: 'hidden' }]}>
      <Svg width="100%" height="100%" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice">
        {/* Large organic sage wash curves matching Yoga Slim hero screenshot */}
        <Path
          d="M210,-20 C310,15 415,105 390,230 C365,355 245,390 190,480 C140,562 60,600 -30,575 L-30,-20 Z"
          fill={theme.colors.blobLight}
          opacity={0.42}
        />
        <Ellipse cx="155" cy="245" rx="115" ry="92" fill={theme.colors.blobAccent} opacity={0.34} />
        <Circle cx="82" cy="365" r="78" fill={theme.colors.blobLight} opacity={0.62} />
        {/* Delicate studio line arc */}
        <Path
          d="M40,155 C120,105 245,105 330,195 C375,244 378,335 338,405"
          stroke={theme.colors.primary}
          strokeOpacity={0.14}
          strokeWidth={1.5}
          fill="none"
        />
        {/* Minimal botanical eucalyptus leaves */}
        <Path
          d="M28,392 C48,346 86,332 104,350 C96,386 64,414 28,392 Z"
          fill={theme.colors.primary}
          opacity={0.22}
        />
        <Path
          d="M28,392 C58,368 82,356 102,351"
          stroke={theme.colors.background}
          strokeWidth={1.2}
          opacity={0.5}
        />
        <Path
          d="M342,455 C322,418 334,382 358,378 C374,408 366,438 342,455 Z"
          fill={theme.colors.primary}
          opacity={0.18}
        />
        <Path
          d="M322,468 C295,452 280,430 288,412 C310,418 326,442 322,468 Z"
          fill={theme.colors.blobAccent}
          opacity={0.68}
        />
        <Path
          d="M66,445 C50,418 54,392 70,388 C86,408 82,432 66,445 Z"
          fill={theme.colors.primary}
          opacity={0.15}
        />
      </Svg>
    </View>
  );
};

export const BreathingHalo: React.FC<{
  size?: number;
  active?: boolean;
  inhaleMs?: number;
  exhaleMs?: number;
  color?: string;
  children?: React.ReactNode;
}> = ({ size = 210, active = true, inhaleMs = 4000, exhaleMs = 4000, color, children }) => {
  const theme = useAppTheme();
  const scale = useSharedValue(0.86);
  const glowOpacity = useSharedValue(0.28);

  React.useEffect(() => {
    if (!active) {
      scale.value = withTiming(0.92, { duration: 400 });
      glowOpacity.value = withTiming(0.2, { duration: 400 });
      return;
    }
    scale.value = withRepeat(
      withSequence(
        withTiming(1.12, { duration: inhaleMs, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.84, { duration: exhaleMs, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.55, { duration: inhaleMs, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.18, { duration: exhaleMs, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [active, inhaleMs, exhaleMs, scale, glowOpacity]);

  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: glowOpacity.value,
  }));

  const fill = color ?? theme.colors.primary;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: fill,
          },
          outerStyle,
        ]}
      />
      <View
        style={{
          width: size * 0.72,
          height: size * 0.72,
          borderRadius: (size * 0.72) / 2,
          backgroundColor: theme.colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </View>
    </View>
  );
};

export const CelebrationConfetti: React.FC<{ visible: boolean }> = ({ visible }) => {
  const pieces = React.useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        id: i,
        left: `${6 + ((i * 5.2) % 88)}%`,
        delay: (i % 6) * 110,
        color: ['#5E7C4B', '#163B2A', '#D4E3C2', '#F28B30', '#C99B3B', '#8CA677'][i % 6],
        size: 7 + (i % 4) * 3,
      })),
    []
  );
  if (!visible) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      {pieces.map((p) => (
        <ConfettiDot key={p.id} {...p} />
      ))}
    </View>
  );
};

const ConfettiDot: React.FC<{ left: string; delay: number; color: string; size: number }> = ({
  left,
  delay,
  color,
  size,
}) => {
  const y = useSharedValue(-20);
  const rot = useSharedValue(0);
  const op = useSharedValue(0);

  React.useEffect(() => {
    op.value = withTiming(1, { duration: 150 });
    y.value = withRepeat(
      withSequence(
        withTiming(-20, { duration: delay }),
        withTiming(460, { duration: 2200, easing: Easing.out(Easing.quad) })
      ),
      -1,
      false
    );
    rot.value = withRepeat(withTiming(360, { duration: 1800, easing: Easing.linear }), -1, false);
  }, [delay, op, rot, y]);

  const anim = useAnimatedStyle(() => ({
    opacity: op.value,
    transform: [{ translateY: y.value }, { rotate: `${rot.value}deg` }],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: 0,
          left: left as `${number}%`,
          width: size,
          height: size * 0.62,
          borderRadius: 3,
          backgroundColor: color,
        },
        anim,
      ]}
    />
  );
};
