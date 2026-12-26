export type TaskLinkSource = 'email' | 'whatsapp' | 'sms' | 'push' | 'unknown';

export type ParsedTaskLink = {
  requestId: string;
  companySlug: string | null;
  source: TaskLinkSource;
};

const TASK_PATH = /\/(?:task|requests|maintenance\/requests)\/(\d+)(?:\/|$|\?)/i;
const SOURCES: TaskLinkSource[] = ['email', 'whatsapp', 'sms', 'push'];

function firstParam(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0]?.trim() || null;
  return value?.trim() || null;
}

function sourceFrom(value: string | null): TaskLinkSource {
  const normalized = value?.trim().toLowerCase() ?? '';
  return SOURCES.includes(normalized as TaskLinkSource) ? (normalized as TaskLinkSource) : 'unknown';
}

function queryFrom(search: string): URLSearchParams {
  return new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
}

/** Reads a staff job id from an https, custom-scheme, or in-app path. */
export function parseTaskLink(input: string | null | undefined): ParsedTaskLink | null {
  if (!input) return null;
  const raw = input.trim();
  if (!raw) return null;

  try {
    const url = raw.includes('://') ? new URL(raw) : new URL(raw, 'https://maintenance.jameen.com');
    const path = `${url.hostname === 'task' ? '/task' : ''}${url.pathname}`;
    const match = path.match(TASK_PATH) ?? raw.match(TASK_PATH);
    if (!match) return null;
    const params = queryFrom(url.search);
    return {
      requestId: match[1],
      companySlug: params.get('company-slug')?.trim().toLowerCase() || null,
      source: sourceFrom(params.get('source')),
    };
  } catch {
    const match = raw.match(TASK_PATH);
    if (!match) return null;
    return { requestId: match[1], companySlug: null, source: 'unknown' };
  }
}

export function taskRoute(requestId: string): `/requests/${string}` {
  return `/requests/${requestId}`;
}

export function isNumericRequestId(value: string | string[] | undefined): value is string {
  const id = firstParam(value);
  return Boolean(id && /^\d+$/.test(id));
}

export function readTaskLinkParams(params: {
  id?: string | string[];
  'company-slug'?: string | string[];
  source?: string | string[];
}): ParsedTaskLink | null {
  const requestId = firstParam(params.id);
  if (!requestId || !/^\d+$/.test(requestId)) return null;
  return {
    requestId,
    companySlug: firstParam(params['company-slug'])?.toLowerCase() ?? null,
    source: sourceFrom(firstParam(params.source)),
  };
}
