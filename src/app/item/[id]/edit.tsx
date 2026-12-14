import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { ItemForm } from '@/components/item-form';
import { getItem, updateItem } from '@/db/items';
import { rescheduleItemReminders } from '@/db/reminders';
import { useFocusQuery } from '@/hooks/use-focus-query';

export default function EditItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const itemId = Number(id);
  const db = useSQLiteContext();
  const { data: item } = useFocusQuery((db) => getItem(db, itemId));

  // Wait for the item to load so the form starts with its values.
  if (!item) return null;

  const { id: _id, ...initial } = item;

  return (
    <ItemForm
      initial={initial}
      submitLabel="Save"
      onSubmit={async (input) => {
        await updateItem(db, itemId, input);
        // Alerts include the item's name, so refresh them in case it changed.
        await rescheduleItemReminders(db, itemId);
        router.back();
      }}
    />
  );
}
