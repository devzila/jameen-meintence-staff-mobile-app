import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ackNotification,
  fetchInboxNotifications,
  fetchUnreadNotificationCount,
  markAllInboxNotificationsRead,
} from '@/services/api/notifications';
import { useAuth } from '@/store/auth';

export const notificationKeys = {
  all: ['notifications'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
  unread: () => [...notificationKeys.all, 'unread'] as const,
};

function useSignedIn() {
  return useAuth((s) => s.isAuthenticated && Boolean(s.accessToken));
}

export function useInboxNotifications() {
  const signedIn = useSignedIn();
  return useInfiniteQuery({
    queryKey: notificationKeys.list(),
    enabled: signedIn,
    staleTime: 15_000,
    refetchInterval: signedIn ? 60_000 : false,
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => fetchInboxNotifications({ page: pageParam, signal }),
    getNextPageParam: (last) => last.pagination?.next_page ?? undefined,
    select: (data) => data.pages.flatMap((page) => page.data ?? []),
  });
}

export function useUnreadNotificationCount() {
  const signedIn = useSignedIn();
  return useQuery({
    queryKey: notificationKeys.unread(),
    enabled: signedIn,
    staleTime: 15_000,
    refetchInterval: signedIn ? 60_000 : false,
    queryFn: ({ signal }) => fetchUnreadNotificationCount(signal),
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => ackNotification(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => markAllInboxNotificationsRead(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}
