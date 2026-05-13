import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { departmentsService } from './departments.service';
import { logEntry } from '../auditLogs/auditLog.service';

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
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Department Created', entityType: 'Department', entityId: department.Id, details: JSON.stringify({ name: department.Name }), ipAddress: req.ip });
  res.status(201).json(department);
});

export const updateDepartmentHandler = asyncHandler(async (req: Request, res: Response) => {
  const department = await departmentsService.updateDepartment(req.params.id as string, req.body);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Department Updated', entityType: 'Department', entityId: department.Id, details: JSON.stringify({ name: department.Name }), ipAddress: req.ip });
  res.json(department);
});

export const deleteDepartmentHandler = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);
  await departmentsService.deleteDepartment(req.params.id as string);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Department Deleted', entityType: 'Department', entityId: id, ipAddress: req.ip });
  res.status(204).send();
});
