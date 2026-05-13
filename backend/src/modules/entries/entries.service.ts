import { entriesRepository, CreateEntryData, UpdateEntryData } from './entries.repository';
import { ApiError } from '../../utils/ApiError';

export const entriesService = {
  async getAllEntries() {
    return entriesRepository.findAll();
  },

  async getEntryById(id: string) {
    const entry = await entriesRepository.findById(id);
    if (!entry) throw new ApiError(404, 'Entry not found.');
    return entry;
  },

  async createEntry(data: CreateEntryData) {
    if (!data.name || !data.targetUrl || !data.departmentId || !data.entryType) {
      throw new ApiError(400, 'Fields name, targetUrl, entryType, and departmentId are required.');
    }
    return entriesRepository.create(data);
  },

  async updateEntry(id: string, data: UpdateEntryData) {
    const entry = await entriesRepository.findById(id);
    if (!entry) throw new ApiError(404, 'Entry not found.');
    return entriesRepository.update(id, data);
  },

  async deleteEntry(id: string) {
    const entry = await entriesRepository.findById(id);
    if (!entry) throw new ApiError(404, 'Entry not found.');
    await entriesRepository.deactivate(id);
  },
};
