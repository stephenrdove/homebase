/**
 * iOS version of DateField: the native SwiftUI date picker from `@expo/ui`.
 *
 * Metro (the bundler) picks `date-field.ios.tsx` on iPhone and `date-field.tsx`
 * everywhere else, so both files must export the same component and props.
 */

import { DatePicker, Host } from '@expo/ui/swift-ui';
import { datePickerStyle, labelsHidden } from '@expo/ui/swift-ui/modifiers';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { fromISODate, toISODate, today } from '@/lib/dates';

import type { DateFieldProps } from './date-field.types';

export function DateField({ label, value, onChange, optional }: DateFieldProps) {
  return (
    <View style={styles.field}>
      <ThemedText type="smallBold" themeColor="textSecondary">
        {label}
      </ThemedText>
      {value ? (
        <View style={styles.row}>
          <Host matchContents>
            <DatePicker
              selection={fromISODate(value, 12)}
              displayedComponents={['date']}
              onDateChange={(date) => onChange(toISODate(date))}
              modifiers={[datePickerStyle('compact'), labelsHidden()]}
            />
          </Host>
          {optional ? (
            <Button title="Clear" variant="plain" size="small" onPress={() => onChange(null)} />
          ) : null}
        </View>
      ) : (
        <View style={styles.row}>
          <Button
            title="Add date"
            variant="secondary"
            size="small"
            onPress={() => onChange(today())}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
});
