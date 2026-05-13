import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { entriesService } from './entries.service';

export const getAllEntriesHandler = asyncHandler(async (_req: Request, res: Response) => {
  const entries = await entriesService.getAllEntries();
  res.json(entries);
});

export const getEntryByIdHandler = asyncHandler(async (req: Request, res: Response) => {
  const entry = await entriesService.getEntryById(req.params.id as string);
  res.json(entry);
});

export const createEntryHandler = asyncHandler(async (req: Request, res: Response) => {
  const entry = await entriesService.createEntry(req.body);
  res.status(201).json(entry);
});

export const updateEntryHandler = asyncHandler(async (req: Request, res: Response) => {
  const entry = await entriesService.updateEntry(req.params.id as string, req.body);
  res.json(entry);
});

export const deleteEntryHandler = asyncHandler(async (req: Request, res: Response) => {
  await entriesService.deleteEntry(req.params.id as string);
  res.status(204).send();
});
