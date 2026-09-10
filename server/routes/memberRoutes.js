import express from 'express';
import {
  getMemberProfile,
  getDigitalIdCard,
  getMemberTasks,
  submitTaskWork,
  getMemberMeetings,
  getMemberNotifications,
  markNotificationRead,
  markAllNotificationsRead
} from '../controllers/memberController.js';
import { requireMemberAuth } from '../middleware/authMiddleware.js';
import { uploadGeneral } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Guard all member endpoints with Member-specific token verification
router.use(requireMemberAuth);

router.get('/profile', getMemberProfile);
router.get('/id-card', getDigitalIdCard);
router.get('/tasks', getMemberTasks);
router.post('/tasks/:taskId/submit', uploadGeneral.single('submissionFile'), submitTaskWork);
router.get('/meetings', getMemberMeetings);
router.get('/notifications', getMemberNotifications);
router.put('/notifications/:id/read', markNotificationRead);
router.put('/notifications/read-all', markAllNotificationsRead);

export default router;
