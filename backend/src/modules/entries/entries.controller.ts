import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { entriesService } from "./entries.service";
import { logEntry } from "../auditLogs/auditLog.service";

const auditUserId = (req: Request): number | null =>
  req.user?.id ? parseInt(req.user.id, 10) : null;

export const entriesController = {
  getAllEntries: asyncHandler(async (_req: Request, res: Response) => {
    const entries = await entriesService.getAllEntries();
    res.json(entries);
  }),

  getEntryById: asyncHandler(async (req: Request, res: Response) => {
    const entry = await entriesService.getEntryById(req.params.id as string);
    res.json(entry);
  }),

  createEntry: asyncHandler(async (req: Request, res: Response) => {
    const entry = await entriesService.createEntry(req.body);
    logEntry({ userId: auditUserId(req), action: "Entry Created", entityType: "Entry", entityId: entry.Id });
    res.status(201).json(entry);
  }),

  updateEntry: asyncHandler(async (req: Request, res: Response) => {
    const entry = await entriesService.updateEntry(req.params.id as string, req.body);
    logEntry({ userId: auditUserId(req), action: "Entry Updated", entityType: "Entry", entityId: entry.Id });
    res.json(entry);
  }),

  deleteEntry: asyncHandler(async (req: Request, res: Response) => {
    await entriesService.deleteEntry(req.params.id as string);
    logEntry({ userId: auditUserId(req), action: "Entry Deleted", entityType: "Entry", entityId: parseInt(req.params.id as string, 10) });
    res.status(204).send();
  }),

  uploadEntryLogo: asyncHandler(async (req: Request, res: Response) => {
    const entry = await entriesService.uploadLogo(req.params.id as string, req.file);
    logEntry({ userId: auditUserId(req), action: "Entry Logo Updated", entityType: "Entry", entityId: parseInt(req.params.id as string, 10) });
    res.json(entry);
  }),

  getEntryLogo: asyncHandler(async (req: Request, res: Response) => {
    const { data, contentType } = await entriesService.getLogo(req.params.id as string);
    res.setHeader("Content-Type", contentType);
    // Helmet's default Cross-Origin-Resource-Policy is same-origin, which blocks the
    // frontend (:5173) from loading this image off the backend (:3000). Allow it.
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(data);
  }),

  deleteEntryLogo: asyncHandler(async (req: Request, res: Response) => {
    const entry = await entriesService.removeLogo(req.params.id as string);
    logEntry({ userId: auditUserId(req), action: "Entry Logo Removed", entityType: "Entry", entityId: parseInt(req.params.id as string, 10) });
    res.json(entry);
  })
};
