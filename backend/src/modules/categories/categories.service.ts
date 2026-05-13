import { categoriesRepository } from './categories.repository';
import { ApiError } from '../../utils/ApiError';

export const categoriesService = {
  async getAllCategories() {
    return categoriesRepository.findAll();
  },

  async getCategoryById(id: string) {
    const category = await categoriesRepository.findById(id);
    if (!category) throw new ApiError(404, 'Category not found.');
    return category;
  },

  async createCategory(data: { name: string; description?: string }) {
    if (!data.name || data.name.trim().length < 2) {
      throw new ApiError(400, 'Category name is required and must be at least 2 characters.');
    }
    return categoriesRepository.create(data);
  },

  async updateCategory(id: string, data: { name?: string; description?: string; isActive?: boolean }) {
    const category = await categoriesRepository.findById(id);
    if (!category) throw new ApiError(404, 'Category not found.');
    return categoriesRepository.update(id, data);
  },

  async deleteCategory(id: string) {
    const category = await categoriesRepository.findById(id);
    if (!category) throw new ApiError(404, 'Category not found.');
    await categoriesRepository.deactivate(id);
  },
};
