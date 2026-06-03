import { apiClient } from '../../lib/apiClient';
import type { MostUsedApp, MostUsedAppsResponse } from './types';

export async function trackEntryOpen(entryId: number): Promise<void> {
  await apiClient<void>('/entry-usage-logs', {
    method: 'POST',
    body: JSON.stringify({ entryId }),
  });
}

export async function getMostUsedApps(limit = 20): Promise<MostUsedApp[]> {
  const params = new URLSearchParams();
  params.set('limit', String(limit));
  const response = await apiClient<MostUsedAppsResponse>(
    `/entry-usage-logs/most-used?${params.toString()}`
  );
  return response.data;
}
