import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/Icon';
import { colors, press, radii } from '@/constants/theme';
import { useAppFonts } from '@/lib/fonts';
import { turnOnJobAlerts, type JobAlertTurnOnResult } from '@/services/notifications';
import { usePushAlerts } from '@/store/pushAlerts';

function hintKey(result: JobAlertTurnOnResult): string | null {
  if (result === 'needs-settings') return 'profile.alertsTurnOnSettings';
  if (result === 'unavailable') return 'profile.alertsUnavailable';
  if (result === 'failed') return 'profile.alertsTurnOnFailed';
  return null;
}

export function JobAlertsNotice() {
  const { t } = useTranslation();
  const fonts = useAppFonts();
  const status = usePushAlerts((s) => s.status);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  if (status !== 'off') return null;

  async function onTurnOn() {
    setBusy(true);
    try {
      const result = await turnOnJobAlerts();
      setHint(hintKey(result));
    } catch {
      setHint('profile.alertsTurnOnFailed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.banner}>
      <Icon name="bell" size={18} color={colors.warning} />
      <Text style={[styles.message, { fontFamily: fonts.sansMedium }]}>
        {t(hint ?? 'profile.alertsBanner')}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('profile.alertsTurnOn')}
        disabled={busy}
        hitSlop={8}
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
