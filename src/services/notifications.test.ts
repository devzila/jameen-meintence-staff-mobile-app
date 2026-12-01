import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { ackNotification } from './api/notifications';
import { registerNotificationNavigation } from './notifications';

jest.mock('expo', () => ({ isRunningInExpoGo: () => false }));
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('./api/notifications', () => ({
  ackNotification: jest.fn(async () => {}),
  registerExpoPushSubscription: jest.fn(),
  unregisterExpoPushSubscription: jest.fn(),
}));
const notice = {
  request: {
    content: { data: { notification_id: 12, entity_type: 'Maintenance::Request', entity_id: 7 } },
  },
};
beforeEach(() => {
  jest.clearAllMocks();
  (Notifications.getLastNotificationResponseAsync as jest.Mock).mockReset().mockResolvedValue(null);
});

it('refreshes receipt without navigating or acknowledging; taps refresh and navigate', async () => {
  const refresh = jest.fn();
  const cleanup = registerNotificationNavigation(refresh);
  const receive = (Notifications.addNotificationReceivedListener as jest.Mock).mock.calls[0][0];
  receive(notice);
  expect(refresh).toHaveBeenCalledWith(notice.request.content.data);
  expect(router.push).not.toHaveBeenCalled();
  expect(ackNotification).not.toHaveBeenCalled();
  const tap = (Notifications.addNotificationResponseReceivedListener as jest.Mock).mock.calls[0][0];
  tap({ notification: notice });
  expect(refresh).toHaveBeenCalledTimes(2);
  expect(router.push).toHaveBeenCalledWith('/requests/7');
  expect(ackNotification).toHaveBeenCalledWith(12);
  cleanup();
  expect(
    (Notifications.addNotificationReceivedListener as jest.Mock).mock.results[0].value.remove,
  ).toHaveBeenCalled();
  expect(
    (Notifications.addNotificationResponseReceivedListener as jest.Mock).mock.results[0].value
      .remove,
  ).toHaveBeenCalled();
  refresh.mockClear();
  receive(notice);
  tap({ notification: notice });
  expect(refresh).not.toHaveBeenCalled();
});

it('handles cold-start taps but ignores a deferred response after cleanup', async () => {
  (Notifications.getLastNotificationResponseAsync as jest.Mock).mockResolvedValueOnce({
    notification: notice,
  });
  const refresh = jest.fn();
  const cleanup = registerNotificationNavigation(refresh);
  await Promise.resolve();
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(router.push).toHaveBeenCalledWith('/requests/7');
  cleanup();
  jest.clearAllMocks();
  let finish!: (value: unknown) => void;
  (Notifications.getLastNotificationResponseAsync as jest.Mock).mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const stop = registerNotificationNavigation(refresh);
  stop();
  finish({ notification: notice });
  await Promise.resolve();
  expect(refresh).not.toHaveBeenCalled();
  expect(router.push).not.toHaveBeenCalled();
  expect(ackNotification).not.toHaveBeenCalled();
});
