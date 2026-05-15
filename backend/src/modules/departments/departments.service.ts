import { departmentsRepository } from './departments.repository';
import { ApiError } from '../../utils/ApiError';

export const departmentsService = {
  async getAllDepartments() {
    return departmentsRepository.findAll();
  },

  async getDepartmentById(id: string) {
    const department = await departmentsRepository.findById(id);
    if (!department) throw new ApiError(404, 'Department not found.');
    return department;
  },

  async createDepartment(data: { name: string; description?: string; parentDepartmentId?: number; isActive?: boolean; imageUrl?: string }) {
    if (!data.name || data.name.trim().length < 2) {
      throw new ApiError(400, 'Department name is required and must be at least 2 characters.');
    }
    const existing = await departmentsRepository.findByName(data.name);
    if (existing) throw new ApiError(409, 'A department with that name already exists.');
    return departmentsRepository.create(data);
  },

  async updateDepartment(id: string, data: { name?: string; description?: string; parentDepartmentId?: number; isActive?: boolean; imageUrl?: string }) {
    const department = await departmentsRepository.findById(id);
    if (!department) throw new ApiError(404, 'Department not found.');
    if (data.name && data.name !== department.Name) {
      const existing = await departmentsRepository.findByName(data.name);
      if (existing) throw new ApiError(409, 'A department with that name already exists.');
    }
    return departmentsRepository.update(id, data);
  },

  async deleteDepartment(id: string) {
    const department = await departmentsRepository.findById(id);
    if (!department) throw new ApiError(404, 'Department not found.');
    await departmentsRepository.deactivate(id);
  },
};
