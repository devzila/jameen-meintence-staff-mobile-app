import { create } from 'zustand';

export type PushAlertStatus = 'unknown' | 'on' | 'off';

type PushAlertState = {
  status: PushAlertStatus;
  setStatus: (status: PushAlertStatus) => void;
};

export const usePushAlerts = create<PushAlertState>((set) => ({
  status: 'unknown',
  setStatus: (status) => set((state) => (state.status === status ? state : { status })),
}));
