import { Linking, Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { appName } from '@/constants/config';
import { requestRouteFromNotification } from '@/lib/routes';
import {
  ackNotification,
  registerExpoPushSubscription,
  unregisterExpoPushSubscription,
} from '@/services/api/notifications';
import { getPushToken, savePushToken } from '@/services/secureStorage';
import { usePushAlerts } from '@/store/pushAlerts';

const notificationsUnavailableInExpoGo = Platform.OS === 'android' && isRunningInExpoGo();

type NotificationsModule = typeof import('expo-notifications');

function loadNotifications(): NotificationsModule | null {
  if (notificationsUnavailableInExpoGo) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-notifications') as NotificationsModule;
  } catch {
    return null;
  }
}

const Notifications = loadNotifications();

if (Notifications) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

async function ensureAndroidChannel() {
  if (!Notifications || Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('default', {
    name: appName,
    importance: Notifications.AndroidImportance.MAX,
    sound: 'default',
    vibrationPattern: [0, 250, 250, 250],
    enableVibrate: true,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

function markPushAlerts(status: 'on' | 'off') {
  usePushAlerts.getState().setStatus(status);
  return status;
}

async function openSystemSettings() {
  try {
    await Linking.openSettings();
  } catch {
    /* settings are unavailable on this device */
  }
}

/** Registers this phone when alerts are allowed. Prompts only when `requestPermission` is set. */
export async function syncDevicePushSubscription(requestPermission = false): Promise<'on' | 'off'> {
  if (!Notifications) return markPushAlerts('off');
  await ensureAndroidChannel();
  let permission = await Notifications.getPermissionsAsync();
  if (permission.status !== 'granted' && requestPermission && permission.canAskAgain !== false) {
    permission = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: true, allowSound: true },
    });
  }
  if (permission.status !== 'granted') return markPushAlerts('off');

  try {
    const projectId =
      (Constants.expoConfig?.extra?.eas?.projectId as string | undefined) ??
      Constants.easConfig?.projectId ??
      undefined;
    const token = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    if (!token?.data) return markPushAlerts('off');
    await savePushToken(token.data);
    await registerExpoPushSubscription(token.data);
    return markPushAlerts('on');
  } catch {
    return markPushAlerts('off');
  }
}

export type JobAlertTurnOnResult = 'on' | 'needs-settings' | 'unavailable' | 'failed';

/** Asks for permission, or opens system settings when the phone will not ask again. */
export async function turnOnJobAlerts(): Promise<JobAlertTurnOnResult> {
  if (!Notifications) return 'unavailable';
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.status !== 'granted' && current.canAskAgain === false) {
      await openSystemSettings();
      return 'needs-settings';
    }
    const result = await syncDevicePushSubscription(true);
    if (result === 'on') return 'on';
    const after = await Notifications.getPermissionsAsync();
    if (after.status !== 'granted') {
      if (after.canAskAgain === false) {
        await openSystemSettings();
        return 'needs-settings';
      }
      return 'failed';
    }
    return 'failed';
  } catch {
    return 'failed';
  }
}

/** Best effort: deactivate this device's subscription before the session is cleared. */
export async function unregisterDevicePushSubscription(): Promise<void> {
  const token = await getPushToken().catch(() => null);
  if (!token) return;
  try {
    await unregisterExpoPushSubscription(token);
  } catch {
    /* the API drops dead tokens on its own */
  }
  await savePushToken(null).catch(() => {});
}

function openFromNotificationData(data: Record<string, unknown> | undefined) {
  const notificationId = data?.notification_id ?? data?.id;
  if (typeof notificationId === 'number' || typeof notificationId === 'string') {
    void ackNotification(notificationId).catch(() => {});
  }
  const route = requestRouteFromNotification(data);
  router.push(route ?? '/requests');
}

export function registerNotificationNavigation() {
  if (!Notifications) return () => {};
  void Notifications.getLastNotificationResponseAsync?.()
    .then(async (response) => {
      if (!response) return;
      const data = response.notification.request.content.data as
        Record<string, unknown> | undefined;
      openFromNotificationData(data);
      await Notifications.clearLastNotificationResponseAsync?.();
    })
    .catch(() => {});
  const response = Notifications.addNotificationResponseReceivedListener((res) => {
    const data = res.notification.request.content.data as Record<string, unknown> | undefined;
    openFromNotificationData(data);
  });
  return () => {
    response.remove();
  };
}
