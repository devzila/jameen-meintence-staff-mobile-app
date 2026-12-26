import { parseTaskLink, taskRoute } from '@/lib/taskLink';
import { rememberPendingTaskLink } from '@/store/pendingTaskLink';

export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    const link = parseTaskLink(path);
    if (!link) return path;
    void rememberPendingTaskLink(link);
    return taskRoute(link.requestId);
  } catch {
    return '/';
  }
}
