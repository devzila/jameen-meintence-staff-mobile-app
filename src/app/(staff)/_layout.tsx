import { useEffect } from 'react';
import { AppState } from 'react-native';
import { Stack } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { pickNextRoute, useAuth } from '@/store/auth';
import { hydrateSessionProfile } from '@/features/authentication/session';
import {
  registerNotificationNavigation,
  syncDevicePushSubscription,
} from '@/services/notifications';
import { usePushAlerts } from '@/store/pushAlerts';
import { useStoresHydrated } from '@/store/hydration';
import { SafeRedirect } from '@/components/SafeRedirect';

const STAFF_STACK_OPTIONS = { headerShown: false } as const;

export default function StaffLayout() {
  const hydrated = useStoresHydrated();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  const accessToken = useAuth((s) => s.accessToken);
  const refreshToken = useAuth((s) => s.refreshToken);
  const signedIn = isAuthenticated && Boolean(accessToken);

  useEffect(() => {
    if (!signedIn) {
      queryClient.clear();
      usePushAlerts.getState().setStatus('unknown');
      return;
    }
    void hydrateSessionProfile();
    void syncDevicePushSubscription(true);
    void queryClient.invalidateQueries({ queryKey: ['notifications'] });
    const stopNavigation = registerNotificationNavigation();
    const appState = AppState.addEventListener('change', (next) => {
      if (next === 'active') {
        void syncDevicePushSubscription(false);
        void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      }
    });
    return () => {
      stopNavigation();
      appState.remove();
    };
  }, [signedIn, queryClient]);

  if (!hydrated) return null;
  if (!isAuthenticated || !accessToken || !refreshToken) {
    return <SafeRedirect href={pickNextRoute()} />;
  }

  return <Stack screenOptions={STAFF_STACK_OPTIONS} />;
}
