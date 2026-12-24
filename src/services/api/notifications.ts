import { Platform } from 'react-native';
import { apiFetch } from '@/services/api/client';
import { deviceName, PAGE_SIZE, PORTAL } from '@/constants/config';

export type InboxNotification = {
  id: number;
  title: string;
  body?: string | null;
  category?: string;
  group?: string;
  priority?: string;
  reference?: string | null;
  actions?: unknown[];
  data?: Record<string, unknown> | null;
  created_at: string;
  read?: boolean;
};

type InboxEnvelope<T> = {
  data?: T;
  pagination?: {
    current_page?: number;
    next_page?: number | null;
    previous_page?: number | null;
    total_pages?: number;
    per_page?: number;
    total_entries?: number;
  };
};

export async function fetchInboxNotifications(args?: {
  page?: number;
  limit?: number;
  unread?: boolean;
  signal?: AbortSignal;
}) {
  return apiFetch<InboxEnvelope<InboxNotification[]>>(`/v1/${PORTAL}/notifications`, {
    query: {
      page: args?.page ?? 1,
      limit: args?.limit ?? PAGE_SIZE,
      unread: args?.unread ? 1 : undefined,
    },
    signal: args?.signal,
  });
}

export async function fetchUnreadNotificationCount(signal?: AbortSignal) {
  const payload = await fetchInboxNotifications({ unread: true, limit: 1, signal });
  return payload.pagination?.total_entries ?? 0;
}

export async function ackNotification(id: number | string) {
  await apiFetch<void>(`/v1/${PORTAL}/notifications/${id}/ack`, { method: 'POST' });
}

export async function markAllInboxNotificationsRead() {
  await apiFetch<void>(`/v1/${PORTAL}/notifications/read_all`, { method: 'POST' });
}

export async function registerExpoPushSubscription(token: string) {
  return apiFetch<{ data: { id: number; endpoint: string } }>(
    `/v1/${PORTAL}/notifications/subscriptions`,
    {
      method: 'POST',
      body: {
        endpoint: token,
        p256dh_key: 'expo',
        auth_key: 'expo',
        device_label: `${deviceName}/${Platform.OS}`,
      },
    },
  );
}

export async function unregisterExpoPushSubscription(token: string) {
  await apiFetch<void>(`/v1/${PORTAL}/notifications/subscriptions`, {
    method: 'DELETE',
    query: { endpoint: token },
  });
}
