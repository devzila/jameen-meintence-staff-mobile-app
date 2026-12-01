import type { QueryClient } from '@tanstack/react-query';
import { requestRouteFromNotification } from '@/lib/routes';
import { requestKeys } from './hooks';

/** Fetch authoritative data; delayed push content must never overwrite status. */
export async function refreshTicketNotification(
  client: QueryClient,
  data: Record<string, unknown> | undefined,
): Promise<void> {
  if (!requestRouteFromNotification(data)) return;
  try {
    await client.invalidateQueries({ queryKey: requestKeys.all });
  } catch {
    // Existing query error/reconnect UI handles failed or paused refreshes.
  }
}
