import { useEffect, useState } from 'react';
import { AppSplash, SPLASH_HOLD_MS } from '@/components/AppSplash';
import { SafeRedirect } from '@/components/SafeRedirect';
import { pickNextRoute } from '@/store/auth';
import { useStoresHydrated } from '@/store/hydration';
import { taskRoute } from '@/lib/taskLink';
import { loadPendingTaskLink } from '@/store/pendingTaskLink';

export default function IndexScreen() {
  const hydrated = useStoresHydrated();
  const [ready, setReady] = useState(false);
  const [homeHref, setHomeHref] = useState<'/home' | `/requests/${string}` | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), SPLASH_HOLD_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated || !ready) return;
    if (pickNextRoute() !== '/home') return;
    let cancelled = false;
    void loadPendingTaskLink().then((pending) => {
      if (!cancelled) setHomeHref(pending ? taskRoute(pending.requestId) : '/home');
    });
    return () => {
      cancelled = true;
    };
  }, [hydrated, ready]);

  if (!hydrated || !ready) {
    return <AppSplash />;
  }

  const next = pickNextRoute();
  if (next !== '/home') {
    return <SafeRedirect href={next} />;
  }
  if (!homeHref) {
    return <AppSplash />;
  }

  return <SafeRedirect href={homeHref} />;
}
