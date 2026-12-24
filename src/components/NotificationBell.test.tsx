import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { NotificationBell } from './NotificationBell';
import { useUnreadNotificationCount } from '@/features/notifications/hooks';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('@/lib/fonts', () => ({
  useAppFonts: () => ({ sansSemibold: 'sans' }),
}));

jest.mock('@/features/notifications/hooks', () => ({
  useUnreadNotificationCount: jest.fn(),
}));

const unread = useUnreadNotificationCount as jest.Mock;

describe('NotificationBell', () => {
  beforeEach(() => {
    mockPush.mockReset();
    unread.mockReturnValue({ data: 0 });
  });

  it('opens the inbox even when there is no unread badge', async () => {
    const screen = await render(<NotificationBell />);
    await fireEvent.press(screen.getByRole('button', { name: 'Notifications' }));
    expect(mockPush).toHaveBeenCalledWith('/notifications');
    expect(screen.queryByText('0')).toBeNull();
  });

  it('shows the unread count on the bell', async () => {
    unread.mockReturnValue({ data: 3 });
    const screen = await render(<NotificationBell />);
    expect(screen.getByRole('button', { name: '3 unread notifications' })).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
  });
});
