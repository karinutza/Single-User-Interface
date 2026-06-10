import { entriesRepository } from "./entries.repository";
import { ApiError } from "../../utils/ApiError";

const ALLOWED_LOGO_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];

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
    if (!data.name || !data.targetUrl || !data.departmentId) {
      throw new ApiError(400, "Câmpurile Name, TargetUrl și DepartmentId sunt obligatorii.");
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
  },

  async uploadLogo(id: string, file?: Express.Multer.File) {
    const entry = await entriesRepository.findById(id);
    if (!entry) throw new ApiError(404, "Entitatea nu există.");
    if (!file) throw new ApiError(400, "Niciun fișier încărcat.");
    if (!ALLOWED_LOGO_TYPES.includes(file.mimetype)) {
      throw new ApiError(400, "Tip de fișier neacceptat. Folosiți PNG, JPEG, WebP, GIF sau SVG.");
    }
    await entriesRepository.setLogo(id, file.buffer, file.mimetype);
    return await entriesRepository.findById(id);
  },

  async getLogo(id: string) {
    const logo = await entriesRepository.getLogo(id);
    if (!logo) throw new ApiError(404, "Logo-ul nu a fost găsit.");
    return logo;
  },

  async removeLogo(id: string) {
    const entry = await entriesRepository.findById(id);
    if (!entry) throw new ApiError(404, "Entitatea nu există.");
    await entriesRepository.clearLogo(id);
    return await entriesRepository.findById(id);
  }
};
