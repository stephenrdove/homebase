import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { daysBetween, dueLabel, formatDate, intervalLabel, type ISODate, today } from '@/lib/dates';

/**
 * One reminder: what's due, when, and a "Done" button.
 * `subtitle` is the item name on Home, or the repeat interval on Item detail.
 */
export function ReminderRow({
  title,
  subtitle,
  intervalDays,
  nextDueOn,
  onPress,
  onDone,
}: {
  title: string;
  subtitle?: string;
  intervalDays: number;
  nextDueOn: ISODate;
  onPress?: () => void;
  onDone: () => void;
}) {
  const theme = useTheme();
  const days = daysBetween(today(), nextDueOn);
  const dueColor = days < 0 ? theme.danger : days <= 7 ? theme.warning : theme.textSecondary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed && onPress && { backgroundColor: theme.backgroundSelected },
      ]}>
      <View style={styles.text}>
        <ThemedText type="headline">{title}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {subtitle ?? intervalLabel(intervalDays)}
        </ThemedText>
        <ThemedText type="smallBold" style={{ color: dueColor }}>
          {dueLabel(nextDueOn)} · {formatDate(nextDueOn)}
        </ThemedText>
      </View>
      <Button title="Done" size="small" onPress={onDone} accessibilityLabel={`Mark ${title} done`} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three - 4,
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
});
