import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ParsedTaskLink } from '@/lib/taskLink';

const STORAGE_KEY = 'jameen.maintenance.pendingTaskLink';

let memory: ParsedTaskLink | null = null;

export function peekPendingTaskLink(): ParsedTaskLink | null {
  return memory;
}

export async function rememberPendingTaskLink(link: ParsedTaskLink): Promise<void> {
  memory = link;
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(link));
}

export async function loadPendingTaskLink(): Promise<ParsedTaskLink | null> {
  if (memory) return memory;
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ParsedTaskLink;
    if (!parsed?.requestId || !/^\d+$/.test(parsed.requestId)) return null;
    memory = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export async function consumePendingTaskLink(): Promise<ParsedTaskLink | null> {
  const pending = await loadPendingTaskLink();
  memory = null;
  await AsyncStorage.removeItem(STORAGE_KEY);
  return pending;
}

export async function clearPendingTaskLink(): Promise<void> {
  memory = null;
  await AsyncStorage.removeItem(STORAGE_KEY);
}
