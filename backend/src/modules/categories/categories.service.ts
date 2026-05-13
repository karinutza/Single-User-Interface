import { categoriesRepository } from "./categories.repository";
import { ApiError } from "../../utils/ApiError";

export const categoriesService = {
  async getAllCategories() {
    return await categoriesRepository.findAll();
  },

  async getCategoryById(id: string) {
    const category = await categoriesRepository.findById(id);
    if (!category) throw new ApiError(404, "Categoria nu a fost găsită.");
    return category;
  },

  async createCategory(data: { name: string; description?: string }) {
    if (!data.name || data.name.trim().length < 2) {
      throw new ApiError(400, "Numele categoriei este obligatoriu.");
    }
    return await categoriesRepository.create(data);
  },

  async updateCategory(id: string, data: { name?: string; description?: string; isActive?: boolean }) {
    const category = await categoriesRepository.findById(id);
    if (!category) throw new ApiError(404, "Categoria nu există.");
    return await categoriesRepository.update(id, data);
  },

  async deleteCategory(id: string) {
    const category = await categoriesRepository.findById(id);
    if (!category) throw new ApiError(404, "Categoria nu există.");
    return await categoriesRepository.delete(id);
  }
};