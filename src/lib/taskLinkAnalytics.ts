import * as Sentry from '@sentry/react-native';
import { sentryDsn } from '@/constants/config';
import type { TaskLinkSource } from '@/lib/taskLink';

export type TaskLinkAppState = 'terminated' | 'open';
export type TaskLinkResult = 'success' | 'failure';

/** Records a View-link open without tokens or personal details. */
export function trackTaskViewLinkOpened(args: {
  taskId: string | null;
  source: TaskLinkSource;
  appState: TaskLinkAppState;
  result: TaskLinkResult;
  reason?: string;
}) {
  if (!sentryDsn) return;
  Sentry.captureMessage('task_view_link_opened', {
    level: args.result === 'success' ? 'info' : 'warning',
    extra: {
      task_id: args.taskId,
      source: args.source,
      app_state: args.appState,
      result: args.result,
      reason: args.reason,
    },
  });
}
