import React from 'react';
import { Modal, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AppHeader, AppScreen, PillButton, SectionTitle } from '@/components/common/CommonUI';
import { FormInput, StepperControl } from '@/components/forms/FormControls';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { exportTextFile } from '@/services/export/exportService';
import { clearAllLocalData, getActiveStorageEngine, getStorageByteSize } from '@/services/storage/localStorage';
import { secureStorage } from '@/services/storage/secureStorage';
import {
  resetAccountState,
  setLanguage,
  setOfflineSimulated,
  setThemePreference,
  signOutUser,
  updateUserProfile,
} from '@/store/slices/appSlice';
import { resetFitnessState } from '@/store/slices/fitnessSlice';
import { resetPlannerState } from '@/store/slices/plannerSlice';
import { resetSocialState } from '@/store/slices/socialSlice';
import type { AppLanguage, ThemePreference } from '@/types/domain';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';

export default function SettingsScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => s);
  const { user, themePreference, language, offlineSimulated } = state.app;

  const [name, setName] = React.useState(user.name);
  const [statusMsg, setStatusMsg] = React.useState('');
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const storageKb = (getStorageByteSize() / 1024).toFixed(1);

  const handleExportAll = async () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: state.app,
        planner: state.planner,
        fitness: state.fitness,
        social: state.social,
      },
      null,
      2
    );
    const res = await exportTextFile('yoga-slim-backup.json', payload, 'application/json');
    setStatusMsg(res.message);
  };

  const handleDeleteAccount = async () => {
    setConfirmDelete(false);
    await secureStorage.clearTokens();
    await clearAllLocalData();
    dispatch(resetAccountState());
    dispatch(resetFitnessState());
    dispatch(resetPlannerState());
    dispatch(resetSocialState());
    router.replace('/(auth)/onboarding');
  };

  return (
    <AppScreen>
      <AppHeader title="Settings & Data" />

      {statusMsg ? (
        <View style={[styles.notice, { backgroundColor: theme.colors.primarySoft }]}>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.primaryDark }}>{statusMsg}</Text>
        </View>
      ) : null}

      <SectionTitle title="Personal Profile" />
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        <FormInput label="Display name" value={name} onChangeText={setName} />
        <View style={{ gap: 8, marginBottom: 12 }}>
          <StepperControl
            label="Height"
            value={user.heightCm}
            unit=" cm"
            min={120}
            max={220}
            onChange={(v) => dispatch(updateUserProfile({ heightCm: v }))}
          />
          <StepperControl
            label="Current weight"
            value={user.weightKg}
            unit=" kg"
            min={35}
            max={200}
            onChange={(v) => dispatch(updateUserProfile({ weightKg: v }))}
          />
          <StepperControl
            label="Daily calorie goal"
            value={user.dailyCalorieGoal}
            unit=" cal"
            step={50}
            min={150}
            max={1500}
            onChange={(v) => dispatch(updateUserProfile({ dailyCalorieGoal: v }))}
          />
          <StepperControl
            label="Daily water goal"
            value={user.dailyWaterGoalMl}
            unit=" ml"
            step={250}
            min={1000}
            max={5000}
            onChange={(v) => dispatch(updateUserProfile({ dailyWaterGoalMl: v }))}
          />
        </View>
        <PillButton
          label="Save Profile Changes"
          size="sm"
          variant="forest"
          onPress={() => {
            dispatch(updateUserProfile({ name: name.trim() || user.name }));
            setStatusMsg('Profile saved locally.');
          }}
        />
      </View>

      <SectionTitle title="Appearance & Language" />
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        <Text style={[styles.lbl, { color: theme.colors.textSecondary }]}>Theme</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
          {(['light', 'dark', 'system'] as ThemePreference[]).map((tp) => (
            <Pressable
              key={tp}
              onPress={() => dispatch(setThemePreference(tp))}
              style={[
                styles.segPill,
                { backgroundColor: themePreference === tp ? theme.colors.surfaceForest : theme.colors.surfaceMuted },
              ]}
            >
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 12.5, color: themePreference === tp ? '#FFFFFF' : theme.colors.text, textTransform: 'capitalize' }}>
                {tp}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.lbl, { color: theme.colors.textSecondary }]}>Language</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {([
            { id: 'en', label: 'English' },
            { id: 'es', label: 'Español' },
            { id: 'fr', label: 'Français' },
          ] as Array<{ id: AppLanguage; label: string }>).map((lng) => (
            <Pressable
              key={lng.id}
              onPress={() => dispatch(setLanguage(lng.id))}
              style={[
                styles.segPill,
                { backgroundColor: language === lng.id ? theme.colors.primary : theme.colors.surfaceMuted },
              ]}
            >
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 12.5, color: language === lng.id ? '#FFFFFF' : theme.colors.text }}>
                {lng.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <SectionTitle title="Privacy & Offline Storage" />
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, Shadows.card]}>
        <View style={styles.switchRow}>
          <Text style={[styles.switchLbl, { color: theme.colors.text }]}>Public profile</Text>
          <Switch
            value={user.privacy.publicProfile}
            onValueChange={(v) => {
              dispatch(updateUserProfile({ privacy: { ...user.privacy, publicProfile: v } }));
            }}
            trackColor={{ false: theme.colors.borderStrong, true: theme.colors.primary }}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={[styles.switchLbl, { color: theme.colors.text }]}>Share workout activity</Text>
          <Switch
            value={user.privacy.shareWorkoutActivity}
            onValueChange={(v) => {
              dispatch(updateUserProfile({ privacy: { ...user.privacy, shareWorkoutActivity: v } }));
            }}
            trackColor={{ false: theme.colors.borderStrong, true: theme.colors.primary }}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={[styles.switchLbl, { color: theme.colors.text }]}>Simulate offline mode</Text>
          <Switch
            value={offlineSimulated}
            onValueChange={(v) => {
              dispatch(setOfflineSimulated(v));
            }}
            trackColor={{ false: theme.colors.borderStrong, true: theme.colors.accentAmber }}
          />
        </View>
        <Text style={{ fontFamily: FontFamily.medium, fontSize: 11.5, color: theme.colors.textMuted, marginTop: 8 }}>
          Engine: {getActiveStorageEngine()} · Footprint: {storageKb} KB
        </Text>
      </View>

      <SectionTitle title="Account & Data Controls" />
      <View style={{ gap: 10, marginBottom: 24 }}>
        <PillButton label="Export Personal Data (JSON)" variant="outline" fullWidth onPress={() => void handleExportAll()} />
        <PillButton
          label="Replay Onboarding"
          variant="secondary"
          fullWidth
          onPress={() => router.push('/(auth)/onboarding')}
        />
        <PillButton
          label="Log Out"
          variant="secondary"
          fullWidth
          onPress={async () => {
            await secureStorage.clearTokens();
            dispatch(signOutUser());
            router.replace('/(auth)/login');
          }}
        />
        <PillButton label="Delete Account & Local Data" variant="danger" fullWidth onPress={() => setConfirmDelete(true)} />
      </View>

      <Modal visible={confirmDelete} transparent animationType="fade" onRequestClose={() => setConfirmDelete(false)}>
        <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 18, color: theme.colors.text }}>
              Delete all local data?
            </Text>
            <Text style={{ fontFamily: FontFamily.regular, fontSize: 13.5, color: theme.colors.textSecondary, marginTop: 8, marginBottom: 16 }}>
              This permanently clears your profile, workouts, custom routines, weekly schedule, journal, and AI history on this device.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <PillButton label="Cancel" variant="secondary" fullWidth onPress={() => setConfirmDelete(false)} />
              </View>
              <View style={{ flex: 1 }}>
                <PillButton label="Delete" variant="danger" fullWidth onPress={() => void handleDeleteAccount()} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  notice: { padding: 11, borderRadius: Radius.md, marginBottom: 12 },
  card: { borderRadius: Radius.xl, padding: 16, borderWidth: 1, marginBottom: 16 },
  lbl: { fontFamily: FontFamily.semiBold, fontSize: 12, marginBottom: 8 },
  segPill: { flex: 1, paddingVertical: 9, borderRadius: Radius.pill, alignItems: 'center' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  switchLbl: { fontFamily: FontFamily.semiBold, fontSize: 14 },
  overlay: { flex: 1, justifyContent: 'center', padding: 20 },
  modalCard: { borderRadius: Radius.xxl, padding: 20 },
});
