/**
 * Item detail: its fields, reminders (with "Done"), and history.
 */

import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { ReminderRow } from '@/components/reminder-row';
import { Row, Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { deleteItem, getItem } from '@/db/items';
import {
  deleteHistoryEntry,
  listHistoryForItem,
  listRemindersForItem,
  markDone,
} from '@/db/reminders';
import { useFocusQuery } from '@/hooks/use-focus-query';
import { useTheme } from '@/hooks/use-theme';
import { DETAIL_FIELDS, SUGGESTED_REMINDER } from '@/lib/categories';
import { confirmDelete, confirmMarkDone } from '@/lib/confirm';
import { daysBetween, formatDate, today } from '@/lib/dates';

export default function ItemDetailScreen() {
  // Route params always arrive as strings: "/item/3" gives { id: '3' }.
  const { id } = useLocalSearchParams<{ id: string }>();
  const itemId = Number(id);
  const db = useSQLiteContext();
  const theme = useTheme();

  const { data, reload } = useFocusQuery(async (db) => ({
    item: await getItem(db, itemId),
    reminders: await listRemindersForItem(db, itemId),
    history: await listHistoryForItem(db, itemId),
  }));

  if (!data) return null;
  const { item, reminders, history } = data;

  if (!item) {
    return <EmptyState title="Item not found" message="It may have been deleted." />;
  }

  const suggestion = SUGGESTED_REMINDER[item.category];
  const detailRows = DETAIL_FIELDS[item.category]
    .filter((field) => item.details[field.key])
    .map((field) => <Row key={field.key} label={field.label} value={item.details[field.key]} />);

  function onDelete() {
    confirmDelete(
      `"${item!.name}"`,
      'Its reminders and history will be deleted too.',
      async () => {
        await deleteItem(db, itemId);
        router.back();
      },
    );
  }

  return (
    <>
      {/* Screens can set their own header options, here the title and an Edit button. */}
      <Stack.Screen
        options={{
          title: item.name,
          headerRight: () => (
            <Button
              title="Edit"
              variant="plain"
              size="small"
              onPress={() =>
                router.push({ pathname: '/item/[id]/edit', params: { id: String(itemId) } })
              }
            />
          ),
        }}
      />
      <ScrollView
        style={{ backgroundColor: theme.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}>
        <Section title="Details">
          <Row label="Category" value={item.category} />
          {detailRows}
          {item.brand ? <Row label="Brand" value={item.brand} /> : null}
          {item.model ? <Row label="Model" value={item.model} /> : null}
          {item.installedOn ? (
            <Row
              label={item.category === 'Paint' ? 'Painted on' : 'Installed on'}
              value={formatDate(item.installedOn)}
            />
          ) : null}
        </Section>

        {item.notes ? (
          <Section title="Notes">
            <ThemedText style={styles.notes} selectable>
              {item.notes}
            </ThemedText>
          </Section>
        ) : null}

        <Section title="Reminders">
          {reminders.map((reminder) => (
            <ReminderRow
              key={reminder.id}
              title={reminder.title}
              intervalDays={reminder.intervalDays}
              nextDueOn={reminder.nextDueOn}
              onPress={() =>
                router.push({ pathname: '/reminder/[id]', params: { id: String(reminder.id) } })
              }
              onDone={() =>
                confirmMarkDone(reminder.title, async () => {
                  await markDone(db, reminder.id);
                  await reload();
                })
              }
            />
          ))}
          {reminders.length === 0 && suggestion ? (
            <View style={styles.padded}>
              <Button
                title={`Add "${suggestion.title}" every ${suggestion.intervalDays} days`}
                onPress={() =>
                  router.push({
                    pathname: '/reminder/new',
                    params: {
                      itemId: String(itemId),
                      title: suggestion.title,
                      intervalDays: String(suggestion.intervalDays),
                    },
                  })
                }
              />
            </View>
          ) : null}
          <View style={styles.padded}>
            <Button
              title="Add reminder"
              variant={reminders.length === 0 && suggestion ? 'plain' : 'secondary'}
              onPress={() =>
                router.push({ pathname: '/reminder/new', params: { itemId: String(itemId) } })
              }
            />
          </View>
        </Section>

        <Section
          title="History"
          footer={history.length > 0 ? 'Long-press an entry to delete it.' : undefined}>
          {history.length === 0 ? (
            <ThemedText themeColor="textSecondary" style={styles.notes}>
              Nothing done yet. Tap “Done” on a reminder to record it here.
            </ThemedText>
          ) : (
            history.map((entry) => {
              const ago = daysBetween(entry.doneOn, today());
              return (
                <Pressable
                  key={entry.id}
                  onLongPress={() =>
                    confirmDelete('this entry', 'The reminder\'s due date won\'t change.', async () => {
                      await deleteHistoryEntry(db, entry.id);
                      await reload();
                    })
                  }>
                  <Row
                    label={entry.reminderTitle}
                    value={`${formatDate(entry.doneOn)}${ago > 0 ? ` (${ago}d ago)` : ' (today)'}`}
                  />
                </Pressable>
              );
            })
          )}
        </Section>

        <Button title="Delete item" variant="danger" onPress={onDelete} />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
    paddingBottom: Spacing.six,
  },
  notes: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three - 4,
  },
  padded: {
    padding: Spacing.two,
  },
});
