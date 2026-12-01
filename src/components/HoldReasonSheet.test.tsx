import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { HoldReasonSheet } from './HoldReasonSheet';

jest.mock('@/lib/fonts', () => ({ useAppFonts: () => ({}) }));
jest.mock('@/components/ui/Sheet', () => ({
  Sheet: ({
    open,
    children,
    footer,
  }: {
    open: boolean;
    children: React.ReactNode;
    footer: React.ReactNode;
  }) =>
    open
      ? require('react').createElement(require('react-native').View, null, children, footer)
      : null,
}));
jest.setTimeout(15000);

it('requires a choice and submits the selected approval/linked reason through the existing sheet', async () => {
  const onConfirm = jest.fn();
  const props = { open: true, busy: false, onCancel: jest.fn(), onConfirm };
  const view = await render(<HoldReasonSheet {...props} />);
  const hold = view.getByRole('button', { name: 'Put on hold' });
  await fireEvent.press(hold);
  expect(onConfirm).not.toHaveBeenCalled();
  await fireEvent.press(view.getByText('Awaiting approval'));
  await fireEvent.press(hold);
  expect(onConfirm).toHaveBeenLastCalledWith('awaiting_approval');
  await view.rerender(<HoldReasonSheet {...props} open={false} />);
  await view.rerender(<HoldReasonSheet {...props} />);
  onConfirm.mockClear();
  await fireEvent.press(view.getByRole('button', { name: 'Put on hold' }));
  expect(onConfirm).not.toHaveBeenCalled();
  await fireEvent.press(view.getByText('Awaiting linked ticket'));
  await fireEvent.press(view.getByRole('button', { name: 'Put on hold' }));
  expect(onConfirm).toHaveBeenCalledWith('awaiting_linked_ticket');
});
