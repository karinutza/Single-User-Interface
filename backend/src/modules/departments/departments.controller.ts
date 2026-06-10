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
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Department Created', entityType: 'Department', entityId: department.Id });
  res.status(201).json(department);
});

export const updateDepartmentHandler = asyncHandler(async (req: Request, res: Response) => {
  const department = await departmentsService.updateDepartment(req.params.id as string, req.body);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Department Updated', entityType: 'Department', entityId: department.Id });
  res.json(department);
});

export const deleteDepartmentHandler = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);
  await departmentsService.deleteDepartment(req.params.id as string);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Department Deleted', entityType: 'Department', entityId: id });
  res.status(204).send();
});

export const uploadDepartmentLogoHandler = asyncHandler(async (req: Request, res: Response) => {
  const department = await departmentsService.uploadLogo(req.params.id as string, req.file);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Department Logo Updated', entityType: 'Department', entityId: parseInt(req.params.id as string, 10) });
  res.json(department);
});

export const getDepartmentLogoHandler = asyncHandler(async (req: Request, res: Response) => {
  const { data, contentType } = await departmentsService.getLogo(req.params.id as string);
  res.setHeader('Content-Type', contentType);
  // Helmet's default Cross-Origin-Resource-Policy is same-origin, which blocks the
  // frontend (:5173) from loading this image off the backend (:3000). Allow it.
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(data);
});

export const deleteDepartmentLogoHandler = asyncHandler(async (req: Request, res: Response) => {
  const department = await departmentsService.removeLogo(req.params.id as string);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Department Logo Removed', entityType: 'Department', entityId: parseInt(req.params.id as string, 10) });
  res.json(department);
});
