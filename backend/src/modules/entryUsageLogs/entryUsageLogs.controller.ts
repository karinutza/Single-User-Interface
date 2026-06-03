import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { entryUsageLogsService } from './entryUsageLogs.service';
import type { EntryUsageLogRow, MostUsedEntryRow } from './entryUsageLogs.repository';

function mapUsageLog(row: EntryUsageLogRow) {
  return {
    id: row.Id,
    entryId: row.EntryId,
    entryName: row.EntryName,
    userId: row.UserId,
    userEmail: row.UserEmail,
    userFirstName: row.UserFirstName,
    userLastName: row.UserLastName,
    openedAt: row.OpenedAt,
  };
}

function mapMostUsed(row: MostUsedEntryRow) {
  return {
    entryId: row.EntryId,
    entryName: row.EntryName,
    departmentName: row.DepartmentName,
    openCount: row.OpenCount,
    lastOpenedAt: row.LastOpenedAt,
  };
}

export const entryUsageLogsController = {
  getAllEntryUsageLogs: asyncHandler(async (req: Request, res: Response) => {
    const { entryId, userId, limit, offset } = req.query as Record<string, string | undefined>;

    const { rows, total } = await entryUsageLogsService.getAllEntryUsageLogs({
      entryId: entryId ? parseInt(entryId, 10) : undefined,
      userId: userId ? parseInt(userId, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
    });

    res.json({ data: rows.map(mapUsageLog), total });
  }),

  getMostUsedEntryUsageLogs: asyncHandler(async (req: Request, res: Response) => {
    const { limit } = req.query as Record<string, string | undefined>;
    const rows = await entryUsageLogsService.getMostUsedEntryUsage(
      limit ? parseInt(limit, 10) : undefined
    );
    res.json({ data: rows.map(mapMostUsed) });
  }),

  createEntryUsageLog: asyncHandler(async (req: Request, res: Response) => {
    const entryId = parseInt(req.body.entryId, 10);
    const userId = req.user?.id ? parseInt(req.user.id, 10) : null;
    const log = await entryUsageLogsService.createEntryUsageLog(entryId, userId);

    res.status(201).json(mapUsageLog(log));
  })
};
