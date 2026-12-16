// Import only local notification APIs: the package barrel also starts remote
// push registration, which requires Keychain even when no push token is used.
export {
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-notifications/build/NotificationPermissions';
export { scheduleNotificationAsync } from 'expo-notifications/build/scheduleNotificationAsync';
export {
  addNotificationResponseReceivedListener,
  getLastNotificationResponseAsync,
  clearLastNotificationResponseAsync,
} from 'expo-notifications/build/NotificationsEmitter';
export { setNotificationChannelAsync } from 'expo-notifications/build/setNotificationChannelAsync';
export { AndroidImportance } from 'expo-notifications/build/NotificationChannelManager.types';
export type { NotificationResponse } from 'expo-notifications/build/Notifications.types';
