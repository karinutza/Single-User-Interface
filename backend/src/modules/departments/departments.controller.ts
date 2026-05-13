import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { departmentsService } from './departments.service';

export const getAllDepartmentsHandler = asyncHandler(async (_req: Request, res: Response) => {
  const departments = await departmentsService.getAllDepartments();
  res.json(departments);
});

export const getDepartmentByIdHandler = asyncHandler(async (req: Request, res: Response) => {
  const department = await departmentsService.getDepartmentById(req.params.id as string);
  res.json(department);
});

export const createDepartmentHandler = asyncHandler(async (req: Request, res: Response) => {
  const department = await departmentsService.createDepartment(req.body);
  res.status(201).json(department);
});

export const updateDepartmentHandler = asyncHandler(async (req: Request, res: Response) => {
  const department = await departmentsService.updateDepartment(req.params.id as string, req.body);
  res.json(department);
});

export const deleteDepartmentHandler = asyncHandler(async (req: Request, res: Response) => {
  await departmentsService.deleteDepartment(req.params.id as string);
  res.status(204).send();
});
