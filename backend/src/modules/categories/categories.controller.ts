import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { categoriesService } from './categories.service';
import { logEntry } from '../auditLogs/auditLog.service';

export const getAllCategoriesHandler = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await categoriesService.getAllCategories();
  res.json(categories);
});

export const getCategoryByIdHandler = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoriesService.getCategoryById(req.params.id as string);
  res.json(category);
});

export const createCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoriesService.createCategory(req.body);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Category Created', entityType: 'Category', entityId: category.Id, details: JSON.stringify({ name: category.Name }), ipAddress: req.ip });
  res.status(201).json(category);
});

export const updateCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoriesService.updateCategory(req.params.id as string, req.body);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Category Updated', entityType: 'Category', entityId: category.Id, details: JSON.stringify({ name: category.Name }), ipAddress: req.ip });
  res.json(category);
});

export const deleteCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);
  await categoriesService.deleteCategory(req.params.id as string);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Category Deleted', entityType: 'Category', entityId: id, ipAddress: req.ip });
  res.status(204).send();
});
