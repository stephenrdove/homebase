import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { ReminderForm } from '@/components/reminder-form';
import { createReminder } from '@/db/reminders';
import { addDays, today } from '@/lib/dates';

export default function NewReminderScreen() {
  // `title` and `intervalDays` are optional presets, e.g. from "Add Replace filter".
  const params = useLocalSearchParams<{ itemId: string; title?: string; intervalDays?: string }>();
  const db = useSQLiteContext();
  const intervalDays = Number(params.intervalDays) || 90;

  return (
    <ReminderForm
      initial={{
        title: params.title ?? '',
        intervalDays,
        nextDueOn: addDays(today(), intervalDays),
      }}
      submitLabel="Add reminder"
      onSubmit={async (input) => {
        await createReminder(db, Number(params.itemId), input);
        router.back();
      }}
    />
  );
}
