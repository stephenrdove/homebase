/**
 * The add/edit item form. The fields under "Details" change with the category.
 * Used by `app/item/new.tsx` and `app/item/[id]/edit.tsx`.
 */

import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { DateField } from '@/components/date-field';
import { CategoryPicker, TextField } from '@/components/form-fields';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { ItemInput } from '@/db/items';
import { DETAIL_FIELDS } from '@/lib/categories';
import { useTheme } from '@/hooks/use-theme';

const EMPTY: ItemInput = {
  name: '',
  category: 'HVAC',
  brand: null,
  model: null,
  installedOn: null,
  notes: null,
  details: {},
};

export function ItemForm({
  initial = EMPTY,
  submitLabel,
  onSubmit,
}: {
  initial?: ItemInput;
  submitLabel: string;
  onSubmit: (input: ItemInput) => Promise<void>;
}) {
  const theme = useTheme();
  const [form, setForm] = useState<ItemInput>(initial);
  const [saving, setSaving] = useState(false);

  // Update one field, keeping the rest.
  function set<K extends keyof ItemInput>(key: K, value: ItemInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function setDetail(key: string, value: string) {
    setForm((prev) => ({ ...prev, details: { ...prev.details, [key]: value } }));
  }

  const detailFields = DETAIL_FIELDS[form.category];
  const canSave = form.name.trim().length > 0 && !saving;

  async function save() {
    if (!canSave) return;
    setSaving(true);
    try {
      // Keep only the detail fields that belong to the chosen category.
      const details = Object.fromEntries(
        detailFields.map((f) => [f.key, form.details[f.key] ?? '']),
      );
      await onSubmit({ ...form, details });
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
        label="Name"
        value={form.name}
        onChangeText={(v) => set('name', v)}
        placeholder="Furnace"
        autoFocus={!initial.name}
        returnKeyType="next"
      />

      <CategoryPicker value={form.category} onChange={(v) => set('category', v)} />

      {detailFields.length > 0 ? (
        <View style={styles.group}>
          <ThemedText type="headline">{form.category} details</ThemedText>
          {detailFields.map((field) => (
            <TextField
              key={field.key}
              label={field.label}
              value={form.details[field.key] ?? ''}
              placeholder={field.placeholder}
              onChangeText={(v) => setDetail(field.key, v)}
            />
          ))}
        </View>
      ) : null}

      <TextField
        label="Brand"
        value={form.brand ?? ''}
        onChangeText={(v) => set('brand', v)}
        placeholder="Carrier"
      />
      {form.category !== 'Paint' ? (
        <TextField
          label="Model"
          value={form.model ?? ''}
          onChangeText={(v) => set('model', v)}
          placeholder="59SC5A"
          autoCapitalize="characters"
        />
      ) : null}
      <DateField
        label={form.category === 'Paint' ? 'Painted on' : 'Installed on'}
        value={form.installedOn}
        onChange={(v) => set('installedOn', v)}
        optional
      />
      <TextField
        label="Notes"
        value={form.notes ?? ''}
        onChangeText={(v) => set('notes', v)}
        placeholder="Anything worth remembering"
        multiline
      />

      <Button title={saving ? 'Saving…' : submitLabel} onPress={save} disabled={!canSave} />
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
    gap: Spacing.three,
  },
});
