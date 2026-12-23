import * as Notifications from 'expo-notifications';
import { registerExpoPushSubscription } from '@/services/api/notifications';
import { savePushToken } from '@/services/secureStorage';
import { usePushAlerts } from '@/store/pushAlerts';
import { syncDevicePushSubscription, turnOnJobAlerts } from '@/services/notifications';

jest.mock('expo', () => ({
  isRunningInExpoGo: () => false,
}));

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: { extra: { eas: { projectId: 'project-1' } } },
    easConfig: { projectId: 'project-1' },
  },
}));

jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
}));

jest.mock('@/services/api/notifications', () => ({
  ackNotification: jest.fn(),
  registerExpoPushSubscription: jest.fn(async () => ({ data: { id: 1, endpoint: 'token' } })),
  unregisterExpoPushSubscription: jest.fn(),
}));

jest.mock('@/services/secureStorage', () => ({
  getPushToken: jest.fn(async () => null),
  savePushToken: jest.fn(async () => undefined),
}));

const getPermissionsAsync = Notifications.getPermissionsAsync as jest.Mock;
const requestPermissionsAsync = Notifications.requestPermissionsAsync as jest.Mock;
const getExpoPushTokenAsync = Notifications.getExpoPushTokenAsync as jest.Mock;
const register = registerExpoPushSubscription as jest.Mock;
const saveToken = savePushToken as jest.Mock;

describe('turnOnJobAlerts', () => {
  beforeEach(() => {
    usePushAlerts.getState().setStatus('unknown');
    getPermissionsAsync.mockReset();
    requestPermissionsAsync.mockReset();
    getExpoPushTokenAsync.mockReset();
    register.mockClear();
    saveToken.mockClear();
    getPermissionsAsync.mockResolvedValue({ status: 'granted', canAskAgain: true });
    requestPermissionsAsync.mockResolvedValue({ status: 'granted', canAskAgain: true });
    getExpoPushTokenAsync.mockResolvedValue({ data: 'ExponentPushToken[test]' });
    register.mockResolvedValue({ data: { id: 1, endpoint: 'ExponentPushToken[test]' } });
  });

  it('turns alerts on when the phone can register', async () => {
    await expect(turnOnJobAlerts()).resolves.toBe('on');
    expect(usePushAlerts.getState().status).toBe('on');
    expect(getExpoPushTokenAsync).toHaveBeenCalledWith({ projectId: 'project-1' });
    expect(saveToken).toHaveBeenCalledWith('ExponentPushToken[test]');
    expect(register).toHaveBeenCalledWith('ExponentPushToken[test]');
  });

  it('reports failure when permission is allowed but the phone cannot register', async () => {
    getExpoPushTokenAsync.mockRejectedValue(new Error('FirebaseApp is not initialized'));

    await expect(turnOnJobAlerts()).resolves.toBe('failed');
    expect(usePushAlerts.getState().status).toBe('off');
    expect(register).not.toHaveBeenCalled();
  });

  it('opens settings when the phone will not ask for permission again', async () => {
    const { Linking } = require('react-native') as typeof import('react-native');
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
    getPermissionsAsync.mockResolvedValue({ status: 'denied', canAskAgain: false });

    await expect(turnOnJobAlerts()).resolves.toBe('needs-settings');
    expect(openSettings).toHaveBeenCalled();
    expect(requestPermissionsAsync).not.toHaveBeenCalled();
    openSettings.mockRestore();
  });

  it('keeps background sync quiet when registration fails', async () => {
    getExpoPushTokenAsync.mockRejectedValue(new Error('offline'));
    await expect(syncDevicePushSubscription(false)).resolves.toBe('off');
    expect(usePushAlerts.getState().status).toBe('off');
  });
});
