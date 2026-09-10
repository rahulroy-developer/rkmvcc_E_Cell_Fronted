import express from 'express';
import {
  getAdminOverview,
  getAdminMembers,
  verifyMember,
  requestMemberAction,
  createTask,
  getAdminTasks,
  reviewTaskSubmission,
  createNotice,
  getAdminNotices,
  getApprovalRequests,
  voteOnApprovalRequest,
  scheduleMeeting,
  getAdminTeams,
  adminUpdateTeam
} from '../controllers/adminController.js';
import { requireAnyAdminAuth } from '../middleware/authMiddleware.js';
import { uploadGeneral } from '../middleware/uploadMiddleware.js';
import { validate, taskCreateSchema, noticeCreateSchema, meetingCreateSchema } from '../middleware/validateRequest.js';

const router = express.Router();

// Guard all admin routes with Admin / SuperAdmin credentials
router.use(requireAnyAdminAuth);

// Overview & Member Management
router.get('/overview', getAdminOverview);
router.get('/members', getAdminMembers);
router.post('/verify-member/:userId', verifyMember);
router.post('/request-action', requestMemberAction);

// Task Management
router.post('/tasks', validate(taskCreateSchema), createTask);
router.get('/tasks', getAdminTasks);
router.put('/tasks/:taskId/review', reviewTaskSubmission);

// Notice Management & 3-Admin Approval
router.post('/notices', uploadGeneral.single('attachment'), validate(noticeCreateSchema), createNotice);
router.get('/notices', getAdminNotices);

// 3-Admin Consensus Voting Desk
router.get('/approvals', getApprovalRequests);
router.post('/approvals/:id/vote', voteOnApprovalRequest);

// Google Calendar & Meet Scheduling
router.post('/meetings', validate(meetingCreateSchema), scheduleMeeting);

// Admin Team Management
router.get('/teams', getAdminTeams);
router.put('/teams/:teamId', adminUpdateTeam);

export default router;
