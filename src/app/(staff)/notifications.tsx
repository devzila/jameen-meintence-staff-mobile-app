import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { TopBar } from '@/components/TopBar';
import { Screen } from '@/components/ui/Screen';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { colors, press, radii } from '@/constants/theme';
import { useAppFonts } from '@/lib/fonts';
import { requestRouteFromNotification } from '@/lib/routes';
import {
  useInboxNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useUnreadNotificationCount,
} from '@/features/notifications/hooks';
import type { InboxNotification } from '@/services/api/notifications';
import { formatRelative } from '@/utils/format';
import { toUserMessage } from '@/utils/errors';

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const fonts = useAppFonts();
  const inbox = useInboxNotifications();
  const unread = useUnreadNotificationCount();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const [refreshing, setRefreshing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const rows = inbox.data ?? [];
  const unreadCount = unread.data ?? 0;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([inbox.refetch(), unread.refetch()]);
    } finally {
      setRefreshing(false);
    }
  }, [inbox, unread]);

  const openNotification = useCallback(
    async (item: InboxNotification) => {
      setActionError(null);
      try {
        if (!item.read) await markRead.mutateAsync(item.id);
      } catch (err) {
        setActionError(toUserMessage(err, t('inbox.markFailed')));
      }
      const route = requestRouteFromNotification(item.data);
      if (route) router.push(route);
    },
    [markRead, t],
  );

  const onMarkAll = useCallback(async () => {
    setActionError(null);
    try {
      await markAll.mutateAsync();
    } catch (err) {
      setActionError(toUserMessage(err, t('inbox.markFailed')));
    }
  }, [markAll, t]);

  return (
    <View style={styles.root}>
      <TopBar
        title={t('inbox.title')}
        back
        right={
          unreadCount > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('inbox.markAllRead')}
              disabled={markAll.isPending}
              hitSlop={8}
              onPress={() => void onMarkAll()}
              style={({ pressed }) => [styles.markAll, pressed && { opacity: press.opacity }]}
            >
              <Text style={[styles.markAllText, { fontFamily: fonts.sansSemibold }]}>
                {t('inbox.markAllRead')}
              </Text>
            </Pressable>
          ) : null
        }
      />
      <Screen
        scroll={false}
        edges={[]}
        padded={false}
      >
        {inbox.isLoading && rows.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.brand500} />
          </View>
        ) : inbox.error && rows.length === 0 ? (
          <View style={styles.padded}>
            <ErrorState
              message={toUserMessage(inbox.error, t('inbox.loadFailed'))}
              onRetry={() => void inbox.refetch()}
            />
          </View>
        ) : (
          <FlatList
            data={rows}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => void onRefresh()}
                tintColor={colors.brand500}
              />
            }
            onEndReached={() => {
              if (inbox.hasNextPage && !inbox.isFetchingNextPage) void inbox.fetchNextPage();
            }}
            ListHeaderComponent={
              actionError ? (
                <ErrorState message={actionError} onRetry={() => setActionError(null)} />
              ) : undefined
            }
            ListEmptyComponent={<EmptyState icon="bell" message={t('inbox.empty')} />}
            ListFooterComponent={
              inbox.isFetchingNextPage ? (
                <ActivityIndicator color={colors.brand500} style={styles.footer} />
              ) : undefined
            }
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={() => void openNotification(item)}
                style={({ pressed }) => [
                  styles.row,
                  !item.read && styles.unreadRow,
                  pressed && { opacity: press.opacity },
                ]}
              >
                <View style={styles.rowTop}>
                  <Text
                    style={[
                      styles.title,
                      { fontFamily: item.read ? fonts.sansMedium : fonts.sansSemibold },
                    ]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>
                  {!item.read ? <View style={styles.dot} /> : null}
                </View>
                {item.body ? (
                  <Text style={[styles.body, { fontFamily: fonts.sans }]} numberOfLines={2}>
                    {item.body}
                  </Text>
                ) : null}
                <Text style={[styles.time, { fontFamily: fonts.sans }]}>
                  {formatRelative(item.created_at)}
                </Text>
              </Pressable>
            )}
          />
        )}
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surfaceMuted },
  padded: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 10, flexGrow: 1 },
  markAll: { paddingHorizontal: 8, paddingVertical: 8 },
  markAllText: { fontSize: 13, color: colors.brand600 },
  row: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 4,
  },
  unreadRow: {
    borderWidth: 1,
    borderColor: colors.brand100,
    backgroundColor: colors.brand50,
  },
  rowTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  title: { flex: 1, fontSize: 15, color: colors.ink800 },
  body: { fontSize: 13, color: colors.ink600 },
  time: { fontSize: 12, color: colors.ink500, marginTop: 2 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.brand500,
    marginTop: 6,
  },
  footer: { marginVertical: 12 },
});
