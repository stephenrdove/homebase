import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { DateField } from '@/components/date-field';
import { TextField } from '@/components/form-fields';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { ReminderInput } from '@/db/reminders';
import { useTheme } from '@/hooks/use-theme';
import { intervalLabel } from '@/lib/dates';

const PRESETS = [30, 90, 180, 365];

export function ReminderForm({
  initial,
  submitLabel,
  onSubmit,
  onDelete,
}: {
  initial: ReminderInput;
  submitLabel: string;
  onSubmit: (input: ReminderInput) => Promise<void>;
  onDelete?: () => void;
}) {
  const theme = useTheme();
  const [title, setTitle] = useState(initial.title);
  // Kept as text while typing; parsed when saving.
  const [interval, setIntervalText] = useState(String(initial.intervalDays));
  const [nextDueOn, setNextDueOn] = useState(initial.nextDueOn);
  const [saving, setSaving] = useState(false);

  const intervalDays = Number.parseInt(interval, 10);
  const intervalValid = Number.isInteger(intervalDays) && intervalDays > 0 && intervalDays <= 3650;
  const canSave = title.trim().length > 0 && intervalValid && !saving;

  async function save() {
    if (!canSave) return;
    setSaving(true);
    try {
      await onSubmit({ title, intervalDays, nextDueOn });
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets>
      <TextField
        label="What needs doing"
        value={title}
        onChangeText={setTitle}
        placeholder="Replace filter"
        autoFocus={!initial.title}
      />

      <View style={styles.group}>
        <TextField
          label="Repeat every (days)"
          value={interval}
          onChangeText={setIntervalText}
          keyboardType="number-pad"
        />
        <View style={styles.presets}>
          {PRESETS.map((days) => (
            <Button
              key={days}
              title={`${days}`}
              size="small"
              variant={intervalDays === days ? 'primary' : 'secondary'}
              onPress={() => setIntervalText(String(days))}
            />
          ))}
        </View>
        <ThemedText type="small" themeColor={intervalValid ? 'textSecondary' : 'danger'}>
          {intervalValid ? `Repeats ${intervalLabel(intervalDays)}.` : 'Enter a number of days.'}
        </ThemedText>
      </View>

      <DateField label="Next due" value={nextDueOn} onChange={(v) => v && setNextDueOn(v)} />

      <Button title={saving ? 'Saving…' : submitLabel} onPress={save} disabled={!canSave} />
      {onDelete ? <Button title="Delete reminder" variant="danger" onPress={onDelete} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
    paddingBottom: Spacing.six,
  },
  group: {
    gap: Spacing.two,
  },
  presets: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
});
