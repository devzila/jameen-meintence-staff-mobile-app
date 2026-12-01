import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { DeclineReasonSheet } from './DeclineReasonSheet';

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

it('requires a decline reason and submits the selected Busy / skill / duty choice', async () => {
  const onConfirm = jest.fn();
  const props = { open: true, busy: false, onCancel: jest.fn(), onConfirm };
  const view = await render(<DeclineReasonSheet {...props} />);
  const decline = view.getByRole('button', { name: 'Decline assignment' });
  await fireEvent.press(decline);
  expect(onConfirm).not.toHaveBeenCalled();
  await fireEvent.press(view.getByText('Busy'));
  await fireEvent.press(decline);
  expect(onConfirm).toHaveBeenLastCalledWith('busy');
  await view.rerender(<DeclineReasonSheet {...props} open={false} />);
  await view.rerender(<DeclineReasonSheet {...props} />);
  onConfirm.mockClear();
  await fireEvent.press(view.getByRole('button', { name: 'Decline assignment' }));
  expect(onConfirm).not.toHaveBeenCalled();
  await fireEvent.press(view.getByText('Not my skill'));
  await fireEvent.press(view.getByRole('button', { name: 'Decline assignment' }));
  expect(onConfirm).toHaveBeenCalledWith('not_my_skill');
});
