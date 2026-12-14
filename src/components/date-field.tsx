/**
 * Fallback DateField for platforms other than iOS (web, Android): a text box
 * that accepts YYYY-MM-DD. The iPhone uses `date-field.ios.tsx` instead.
 */

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { TextField } from '@/components/form-fields';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { isISODate } from '@/lib/dates';

import type { DateFieldProps } from './date-field.types';

export function DateField({ label, value, onChange, optional }: DateFieldProps) {
  const [text, setText] = useState(value ?? '');
  const invalid = text !== '' && !isISODate(text);

  return (
    <View style={styles.field}>
      <TextField
        label={label}
        value={text}
        placeholder={optional ? 'YYYY-MM-DD (optional)' : 'YYYY-MM-DD'}
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={(next) => {
          setText(next);
          if (next === '' && optional) onChange(null);
          else if (isISODate(next)) onChange(next);
        }}
      />
      {invalid ? (
        <ThemedText type="small" themeColor="danger">
          Use the format YYYY-MM-DD.
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.one,
  },
});
