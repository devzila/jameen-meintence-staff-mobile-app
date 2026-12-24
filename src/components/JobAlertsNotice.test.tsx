import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { JobAlertsNotice } from './JobAlertsNotice';
import { turnOnJobAlerts } from '@/services/notifications';
import { usePushAlerts } from '@/store/pushAlerts';

jest.mock('@/lib/fonts', () => ({
  useAppFonts: () => ({ sansMedium: 'sans', sansSemibold: 'sans' }),
}));

jest.mock('@/services/notifications', () => ({
  turnOnJobAlerts: jest.fn(),
}));

const turnOn = turnOnJobAlerts as jest.Mock;

describe('JobAlertsNotice', () => {
  beforeEach(() => {
    turnOn.mockReset();
    usePushAlerts.getState().setStatus('off');
  });

  it('shows why Turn on did not enable alerts', async () => {
    turnOn.mockResolvedValue('failed');
    const screen = await render(<JobAlertsNotice />);

    await fireEvent.press(screen.getByRole('button', { name: 'Turn on' }));

    await waitFor(() => {
      expect(screen.getByText('Could not turn on job alerts on this phone.')).toBeTruthy();
    });
  });

  it('hides the banner after alerts turn on', async () => {
    turnOn.mockImplementation(async () => {
      usePushAlerts.getState().setStatus('on');
      return 'on';
    });
    const screen = await render(<JobAlertsNotice />);

    await fireEvent.press(screen.getByRole('button', { name: 'Turn on' }));

    await waitFor(() => {
      expect(screen.queryByText('Phone alerts are off. Job notifications still show in the app.')).toBeNull();
    });
  });
});
