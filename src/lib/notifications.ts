/**
 * Local (on-device) notifications for reminders. Nothing is sent to a server.
 *
 * Each reminder has at most one scheduled notification, for its next due date.
 * Its id is stored in `reminders.notification_id` so it can be cancelled when the
 * reminder is marked done, edited, or deleted.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { fromISODate, type ISODate } from '@/lib/dates';

/** The hour of the due date at which the alert fires (9 am local time). */
const NOTIFY_HOUR = 9;

const supported = Platform.OS === 'ios' || Platform.OS === 'android';

/** Show alerts even while the app is open. Call once at startup. */
export function configureNotifications() {
  if (!supported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Ask for permission the first time it's needed. Returns whether alerts are allowed. */
async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/**
 * Schedule an alert for the morning of `dueOn`.
 * Returns the notification id, or null if nothing was scheduled (the date has
 * passed, permission was denied, or the platform doesn't support it).
 */
export async function scheduleReminderNotification(opts: {
  itemName: string;
  title: string;
  dueOn: ISODate;
}): Promise<string | null> {
  if (!supported) return null;

  const fireAt = fromISODate(opts.dueOn, NOTIFY_HOUR);
  if (fireAt.getTime() <= Date.now()) return null;

  try {
    if (!(await ensurePermission())) return null;
    return await Notifications.scheduleNotificationAsync({
      content: {
        title: `${opts.itemName}: ${opts.title}`,
        body: 'Due today. Open HomeBase to mark it done.',
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fireAt },
    });
  } catch (error) {
    console.warn('Could not schedule notification', error);
    return null;
  }
}

export async function cancelNotification(id: string | null | undefined) {
  if (!supported || !id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch (error) {
    console.warn('Could not cancel notification', error);
  }
}
