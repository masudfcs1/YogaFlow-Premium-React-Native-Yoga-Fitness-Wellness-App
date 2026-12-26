import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { AppHeader, AppScreen, PillButton } from '@/components/common/CommonUI';
import { ChipSelector, FormInput, StepperControl } from '@/components/forms/FormControls';
import { INSTRUCTORS } from '@/features/instructors/data/instructors';
import { generatePersonalizedWeeklyPlan } from '@/features/onboarding/planGenerator';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { updateUserProfile } from '@/store/slices/appSlice';
import { replaceActivePlanItems } from '@/store/slices/plannerSlice';
import type { DifficultyLevel, FitnessGoal } from '@/types/domain';
import { FontFamily, Radius } from '@/theme/tokens';
import { GOAL_LABELS } from '@/utils/format';

const GOAL_OPTIONS = Object.entries(GOAL_LABELS).map(([id, label]) => ({ id, label }));

export default function ProfileSetupScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.app.user);

  const [step, setStep] = React.useState<0 | 1 | 2>(0);
  const [name, setName] = React.useState(user.name);
  const [age, setAge] = React.useState(user.age);
  const [heightCm, setHeightCm] = React.useState(user.heightCm);
  const [weightKg, setWeightKg] = React.useState(user.weightKg);
  const [level, setLevel] = React.useState<DifficultyLevel>(user.fitnessLevel);
  const [yogaExp, setYogaExp] = React.useState(user.yogaExperience);
  const [goals, setGoals] = React.useState<FitnessGoal[]>(user.goals);
  const [duration, setDuration] = React.useState(user.preferredDurationMin);
  const [instructors, setInstructors] = React.useState<string[]>(user.preferredInstructorIds);

  const toggleGoal = (id: string) => {
    const g = id as FitnessGoal;
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  const toggleInstructor = (id: string) => {
    setInstructors((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const finishSetup = () => {
    const safeGoals: FitnessGoal[] = goals.length ? goals : ['overall_wellness'];
    const safeInst = instructors.length ? instructors : ['inst_maya'];
    dispatch(
      updateUserProfile({
        name: name.trim() || 'Yogi',
        age,
        heightCm,
        weightKg,
        fitnessLevel: level,
        yogaExperience: yogaExp,
        goals: safeGoals,
        preferredDurationMin: duration,
        preferredInstructorIds: safeInst,
        dailyMinuteGoal: duration,
        isOnboarded: true,
        isAuthenticated: true,
      })
    );
    const plan = generatePersonalizedWeeklyPlan({
      goals: safeGoals,
      fitnessLevel: level,
      preferredDurationMin: duration,
      preferredInstructorIds: safeInst,
    });
    dispatch(replaceActivePlanItems(plan));
    router.replace('/(tabs)');
  };

  return (
    <AppScreen>
      <AppHeader title={`Personalize (${step + 1}/3)`} />
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: 20 }}>
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 5,
              borderRadius: 3,
              backgroundColor: i <= step ? theme.colors.primary : theme.colors.border,
            }}
          />
        ))}
      </View>

      {step === 0 ? (
        <View style={{ gap: 12 }}>
          <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 25, color: theme.colors.text }}>
            About your body
          </Text>
          <Text style={{ fontFamily: FontFamily.regular, fontSize: 13.5, color: theme.colors.textMuted }}>
            Used strictly locally to personalize MET calorie estimates and BMI wellness guidance.
          </Text>
          <FormInput label="Display name" value={name} onChangeText={setName} placeholder="Your name" />
          <StepperControl label="Age" value={age} unit=" yrs" min={14} max={95} onChange={setAge} />
          <StepperControl label="Height" value={heightCm} unit=" cm" min={120} max={220} onChange={setHeightCm} />
          <StepperControl label="Weight" value={weightKg} unit=" kg" min={35} max={200} onChange={setWeightKg} />
        </View>
      ) : null}

      {step === 1 ? (
        <View style={{ gap: 18 }}>
          <View>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 25, color: theme.colors.text }}>
              Your goals & level
            </Text>
            <Text style={{ fontFamily: FontFamily.regular, fontSize: 13.5, color: theme.colors.textMuted, marginTop: 4 }}>
              Select one or more wellness outcomes.
            </Text>
          </View>
          <ChipSelector options={GOAL_OPTIONS} selected={goals} onToggle={toggleGoal} />

          <View style={{ gap: 8 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>Fitness level</Text>
            <ChipSelector
              options={[
                { id: 'beginner', label: 'Beginner' },
                { id: 'intermediate', label: 'Intermediate' },
                { id: 'advanced', label: 'Advanced' },
              ]}
              selected={[level]}
              onToggle={(id) => setLevel(id as DifficultyLevel)}
            />
          </View>

          <View style={{ gap: 8 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>Yoga experience</Text>
            <ChipSelector
              options={[
                { id: 'none', label: 'Brand new' },
                { id: 'some', label: 'Some classes' },
                { id: 'regular', label: 'Weekly practice' },
                { id: 'advanced', label: 'Daily / Advanced' },
              ]}
              selected={[yogaExp]}
              onToggle={(id) => setYogaExp(id as typeof yogaExp)}
            />
          </View>
        </View>
      ) : null}

      {step === 2 ? (
        <View style={{ gap: 18 }}>
          <View>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 25, color: theme.colors.text }}>
              Daily rhythm & guides
            </Text>
            <Text style={{ fontFamily: FontFamily.regular, fontSize: 13.5, color: theme.colors.textMuted, marginTop: 4 }}>
              We will generate a balanced 7-day plan matching your time and favorite instructors.
            </Text>
          </View>

          <StepperControl
            label="Preferred session length"
            value={duration}
            unit=" min"
            step={5}
            min={10}
            max={60}
            onChange={setDuration}
          />

          <View style={{ gap: 8 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>
              Preferred instructors
            </Text>
            <ChipSelector
              options={INSTRUCTORS.map((i) => ({ id: i.id, label: i.name }))}
              selected={instructors}
              onToggle={toggleInstructor}
            />
          </View>

          <View style={{ backgroundColor: theme.colors.surfaceLime, borderRadius: Radius.xl, padding: 16 }}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.textOnLime }}>
              Plan preview ready
            </Text>
            <Text style={{ fontFamily: FontFamily.regular, fontSize: 13, color: theme.colors.textOnLime, marginTop: 4, opacity: 0.85 }}>
              7 days customized for {level} level, ~{duration} min/day, focusing on{' '}
              {(goals.length ? goals : ['overall_wellness']).map((g) => GOAL_LABELS[g]).join(', ')}.
            </Text>
          </View>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 28 }}>
        {step > 0 ? (
          <View style={{ flex: 1 }}>
            <PillButton label="Back" variant="secondary" fullWidth size="lg" onPress={() => setStep((s) => (s - 1) as 0 | 1)} />
          </View>
        ) : null}
        <View style={{ flex: 2 }}>
          <PillButton
            label={step < 2 ? 'Next' : 'Build My Plan'}
            variant="forest"
            fullWidth
            size="lg"
            onPress={() => {
              if (step < 2) setStep((s) => (s + 1) as 1 | 2);
              else finishSetup();
            }}
          />
        </View>
      </View>
    </AppScreen>
  );
}
