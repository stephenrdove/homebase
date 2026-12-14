/**
 * Home: overdue and upcoming reminders, soonest first.
 */

import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { ScrollView, StyleSheet } from 'react-native';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { ReminderRow } from '@/components/reminder-row';
import { Section } from '@/components/section';
import { Spacing } from '@/constants/theme';
import { countItems } from '@/db/items';
import { listUpcoming, markDone, type UpcomingReminder } from '@/db/reminders';
import { useFocusQuery } from '@/hooks/use-focus-query';
import { confirmMarkDone } from '@/lib/confirm';
import { daysBetween, today } from '@/lib/dates';

const SOON_DAYS = 30;

export default function HomeScreen() {
  const db = useSQLiteContext();
  const { data, reload } = useFocusQuery(async (db) => ({
    reminders: await listUpcoming(db),
    itemCount: await countItems(db),
  }));

  if (!data) return null;

  const now = today();
  const overdue: UpcomingReminder[] = [];
  const soon: UpcomingReminder[] = [];
  const later: UpcomingReminder[] = [];
  for (const reminder of data.reminders) {
    const days = daysBetween(now, reminder.nextDueOn);
    if (days < 0) overdue.push(reminder);
    else if (days <= SOON_DAYS) soon.push(reminder);
    else later.push(reminder);
  }

  function renderRows(reminders: UpcomingReminder[]) {
    return reminders.map((reminder) => (
      <ReminderRow
        key={reminder.id}
        title={reminder.title}
        subtitle={reminder.itemName}
        intervalDays={reminder.intervalDays}
        nextDueOn={reminder.nextDueOn}
        onPress={() =>
          router.push({ pathname: '/item/[id]', params: { id: String(reminder.itemId) } })
        }
        onDone={() =>
          confirmMarkDone(reminder.title, async () => {
            await markDone(db, reminder.id);
            await reload();
          })
        }
      />
    ));
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}>
      {data.itemCount === 0 ? (
        <EmptyState
          title="Welcome to HomeBase"
          message="Start with something that needs regular care, like your furnace."
          action={<Button title="Add your first item" onPress={() => router.push('/item/new')} />}
        />
      ) : data.reminders.length === 0 ? (
        <EmptyState
          title="Nothing due"
          message="Open an item and add a reminder, like replacing the furnace filter every 90 days."
          action={
            <Button
              title="Go to items"
              variant="secondary"
              onPress={() => router.navigate('/items')}
            />
          }
        />
      ) : (
        <>
          {overdue.length > 0 ? <Section title="Overdue">{renderRows(overdue)}</Section> : null}
          {soon.length > 0 ? (
            <Section title={`Next ${SOON_DAYS} days`}>{renderRows(soon)}</Section>
          ) : null}
          {later.length > 0 ? <Section title="Later">{renderRows(later)}</Section> : null}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
  },
});
