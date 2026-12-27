import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { ReminderForm } from '@/components/reminder-form';
import { deleteReminder, getReminder, updateReminder } from '@/db/reminders';
import { useFocusQuery } from '@/hooks/use-focus-query';
import { confirmDelete } from '@/lib/confirm';

export default function EditReminderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const reminderId = Number(id);
  const db = useSQLiteContext();
  const { data: reminder } = useFocusQuery((db) => getReminder(db, reminderId));

  if (!reminder) return null;

  return (
    <ReminderForm
      initial={reminder}
      submitLabel="Save"
      onSubmit={async (input) => {
        await updateReminder(db, reminderId, input);
        router.back();
      }}
      onDelete={() =>
        confirmDelete(`"${reminder.title}"`, 'Its history will be deleted too.', async () => {
          await deleteReminder(db, reminderId);
          router.back();
        })
      }
    />
  );
}
