import { router, Stack } from 'expo-router';

import { Button } from '@/components/button';

export default function ItemsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: 'Items',
          headerLargeTitleEnabled: true,
          headerRight: () => (
            <Button title="Add" variant="plain" size="small" onPress={() => router.push('/item/new')} />
          ),
        }}
      />
    </Stack>
  );
}
