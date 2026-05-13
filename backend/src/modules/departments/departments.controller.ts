import { Request, Response, NextFunction } from "express";
import { departmentsService } from "./departments.service";

export const departmentsController = {
  async getAllDepartments(req: Request, res: Response, next: NextFunction) {
    try {
      const departments = await departmentsService.getAllDepartments();
      res.json(departments);
    } catch (error) {
      next(error); // Trimite eroarea către middleware-ul global de erori
    }
  },

  async getDepartmentById(req: Request, res: Response, next: NextFunction) {
    try {
      // REZOLVAREA AICI: Îi spunem clar lui TypeScript că id-ul este string
      const id = req.params.id as string; 
      
      const department = await departmentsService.getDepartmentById(id);
      res.json(department);
    } catch (error) {
      next(error);
    }
  },

  async createDepartment(req: Request, res: Response, next: NextFunction) {
    try {
      const department = await departmentsService.createDepartment(req.body);
      res.status(201).json(department); // 201 înseamnă "Created"
    } catch (error) {
      next(error);
    }
  },

  async updateDepartment(req: Request, res: Response, next: NextFunction) {
    try {
      // REZOLVAREA AICI
      const id = req.params.id as string; 
      
      const department = await departmentsService.updateDepartment(id, req.body);
      res.json(department);
    } catch (error) {
      next(error);
    }
  },

  async deleteDepartment(req: Request, res: Response, next: NextFunction) {
    try {
      // REZOLVAREA AICI
      const id = req.params.id as string; 
      
      await departmentsService.deleteDepartment(id);
      res.status(204).send(); // 204 înseamnă "No Content" (șters cu succes)
    } catch (error) {
      next(error);
    }
  },
};