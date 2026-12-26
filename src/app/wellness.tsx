import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Droplets, HeartPulse, Moon, Plus, Wind } from 'lucide-react-native';
import { BreathingHalo } from '@/components/animations/WellnessMotion';
import { ProgressRing } from '@/components/charts/Charts';
import { AppHeader, AppScreen, PillButton } from '@/components/common/CommonUI';
import { StepperControl } from '@/components/forms/FormControls';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { getHealthPlatformStatus, requestHealthSyncPermission } from '@/services/health/healthService';
import { updateUserProfile } from '@/store/slices/appSlice';
import { addMindfulMinutes, addWaterMl, upsertWellnessLog } from '@/store/slices/fitnessSlice';
import type { WellnessLog } from '@/types/domain';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';
import { getTodayKey } from '@/utils/fitness';

const MOODS: Array<{ id: WellnessLog['mood']; label: string }> = [
  { id: 'calm', label: 'Calm' },
  { id: 'energized', label: 'Energized' },
  { id: 'grateful', label: 'Grateful' },
  { id: 'focused', label: 'Focused' },
  { id: 'tired', label: 'Tired' },
  { id: 'stressed', label: 'Stressed' },
];

export default function WellnessScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.app.user);
  const todayKey = getTodayKey();
  const log = useAppSelector((s) => s.fitness.wellnessLogs[todayKey]) ?? {
    dateKey: todayKey,
    waterMl: 0,
    sleepHours: 7,
    sleepQuality: 4 as const,
    mood: 'calm' as const,
    stressLevel: 2 as const,
    journalNote: '',
    breathingMinutes: 0,
    meditationMinutes: 0,
    updatedAt: '',
  };

  const [breathActive, setBreathActive] = React.useState(false);
  const [breathPhase, setBreathPhase] = React.useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [breathPattern, setBreathPattern] = React.useState<'box' | '478'>('box');
  const [journalDraft, setJournalDraft] = React.useState(log.journalNote);
  const [healthMsg, setHealthMsg] = React.useState('');

  React.useEffect(() => {
    if (!breathActive) return;
    const cycle: Array<{ label: 'Inhale' | 'Hold' | 'Exhale'; ms: number }> =
      breathPattern === 'box'
        ? [
            { label: 'Inhale', ms: 4000 },
            { label: 'Hold', ms: 4000 },
            { label: 'Exhale', ms: 4000 },
            { label: 'Hold', ms: 4000 },
          ]
        : [
            { label: 'Inhale', ms: 4000 },
            { label: 'Hold', ms: 7000 },
            { label: 'Exhale', ms: 8000 },
          ];
    let idx = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      setBreathPhase(cycle[idx].label);
      timer = setTimeout(() => {
        idx = (idx + 1) % cycle.length;
        step();
      }, cycle[idx].ms);
    };
    step();
    return () => clearTimeout(timer);
  }, [breathActive, breathPattern]);

  const waterRatio = Math.min(1, log.waterMl / Math.max(1, user.dailyWaterGoalMl));
  const healthStatus = getHealthPlatformStatus();

  return (
    <AppScreen>
      <AppHeader title="Daily Wellness" subtitle={todayKey} />

      {/* Guided Breathing Studio */}
      <View style={[styles.card, { backgroundColor: theme.colors.surfaceLime, alignItems: 'center' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <Wind size={16} color={theme.colors.textOnLime} />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 15, color: theme.colors.textOnLime }}>
            Guided Breathing ({breathPattern === 'box' ? '4-4-4-4 Box' : '4-7-8 Calm'})
          </Text>
        </View>

        <BreathingHalo size={172} active={breathActive} inhaleMs={4000} exhaleMs={breathPattern === '478' ? 8000 : 4000}>
          <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 18, color: theme.colors.primaryDark }}>
            {breathActive ? breathPhase : 'Ready'}
          </Text>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: theme.colors.textMuted }}>
            {log.breathingMinutes}m logged
          </Text>
        </BreathingHalo>

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
          <PillButton
            label={breathActive ? 'Stop & +2m' : 'Start Pacer'}
            size="sm"
            variant="forest"
            onPress={() => {
              if (breathActive) dispatch(addMindfulMinutes({ kind: 'breathing', minutes: 2 }));
              setBreathActive((b) => !b);
            }}
          />
          <PillButton
            label={breathPattern === 'box' ? 'Switch 4-7-8' : 'Switch Box'}
            size="sm"
            variant="outline"
            onPress={() => setBreathPattern((p) => (p === 'box' ? '478' : 'box'))}
          />
        </View>
      </View>

      {/* Water Intake */}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Droplets size={17} color={theme.colors.info} />
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 15.5, color: theme.colors.text }}>Hydration</Text>
            </View>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 24, color: theme.colors.text, marginTop: 4 }}>
              {log.waterMl}{' '}
              <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: theme.colors.textMuted }}>
                / {user.dailyWaterGoalMl} ml
              </Text>
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              {[250, 500].map((amt) => (
                <Pressable
                  key={amt}
                  onPress={() => dispatch(addWaterMl({ amountMl: amt }))}
                  style={[styles.waterBtn, { backgroundColor: theme.colors.infoSoft }]}
                >
                  <Plus size={12} color={theme.colors.info} />
                  <Text style={{ fontFamily: FontFamily.bold, fontSize: 12, color: theme.colors.info }}>{amt} ml</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <ProgressRing
            progress={waterRatio}
            size={76}
            strokeWidth={7}
            color={theme.colors.info}
            label={`${Math.round(waterRatio * 100)}%`}
          />
        </View>
      </View>

      {/* Sleep & Meditation */}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, gap: 10 }, Shadows.card]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Moon size={17} color={theme.colors.primaryDark} />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 15.5, color: theme.colors.text }}>Sleep & Recovery</Text>
        </View>
        <StepperControl
          label="Sleep duration"
          value={log.sleepHours || 7}
          unit=" h"
          step={0.5}
          min={2}
          max={14}
          onChange={(val) => dispatch(upsertWellnessLog({ patch: { sleepHours: val } }))}
        />
        <StepperControl
          label="Meditation today"
          value={log.meditationMinutes}
          unit=" min"
          step={5}
          min={0}
          max={180}
          onChange={(val) => dispatch(upsertWellnessLog({ patch: { meditationMinutes: val } }))}
        />
      </View>

      {/* Mood & Stress */}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 15.5, color: theme.colors.text, marginBottom: 10 }}>
          Mood Check-In
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          {MOODS.map((m) => {
            const active = log.mood === m.id;
            return (
              <Pressable
                key={m.id}
                onPress={() => dispatch(upsertWellnessLog({ patch: { mood: m.id } }))}
                style={[
                  styles.moodChip,
                  {
                    backgroundColor: active ? theme.colors.surfaceForest : theme.colors.surfaceMuted,
                  },
                ]}
              >
                <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12.5, color: active ? '#FFFFFF' : theme.colors.textSecondary }}>
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={{ fontFamily: FontFamily.bold, fontSize: 13.5, color: theme.colors.text, marginBottom: 6 }}>
          Stress level (1 calm – 5 high)
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {([1, 2, 3, 4, 5] as const).map((lvl) => (
            <Pressable
              key={lvl}
              onPress={() => dispatch(upsertWellnessLog({ patch: { stressLevel: lvl } }))}
              style={{
                flex: 1,
                paddingVertical: 9,
                borderRadius: Radius.md,
                alignItems: 'center',
                backgroundColor: log.stressLevel === lvl ? theme.colors.primary : theme.colors.surfaceMuted,
              }}
            >
              <Text style={{ fontFamily: FontFamily.bold, color: log.stressLevel === lvl ? '#FFFFFF' : theme.colors.text }}>
                {lvl}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Daily Wellness Journal */}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 15.5, color: theme.colors.text, marginBottom: 8 }}>
          Daily Wellness Journal
        </Text>
        <TextInput
          value={journalDraft}
          onChangeText={setJournalDraft}
          multiline
          placeholder="How did your body feel before and after practice today?"
          placeholderTextColor={theme.colors.textMuted}
          style={{
            minHeight: 88,
            backgroundColor: theme.colors.surfaceMuted,
            borderRadius: Radius.md,
            padding: 12,
            fontFamily: FontFamily.regular,
            fontSize: 13.5,
            color: theme.colors.text,
            textAlignVertical: 'top',
            marginBottom: 10,
          }}
        />
        <PillButton
          label="Save Journal Entry"
          size="sm"
          variant="forest"
          onPress={() => dispatch(upsertWellnessLog({ patch: { journalNote: journalDraft.trim() } }))}
        />
      </View>

      {/* Rest-Day Recommendation */}
      <View style={[styles.card, { backgroundColor: theme.colors.surfaceWarm }]}>
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>
          Rest-day guidance
        </Text>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 12.5, color: theme.colors.textSecondary, marginTop: 4 }}>
          {log.stressLevel >= 4 || (log.sleepHours > 0 && log.sleepHours < 6)
            ? 'Your check-in suggests prioritizing Yin, Child’s Pose, or a 10-minute breathing reset today.'
            : 'Balanced energy logged — great window for a steady Vinyasa or Core Strength session.'}
        </Text>
      </View>

      {/* Apple Health / Health Connect Authorization */}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <HeartPulse size={18} color={theme.colors.danger} />
          <Text style={{ fontFamily: FontFamily.bold, fontSize: 15, color: theme.colors.text }}>
            {healthStatus.platformName} Sync
          </Text>
        </View>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 12, color: theme.colors.textMuted, marginBottom: 10 }}>
          {healthStatus.note}
        </Text>
        <PillButton
          label={
            user.healthSync.appleHealthAuthorized || user.healthSync.healthConnectAuthorized
              ? 'Consent Saved (Disconnect)'
              : `Authorize ${healthStatus.platformName}`
          }
          size="sm"
          variant="outline"
          onPress={async () => {
            const currentlyOn = user.healthSync.appleHealthAuthorized || user.healthSync.healthConnectAuthorized;
            if (currentlyOn) {
              dispatch(
                updateUserProfile({
                  healthSync: { appleHealthAuthorized: false, healthConnectAuthorized: false },
                })
              );
              setHealthMsg('Sync preference disabled.');
              return;
            }
            const res = await requestHealthSyncPermission(
              healthStatus.platformName === 'Apple Health' ? 'apple_health' : 'health_connect'
            );
            dispatch(
              updateUserProfile({
                healthSync: {
                  appleHealthAuthorized: healthStatus.platformName === 'Apple Health',
                  healthConnectAuthorized: healthStatus.platformName === 'Health Connect',
                  lastSyncedAt: new Date().toISOString(),
                },
              })
            );
            setHealthMsg(res.message);
          }}
        />
        {healthMsg ? (
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.primary, marginTop: 8 }}>
            {healthMsg}
          </Text>
        ) : null}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.xl, padding: 16, borderWidth: 1, borderColor: 'transparent', marginBottom: 14 },
  waterBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.pill },
  moodChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: Radius.pill },
});
