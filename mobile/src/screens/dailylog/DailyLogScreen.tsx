/**
 * GymBud Mobile — Daily Log Screen
 *
 * Single-page form for logging meals, sleep, workout performance,
 * and subjective feedback. Submits to /api/v1/daily-log/log.
 * Also lists recent logs, each of which can be deleted. If today's log
 * already exists, the form is filled from it and saving updates it.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, Switch,
} from 'react-native';
import { colors, spacing, textStyles, borderRadius, layout } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { submitDailyLog, getRecentLogs, deleteDailyLog } from '../../services/dailyLogService';
import { DailyLog } from '../../types/fitcheck';

export default function DailyLogScreen() {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(false);

  // Form state
  const [sleepHours, setSleepHours] = useState('');
  const [sleepQuality, setSleepQuality] = useState('good');
  const [waterMl, setWaterMl] = useState('0');
  const [workoutCompleted, setWorkoutCompleted] = useState(false);
  const [rpe, setRpe] = useState('');
  const [energy, setEnergy] = useState('moderate');
  const [mood, setMood] = useState('good');
  const [notes, setNotes] = useState('');

  // Recent logs
  const [recentLogs, setRecentLogs] = useState<DailyLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadRecentLogs = useCallback(async () => {
    if (!user) return;
    setLogsLoading(true);
    try {
      const logs = (await getRecentLogs(user.id, 7)) ?? [];
      setRecentLogs(logs);
      const todays = logs.find((l) => l.log_date === localToday());
      if (todays) fillForm(todays);
    } catch {
      // Keep the form usable even if the list fails to load
    } finally {
      setLogsLoading(false);
    }
  }, [user]);

  const hasTodaysLog = recentLogs.some((l) => l.log_date === localToday());

  function fillForm(log: DailyLog) {
    setSleepHours(log.sleep_hours != null ? String(log.sleep_hours) : '');
    if (log.sleep_quality) setSleepQuality(log.sleep_quality);
    setWaterMl(String(log.water_ml ?? 0));
    setWorkoutCompleted(!!log.workout_completed);
    setRpe(log.overall_rpe != null ? String(log.overall_rpe) : '');
    if (log.energy_level) setEnergy(log.energy_level);
    if (log.mood) setMood(log.mood);
    setNotes(log.notes ?? '');
  }

  useEffect(() => {
    loadRecentLogs();
  }, [loadRecentLogs]);

  function confirmDelete(log: DailyLog) {
    Alert.alert(
      'Delete log?',
      `The log for ${formatLogDate(log.log_date)} will be removed. This can't be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => handleDelete(log.id) },
      ],
    );
  }

  async function handleDelete(logId: string) {
    if (!user) return;
    setDeletingId(logId);
    try {
      await deleteDailyLog(user.id, logId);
      setRecentLogs((logs) => logs.filter((l) => l.id !== logId));
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.detail || 'Failed to delete log');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSubmit() {
    if (!user) return;
    setLoading(true);
    try {
      const result = await submitDailyLog(user.id, {
        log_date: localToday(),
        sleep_hours: sleepHours ? parseFloat(sleepHours) : undefined,
        sleep_quality: sleepQuality,
        water_ml: parseInt(waterMl) || 0,
        workout_completed: workoutCompleted,
        overall_rpe: rpe ? parseFloat(rpe) : undefined,
        energy_level: energy,
        mood: mood,
        notes: notes || undefined,
      });

      let message = hasTodaysLog ? "Today's log updated!" : 'Daily log saved!';
      if (result.adaptation_triggered) {
        message += `\n\n⚡ Your plan was adapted: ${result.adaptation_reasons?.join(', ')}`;
      }
      Alert.alert('✅ Logged', message);
      loadRecentLogs();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.detail || 'Failed to save log');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Daily Log</Text>
      <Text style={styles.subtitle}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>

      {/* Sleep Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>😴 Sleep</Text>
        <TextInput style={styles.input} placeholder="Hours slept" placeholderTextColor={colors.textMuted} value={sleepHours} onChangeText={setSleepHours} keyboardType="numeric" />
        <View style={styles.chipRow}>
          {['poor', 'fair', 'good', 'excellent'].map((q) => (
            <TouchableOpacity key={q} style={[styles.chip, sleepQuality === q && styles.chipActive]} onPress={() => setSleepQuality(q)}>
              <Text style={[styles.chipText, sleepQuality === q && styles.chipTextActive]}>{q}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Water */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💧 Water</Text>
        <TextInput style={styles.input} placeholder="Total water (ml)" placeholderTextColor={colors.textMuted} value={waterMl} onChangeText={setWaterMl} keyboardType="numeric" />
      </View>

      {/* Workout */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏋️ Workout</Text>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Completed today's workout?</Text>
          <Switch value={workoutCompleted} onValueChange={setWorkoutCompleted} trackColor={{ true: colors.primary }} thumbColor={colors.text} />
        </View>
        {workoutCompleted && (
          <>
            <TextInput style={styles.input} placeholder="Session RPE (1-10)" placeholderTextColor={colors.textMuted} value={rpe} onChangeText={setRpe} keyboardType="numeric" />
            <Text style={styles.label}>Energy Level</Text>
            <View style={styles.chipRow}>
              {['very_low', 'low', 'moderate', 'high', 'very_high'].map((e) => (
                <TouchableOpacity key={e} style={[styles.chip, energy === e && styles.chipActive]} onPress={() => setEnergy(e)}>
                  <Text style={[styles.chipText, energy === e && styles.chipTextActive]}>{e.replace('_', ' ')}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </View>

      {/* Mood */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🧠 Mood</Text>
        <View style={styles.chipRow}>
          {['poor', 'average', 'good', 'great'].map((m) => (
            <TouchableOpacity key={m} style={[styles.chip, mood === m && styles.chipActive]} onPress={() => setMood(m)}>
              <Text style={[styles.chipText, mood === m && styles.chipTextActive]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Notes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📝 Notes</Text>
        <TextInput style={[styles.input, styles.textArea]} placeholder="How did today feel?" placeholderTextColor={colors.textMuted} value={notes} onChangeText={setNotes} multiline numberOfLines={3} />
      </View>

      {/* Submit */}
      <TouchableOpacity style={[styles.submitButton, loading && styles.buttonDisabled]} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color={colors.text} /> : <Text style={styles.submitText}>{hasTodaysLog ? "Update Today's Log ✓" : 'Save Daily Log ✓'}</Text>}
      </TouchableOpacity>

      {/* Recent logs */}
      <View style={[styles.section, styles.recentSection]}>
        <Text style={styles.sectionTitle}>📅 Recent Logs</Text>
        {logsLoading && recentLogs.length === 0 ? (
          <ActivityIndicator color={colors.primary} />
        ) : recentLogs.length === 0 ? (
          <Text style={styles.emptyText}>No logs yet. Save one above.</Text>
        ) : (
          recentLogs.map((log) => (
            <View key={log.id} style={styles.logRow}>
              <View style={styles.logInfo}>
                <Text style={styles.logDate}>{formatLogDate(log.log_date)}</Text>
                <Text style={styles.logMeta}>
                  {log.sleep_hours != null ? `😴 ${log.sleep_hours}h  ` : ''}
                  {`💧 ${log.water_ml ?? 0}ml  `}
                  {log.workout_completed ? '🏋️ done' : '🏋️ rest'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => confirmDelete(log)}
                disabled={deletingId === log.id}
              >
                {deletingId === log.id
                  ? <ActivityIndicator color={colors.error} size="small" />
                  : <Text style={styles.deleteText}>Delete</Text>}
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

function localToday(): string {
  // YYYY-MM-DD in the phone's own time zone
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatLogDate(logDate: string): string {
  // log_date is YYYY-MM-DD; build the date locally so it doesn't shift a day
  const [y, m, d] = logDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.base, paddingBottom: spacing['5xl'], paddingTop: spacing['3xl'] },
  title: { ...textStyles.h2, color: colors.text },
  subtitle: { ...textStyles.body, color: colors.textSecondary, marginBottom: spacing.xl },

  section: { marginBottom: spacing.xl },
  sectionTitle: { ...textStyles.h3, color: colors.text, marginBottom: spacing.md },
  label: { ...textStyles.label, color: colors.textMuted, marginBottom: spacing.sm, marginTop: spacing.sm },

  input: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.surfaceBorder,
    borderRadius: borderRadius.md, height: layout.inputHeight,
    paddingHorizontal: spacing.base, color: colors.text, fontSize: 15, marginBottom: spacing.sm,
  },
  textArea: { height: 80, paddingTop: spacing.md, textAlignVertical: 'top' },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    backgroundColor: colors.surface, borderRadius: borderRadius.full,
    borderWidth: 1, borderColor: colors.surfaceBorder,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...textStyles.caption, color: colors.textSecondary },
  chipTextActive: { color: colors.text, fontWeight: '600' },

  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  switchLabel: { ...textStyles.body, color: colors.textSecondary },

  submitButton: {
    backgroundColor: colors.primary, height: layout.buttonHeight, borderRadius: borderRadius.md,
    alignItems: 'center', justifyContent: 'center', marginTop: spacing.base,
  },
  buttonDisabled: { opacity: 0.6 },
  submitText: { ...textStyles.bodyMedium, color: colors.text },

  recentSection: { marginTop: spacing['2xl'] },
  emptyText: { ...textStyles.body, color: colors.textMuted },
  logRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.surfaceBorder,
    borderRadius: borderRadius.md, padding: spacing.md, marginBottom: spacing.sm,
  },
  logInfo: { flex: 1, marginRight: spacing.md },
  logDate: { ...textStyles.bodyMedium, color: colors.text },
  logMeta: { ...textStyles.caption, color: colors.textSecondary, marginTop: 2 },
  deleteButton: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.error,
    minWidth: 72, alignItems: 'center',
  },
  deleteText: { ...textStyles.caption, color: colors.error, fontWeight: '600' },
});
