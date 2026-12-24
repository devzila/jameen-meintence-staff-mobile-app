import { apiFetch } from '@/services/api/client';
import {
  ackNotification,
  fetchInboxNotifications,
  fetchUnreadNotificationCount,
  markAllInboxNotificationsRead,
  registerExpoPushSubscription,
} from '@/services/api/notifications';

jest.mock('@/services/api/client', () => ({
  apiFetch: jest.fn(),
}));

const apiFetchMock = apiFetch as jest.MockedFunction<typeof apiFetch>;
const base = '/v1/maintenance_staff/notifications';

describe('maintenance notifications api', () => {
  beforeEach(() => {
    apiFetchMock.mockReset();
    apiFetchMock.mockResolvedValue({ data: [], pagination: { total_entries: 2 } });
  });

  it('loads the technician inbox without a push subscription', async () => {
    await fetchInboxNotifications({ page: 2 });
    expect(apiFetchMock).toHaveBeenCalledWith(base, {
      query: { page: 2, limit: 10, unread: undefined },
      signal: undefined,
    });
  });

  it('reads the unread count from a one-row page', async () => {
    await expect(fetchUnreadNotificationCount()).resolves.toBe(2);
    expect(apiFetchMock).toHaveBeenCalledWith(base, {
      query: { page: 1, limit: 1, unread: 1 },
      signal: undefined,
    });
  });

  it('marks one notification and every notification read', async () => {
    apiFetchMock.mockResolvedValue(undefined);
    await ackNotification(9);
    await markAllInboxNotificationsRead();
    expect(apiFetchMock).toHaveBeenNthCalledWith(1, `${base}/9/ack`, { method: 'POST' });
    expect(apiFetchMock).toHaveBeenNthCalledWith(2, `${base}/read_all`, { method: 'POST' });
  });

  it('still registers an Expo push token', async () => {
    apiFetchMock.mockResolvedValue({ data: { id: 1, endpoint: 'ExponentPushToken[test]' } });
    await registerExpoPushSubscription('ExponentPushToken[test]');
    expect(apiFetchMock).toHaveBeenCalledWith(`${base}/subscriptions`, {
      method: 'POST',
      body: expect.objectContaining({
        endpoint: 'ExponentPushToken[test]',
        p256dh_key: 'expo',
        auth_key: 'expo',
      }),
    });
  });
});
