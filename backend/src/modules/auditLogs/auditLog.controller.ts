import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { getAuditLogs } from './auditLog.service';

export const listAuditLogsHandler = asyncHandler(async (req: Request, res: Response) => {
  const { entityType, userId, action, limit, offset } = req.query as Record<string, string | undefined>;

  const { rows, total } = await getAuditLogs({
    entityType: entityType || undefined,
    userId: userId ? parseInt(userId, 10) : undefined,
    action: action || undefined,
    limit: limit ? parseInt(limit, 10) : undefined,
    offset: offset ? parseInt(offset, 10) : undefined,
  });

  const data = rows.map((r) => ({
    id: r.Id,
    userId: r.UserId,
    userEmail: r.Email,
    userFirstName: r.FirstName,
    userLastName: r.LastName,
    action: r.Action,
    entityType: r.EntityType,
    entityId: r.EntityId,
    details: r.Details,
    ipAddress: r.IpAddress,
    createdAt: r.CreatedAt,
  }));

  res.json({ data, total });
});
