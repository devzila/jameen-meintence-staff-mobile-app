import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { useAuth } from '@/store/auth';
import { useStoresHydrated } from '@/store/hydration';
import { SafeRedirect } from '@/components/SafeRedirect';
import { taskRoute } from '@/lib/taskLink';
import { loadPendingTaskLink } from '@/store/pendingTaskLink';

const AUTH_STACK_OPTIONS = { headerShown: false } as const;

function SignedInRedirect() {
  const [href, setHref] = useState<'/home' | `/requests/${string}` | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadPendingTaskLink().then((pending) => {
      if (!cancelled) setHref(pending ? taskRoute(pending.requestId) : '/home');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!href) return null;
  return <SafeRedirect href={href} />;
}

export default function AuthLayout() {
  const hydrated = useStoresHydrated();
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  const accessToken = useAuth((s) => s.accessToken);
  const refreshToken = useAuth((s) => s.refreshToken);

  if (!hydrated) return null;
  if (isAuthenticated && accessToken && refreshToken) {
    return <SignedInRedirect />;
  }

  return <Stack screenOptions={AUTH_STACK_OPTIONS} />;
}
