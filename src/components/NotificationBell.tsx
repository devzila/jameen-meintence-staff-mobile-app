import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/Icon';
import { colors, press } from '@/constants/theme';
import { useAppFonts } from '@/lib/fonts';
import { useUnreadNotificationCount } from '@/features/notifications/hooks';

export function NotificationBell() {
  const router = useRouter();
  const { t } = useTranslation();
  const fonts = useAppFonts();
  const unread = useUnreadNotificationCount();
  const count = unread.data ?? 0;
  const label = count > 0 ? t('inbox.openUnread', { count }) : t('inbox.open');

  return (
    <Pressable
      onPress={() => router.push('/notifications')}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.iconBtn, pressed && { opacity: press.opacity }]}
    >
      <Icon name="bell" size={22} color={colors.ink800} />
      {count > 0 ? (
        <View style={styles.badge}>
          <Text style={[styles.badgeText, { fontFamily: fonts.sansSemibold }]}>
            {count > 99 ? '99+' : String(count)}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    backgroundColor: colors.brand500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.white,
    fontSize: 10,
    lineHeight: 12,
  },
});
