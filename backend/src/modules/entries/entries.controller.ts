import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { entriesService } from './entries.service';
import { logEntry } from '../auditLogs/auditLog.service';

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
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Entry Created', entityType: 'Entry', entityId: entry.Id, details: JSON.stringify({ name: entry.Name }), ipAddress: req.ip });
  res.status(201).json(entry);
});

export const updateEntryHandler = asyncHandler(async (req: Request, res: Response) => {
  const entry = await entriesService.updateEntry(req.params.id as string, req.body);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Entry Updated', entityType: 'Entry', entityId: entry.Id, details: JSON.stringify({ name: entry.Name }), ipAddress: req.ip });
  res.json(entry);
});

export const deleteEntryHandler = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);
  await entriesService.deleteEntry(req.params.id as string);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Entry Deleted', entityType: 'Entry', entityId: id, ipAddress: req.ip });
  res.status(204).send();
});
