import { entriesRepository } from "./entries.repository";
import { ApiError } from "../../utils/ApiError";

export const entriesService = {
  async getAllEntries() {
    return await entriesRepository.findAll();
  },

  async getEntryById(id: string) {
    const entry = await entriesRepository.findById(id);
    if (!entry) throw new ApiError(404, "Entitatea nu a fost găsită.");
    return entry;
  },

  async createEntry(data: any) {
    if (!data.name || !data.targetUrl || !data.departmentId || !data.entryType) {
      throw new ApiError(400, "Câmpurile Name, TargetUrl, EntryType și DepartmentId sunt obligatorii.");
    }
    return await entriesRepository.create(data);
  },

  async updateEntry(id: string, data: any) {
    const entry = await entriesRepository.findById(id);
    if (!entry) throw new ApiError(404, "Entitatea nu există.");
    return await entriesRepository.update(id, data);
  },

  async deleteEntry(id: string) {
    const entry = await entriesRepository.findById(id);
    if (!entry) throw new ApiError(404, "Entitatea nu există.");
    return await entriesRepository.delete(id);
  }
};
