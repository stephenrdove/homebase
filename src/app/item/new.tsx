import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { ItemForm } from '@/components/item-form';
import { createItem } from '@/db/items';

export default function NewItemScreen() {
  const db = useSQLiteContext();

  return (
    <ItemForm
      submitLabel="Add item"
      onSubmit={async (input) => {
        const id = await createItem(db, input);
        // Swap this form for the new item's page, where reminders can be added.
        router.replace({ pathname: '/item/[id]', params: { id: String(id) } });
      }}
    />
  );
}
