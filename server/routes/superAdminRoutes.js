import express from 'express';
import {
  updateMemberRole,
  createTeam,
  updateTeam,
  getTeams,
  getAuditLogs
} from '../controllers/superAdminController.js';
import { requireSuperAdminAuth } from '../middleware/authMiddleware.js';
import { validate, teamCreateSchema } from '../middleware/validateRequest.js';

const router = express.Router();

// Guard all super admin routes with SuperAdmin-specific token
router.use(requireSuperAdminAuth);

// Role Promotions / Demotions
router.post('/members/:userId/role', updateMemberRole);

// Team Management (>=1 Admin rule strictly enforced)
router.post('/teams', validate(teamCreateSchema), createTeam);
router.put('/teams/:teamId', updateTeam);
router.get('/teams', getTeams);

// System Audit Logs
router.get('/audit-logs', getAuditLogs);

export default router;
