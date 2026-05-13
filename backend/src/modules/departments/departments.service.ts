import { departmentsRepository } from "./departments.repository";
import { ApiError } from "../../utils/ApiError";

export const departmentsService = {
  async getAllDepartments() {
    return await departmentsRepository.findAll();
  },

  async getDepartmentById(id: string) {
    const department = await departmentsRepository.findById(id);

    if (!department) {
      throw new ApiError(404, "Departamentul nu a fost găsit.");
    }

    return department;
  },

  async createDepartment(data: { name: string; description?: string; parentDepartmentId?: number; isActive?: boolean }) {
    // 1. Validare date
    if (!data.name || data.name.trim().length < 2) {
      throw new ApiError(400, "Numele departamentului este obligatoriu și trebuie să aibă minim 2 caractere.");
    }

    // 2. Verificăm să nu existe deja un departament cu același nume
    const existingDepartment = await departmentsRepository.findByName(data.name);
    if (existingDepartment) {
      throw new ApiError(409, "Acest departament există deja în sistem.");
    }

    // 3. Creare efectivă
    return await departmentsRepository.create(data);
  },

  async updateDepartment(id: string, data: { name?: string; description?: string; parentDepartmentId?: number; isActive?: boolean }) {
    // 1. Verificăm dacă departamentul există înainte să îl modificăm
    const department = await departmentsRepository.findById(id);
    if (!department) {
      throw new ApiError(404, "Departamentul pe care încerci să îl modifici nu există.");
    }

    // 2. Opțional: Dacă se schimbă numele, verificăm să nu se suprapună cu altul
    if (data.name && data.name !== department.Name) {
      const existingName = await departmentsRepository.findByName(data.name);
      if (existingName) {
        throw new ApiError(409, "Numele acesta este deja folosit de alt departament.");
      }
    }

    // 3. Modificare efectivă
    return await departmentsRepository.update(id, data);
  },

  async deleteDepartment(id: string) {
    // 1. Verificăm dacă există
    const department = await departmentsRepository.findById(id);
    if (!department) {
      throw new ApiError(404, "Departamentul pe care încerci să îl ștergi nu a fost găsit.");
    }

    // 2. Ștergere efectivă
    return await departmentsRepository.delete(id);
  },
};