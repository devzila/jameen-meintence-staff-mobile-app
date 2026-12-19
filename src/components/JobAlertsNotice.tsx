import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/Icon';
import { colors, press, radii } from '@/constants/theme';
import { useAppFonts } from '@/lib/fonts';
import { turnOnJobAlerts } from '@/services/notifications';
import { usePushAlerts } from '@/store/pushAlerts';

export function JobAlertsNotice() {
  const { t } = useTranslation();
  const fonts = useAppFonts();
  const status = usePushAlerts((s) => s.status);
  const [busy, setBusy] = useState(false);

  if (status !== 'off') return null;

  async function onTurnOn() {
    setBusy(true);
    try {
      await turnOnJobAlerts();
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.banner}>
      <Icon name="bell" size={18} color={colors.warning} />
      <Text style={[styles.message, { fontFamily: fonts.sansMedium }]}>{t('profile.alertsBanner')}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('profile.alertsTurnOn')}
        disabled={busy}
        onPress={() => void onTurnOn()}
        style={({ pressed }) => [styles.action, pressed && { opacity: press.opacity }]}
      >
        {busy ? (
          <ActivityIndicator color={colors.warning} size="small" />
        ) : (
          <Text style={[styles.actionLabel, { fontFamily: fonts.sansSemibold }]}>
            {t('profile.alertsTurnOn')}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.warningBg,
    borderRadius: radii.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  message: { flex: 1, fontSize: 13, color: colors.ink800 },
  action: { paddingVertical: 4, paddingHorizontal: 2, minWidth: 64, alignItems: 'center' },
  actionLabel: { fontSize: 13, color: colors.warning },
});
