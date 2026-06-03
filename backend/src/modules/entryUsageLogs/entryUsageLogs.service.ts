import { ApiError } from '../../utils/ApiError';
import { entriesRepository } from '../entries/entries.repository';
import { entryUsageLogsRepository } from './entryUsageLogs.repository';
import type { EntryUsageLogFilters } from './entryUsageLogs.repository';

export const entryUsageLogsService = {
  async getAllEntryUsageLogs(filters: EntryUsageLogFilters = {}) {
    return await entryUsageLogsRepository.findAll(filters);
  },

  async getMostUsedEntryUsage(limit = 20) {
    return await entryUsageLogsRepository.findMostUsed(limit);
  },

  async createEntryUsageLog(entryId: number, userId?: number | null) {
    if (!entryId) {
      throw new ApiError(400, 'ID-ul aplicației (entryId) este obligatoriu.');
    }

    const entry = await entriesRepository.findById(entryId.toString());
    if (!entry) {
      throw new ApiError(404, 'Aplicația nu există.');
    }

    return await entryUsageLogsRepository.create({ entryId, userId: userId ?? null });
  }
};
