import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { ErrorState } from '@/components/ui/ErrorState';
import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/theme';
import { pickNextRoute, useAuth } from '@/store/auth';
import { useOrg } from '@/store/org';
import { useStoresHydrated } from '@/store/hydration';
import { readTaskLinkParams, taskRoute } from '@/lib/taskLink';
import { trackTaskViewLinkOpened } from '@/lib/taskLinkAnalytics';
import { rememberPendingTaskLink } from '@/store/pendingTaskLink';

export default function TaskLinkScreen() {
  const { t } = useTranslation();
  const hydrated = useStoresHydrated();
  const params = useLocalSearchParams<{
    id?: string;
    'company-slug'?: string;
    source?: string;
  }>();
  const link = readTaskLinkParams(params);
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  const accessToken = useAuth((s) => s.accessToken);
  const refreshToken = useAuth((s) => s.refreshToken);
  const resolveCompany = useOrg((s) => s.resolveCompany);

  useEffect(() => {
    if (!hydrated) return;
    if (!link) {
      trackTaskViewLinkOpened({
        taskId: typeof params.id === 'string' ? params.id : null,
        source: 'unknown',
        appState: 'open',
        result: 'failure',
        reason: 'invalid_id',
      });
      return;
    }

    let cancelled = false;
    void (async () => {
      await rememberPendingTaskLink(link);
      if (cancelled) return;

      const signedIn = isAuthenticated && Boolean(accessToken) && Boolean(refreshToken);
      if (!signedIn && link.companySlug) {
        try {
          await resolveCompany(link.companySlug);
        } catch {
          /* login flow can still ask for the company */
        }
      }
      if (cancelled) return;

      if (signedIn) {
        trackTaskViewLinkOpened({
          taskId: link.requestId,
          source: link.source,
          appState: 'open',
          result: 'success',
        });
        router.replace(taskRoute(link.requestId));
        return;
      }

      trackTaskViewLinkOpened({
        taskId: link.requestId,
        source: link.source,
        appState: 'open',
        result: 'success',
        reason: 'login_required',
      });
      router.replace(pickNextRoute());
    })();

    return () => {
      cancelled = true;
    };
  }, [
    hydrated,
    link,
    params.id,
    isAuthenticated,
    accessToken,
    refreshToken,
    resolveCompany,
  ]);

  if (hydrated && !link) {
    return (
      <Screen
        footer={<Button label={t('common.goBack')} onPress={() => router.replace(pickNextRoute())} />}
      >
        <ErrorState message={t('requestDetail.invalidLink')} />
      </Screen>
    );
  }

  return (
    <View style={styles.root}>
      <ActivityIndicator color={colors.brand500} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceMuted },
});
