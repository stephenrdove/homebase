/**
 * Native confirmation dialogs. `Alert.alert` shows the iOS system alert;
 * there's no HTML `confirm()` in React Native.
 */

import { Alert } from 'react-native';

export function confirmMarkDone(title: string, onConfirm: () => void) {
  Alert.alert(`Mark "${title}" done?`, 'This records today and schedules the next one.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Done', onPress: onConfirm },
  ]);
}

export function confirmDelete(what: string, message: string, onConfirm: () => void) {
  Alert.alert(`Delete ${what}?`, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}
