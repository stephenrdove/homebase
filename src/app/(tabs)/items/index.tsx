/**
 * Items: everything in the house, grouped by category.
 */

import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { type Item, listItems } from '@/db/items';
import { useFocusQuery } from '@/hooks/use-focus-query';
import { useTheme } from '@/hooks/use-theme';
import { CATEGORIES } from '@/lib/categories';

export default function ItemsScreen() {
  const { data: items } = useFocusQuery(listItems);

  if (!items) return null;

  if (items.length === 0) {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <EmptyState
          title="No items yet"
          message="Add the furnace, the roof, a room's paint: anything you want to keep track of."
          action={<Button title="Add an item" onPress={() => router.push('/item/new')} />}
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      {CATEGORIES.map((category) => {
        const inCategory = items.filter((item) => item.category === category);
        if (inCategory.length === 0) return null;
        return (
          <Section key={category} title={category}>
            {inCategory.map((item) => (
              <ItemRow key={item.id} item={item} />
            ))}
          </Section>
        );
      })}
    </ScrollView>
  );
}

function ItemRow({ item }: { item: Item }) {
  const theme = useTheme();
  const subtitle = [item.brand, item.model, item.details.room, item.details.color]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/item/[id]', params: { id: String(item.id) } })}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: theme.backgroundSelected }]}>
      <View style={styles.rowText}>
        <ThemedText type="headline">{item.name}</ThemedText>
        {subtitle ? (
          <ThemedText type="small" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      <ThemedText themeColor="textSecondary">›</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three - 4,
    gap: Spacing.two,
  },
  rowText: {
    flex: 1,
    gap: Spacing.half,
  },
});
