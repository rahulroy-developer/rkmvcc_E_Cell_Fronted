import express from 'express';
import { updateProfile, getDigitalIdCard, getMyNotifications, markNotificationRead, markAllNotificationsRead, deleteAllNotifications } from '../controllers/profileController.js';
import { requireAnyAuth } from '../middleware/authMiddleware.js';
import { uploadGeneral } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(requireAnyAuth);

router.get('/id-card', getDigitalIdCard);
router.get('/notifications', getMyNotifications);
router.put('/notifications/mark-all-read', markAllNotificationsRead);
router.put('/notifications/:id/read', markNotificationRead);
router.delete('/notifications/clear-all', deleteAllNotifications);
router.put('/', uploadGeneral.single('profilePic'), updateProfile);

export default router;
