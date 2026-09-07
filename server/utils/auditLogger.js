import { AuditLog } from '../models/AuditLog.js';

export const logAudit = async ({
  actorId = null,
  actorName = 'System',
  role = 'system',
  action,
  targetType,
  targetId = null,
  details = {},
  req = null
}) => {
  try {
    const ip = req?.headers['x-forwarded-for'] || req?.socket?.remoteAddress || '';
    await AuditLog.create({
      actor: actorId,
      actorName,
      role,
      action,
      targetType,
      targetId,
      details,
      ip
    });
  } catch (err) {
    console.error('[Audit Log Error] Failed to record audit log:', err.message);
  }
};
