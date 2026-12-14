/**
 * The root layout wraps every screen. It opens the database, applies light or
 * dark colors, and declares the screens that slide in over the tabs.
 */

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { migrate } from '@/db/schema';
import { configureNotifications } from '@/lib/notifications';

configureNotifications();

const lightTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: Colors.light.tint, background: Colors.light.background },
};
const darkTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, primary: Colors.dark.tint, background: Colors.dark.background },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SQLiteProvider databaseName="homebase.db" onInit={migrate}>
      <ThemeProvider value={colorScheme === 'dark' ? darkTheme : lightTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="item/[id]/index" options={{ title: '', headerBackTitle: 'Back' }} />
          <Stack.Screen
            name="item/new"
            options={{ presentation: 'modal', title: 'New Item' }}
          />
          <Stack.Screen
            name="item/[id]/edit"
            options={{ presentation: 'modal', title: 'Edit Item' }}
          />
          <Stack.Screen
            name="reminder/new"
            options={{ presentation: 'modal', title: 'New Reminder' }}
          />
          <Stack.Screen
            name="reminder/[id]"
            options={{ presentation: 'modal', title: 'Edit Reminder' }}
          />
        </Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
