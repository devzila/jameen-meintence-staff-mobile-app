import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import NotificationsScreen from '@/app/(staff)/notifications';
import {
  useInboxNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useUnreadNotificationCount,
} from '@/features/notifications/hooks';

const mockPush = jest.fn();
const mockMarkRead = jest.fn(async () => undefined);
const mockMarkAll = jest.fn(async () => undefined);

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    canGoBack: () => true,
    back: jest.fn(),
  },
}));

jest.mock('@/lib/fonts', () => ({
  useAppFonts: () => ({ sans: 'sans', sansMedium: 'sans', sansSemibold: 'sans', display: 'sans' }),
}));

jest.mock('@/components/TopBar', () => ({
  TopBar: ({ title, right }: { title: string; right?: React.ReactNode }) => {
    const { Text, View } = require('react-native');
    return (
      <View>
        <Text>{title}</Text>
        {right}
      </View>
    );
  },
}));

jest.mock('@/features/notifications/hooks', () => ({
  useInboxNotifications: jest.fn(),
  useUnreadNotificationCount: jest.fn(),
  useMarkNotificationRead: jest.fn(),
  useMarkAllNotificationsRead: jest.fn(),
}));

const inbox = useInboxNotifications as jest.Mock;
const unread = useUnreadNotificationCount as jest.Mock;
const markReadHook = useMarkNotificationRead as jest.Mock;
const markAllHook = useMarkAllNotificationsRead as jest.Mock;

const item = {
  id: 11,
  title: 'Maintenance request assigned',
  body: 'Leaky Faucet',
  created_at: '2026-12-24T10:00:00Z',
  read: false,
  data: { url: '/maintenance/requests/44', entity_type: 'Maintenance::Request', entity_id: 44 },
};

describe('NotificationsScreen', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockMarkRead.mockClear();
    mockMarkAll.mockClear();
    inbox.mockReturnValue({
      data: [item],
      isLoading: false,
      error: null,
      refetch: jest.fn(),
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: jest.fn(),
    });
    unread.mockReturnValue({ data: 1, refetch: jest.fn() });
    markReadHook.mockReturnValue({ mutateAsync: mockMarkRead, isPending: false });
    markAllHook.mockReturnValue({ mutateAsync: mockMarkAll, isPending: false });
  });

  it('lists job notifications and opens the related job after marking it read', async () => {
    const screen = await render(<NotificationsScreen />);
    expect(screen.getByText('Maintenance request assigned')).toBeTruthy();
    expect(screen.getByText('Leaky Faucet')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Maintenance request assigned' }));

    await waitFor(() => {
      expect(mockMarkRead).toHaveBeenCalledWith(11);
      expect(mockPush).toHaveBeenCalledWith('/requests/44');
    });
  });

  it('marks every notification read', async () => {
    const screen = await render(<NotificationsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Mark all read' }));
    await waitFor(() => {
      expect(mockMarkAll).toHaveBeenCalled();
    });
  });

  it('shows the empty inbox', async () => {
    inbox.mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: jest.fn(),
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: jest.fn(),
    });
    unread.mockReturnValue({ data: 0, refetch: jest.fn() });
    const screen = await render(<NotificationsScreen />);
    expect(screen.getByText('No notifications yet')).toBeTruthy();
  });
});
