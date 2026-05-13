import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { categoriesService } from './categories.service';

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
  res.status(201).json(category);
});

export const updateCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoriesService.updateCategory(req.params.id as string, req.body);
  res.json(category);
});

export const deleteCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
  await categoriesService.deleteCategory(req.params.id as string);
  res.status(204).send();
});
