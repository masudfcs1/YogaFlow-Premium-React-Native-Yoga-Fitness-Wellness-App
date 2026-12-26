import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { ArrowRight } from 'lucide-react-native';
import { AppScreen, PillButton } from '@/components/common/CommonUI';
import { BotanicalBackdrop } from '@/components/animations/WellnessMotion';
import { YogaPoseIllustration } from '@/components/yoga/YogaPoseIllustration';
import { useAppTheme } from '@/hooks/useAppTheme';
import { FontFamily, Radius } from '@/theme/tokens';
import type { PoseId } from '@/types/domain';

const SLIDES: Array<{
  title: string;
  subtitle: string;
  poseId: PoseId;
  inst: string;
  tag: string;
}> = [
  {
    tag: 'YOGA SLIM STUDIO',
    title: 'Move calmly.\nTransform steadily.',
    subtitle: 'Guided daily flows sculpted for weight loss, posture, flexibility, and restorative calm.',
    poseId: 'tree',
    inst: 'inst_maya',
  },
  {
    tag: '3D INSTRUCTORS',
    title: 'See every angle\nwith clarity.',
    subtitle: 'Switch between interactive 3D front, side, rear views and slow-motion guidance anytime.',
    poseId: 'warrior_2',
    inst: 'inst_arjun',
  },
  {
    tag: 'AI & WEEKLY PLAN',
    title: 'Built around\nyour real day.',
    subtitle: 'Generate personalized 10–45 minute routines, track streaks, and keep every log stored locally.',
    poseId: 'garland',
    inst: 'inst_clara',
  },
];

export default function OnboardingScreen() {
  const theme = useAppTheme();
  const [index, setIndex] = React.useState(0);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  return (
    <AppScreen scroll={false}>
      <BotanicalBackdrop intensity="hero" />
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.primaryDark, letterSpacing: 1.4 }}>
            {slide.tag}
          </Text>
          <Pressable onPress={() => router.replace('/(tabs)')} hitSlop={8}>
            <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 14, color: theme.colors.textSecondary }}>
              Skip
            </Text>
          </Pressable>
        </View>

        <Animated.View key={index} entering={FadeIn.duration(360)} exiting={FadeOut.duration(200)} style={styles.heroWrap}>
          <YogaPoseIllustration
            poseId={slide.poseId}
            instructorId={slide.inst}
            width={280}
            height={300}
            showBlob
            showMat
            blobColor={theme.colors.blobLight}
          />
        </Animated.View>

        <View
          style={[
            styles.bottomCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <Text
            style={{
              fontFamily: FontFamily.extraBold,
              fontSize: 29,
              lineHeight: 35,
              color: theme.colors.text,
              letterSpacing: -0.7,
            }}
          >
            {slide.title}
          </Text>
          <Text
            style={{
              fontFamily: FontFamily.regular,
              fontSize: 14,
              lineHeight: 21,
              color: theme.colors.textSecondary,
              marginTop: 10,
            }}
          >
            {slide.subtitle}
          </Text>

          <View style={styles.dots}>
            {SLIDES.map((_, i) => (
              <View
                key={i}
                style={{
                  width: i === index ? 26 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: i === index ? theme.colors.surfaceForest : theme.colors.borderStrong,
                }}
              />
            ))}
          </View>

          <View style={{ gap: 10 }}>
            <PillButton
              label={isLast ? 'Create My Personalized Plan' : 'Continue'}
              variant="forest"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight size={18} color="#FFFFFF" />}
              onPress={() => {
                if (isLast) router.push('/(auth)/profile-setup');
                else setIndex((n) => n + 1);
              }}
            />
            <PillButton
              label="I already have an account"
              variant="outline"
              size="md"
              fullWidth
              onPress={() => router.push('/(auth)/login')}
            />
          </View>
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bottomCard: {
    borderRadius: Radius.xxl,
    padding: 22,
    borderWidth: 1,
  },
  dots: { flexDirection: 'row', gap: 6, marginTop: 18, marginBottom: 18 },
});
