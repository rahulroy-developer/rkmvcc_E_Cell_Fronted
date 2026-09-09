import express from 'express';
import { getMyProfile, updateProfile, getDigitalIdCard, getMyNotifications, markNotificationRead, markAllNotificationsRead, deleteAllNotifications } from '../controllers/profileController.js';
import { requireAnyAuth } from '../middleware/authMiddleware.js';
import { uploadAvatar, uploadGeneral } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(requireAnyAuth);

router.get('/', getMyProfile);
router.get('/id-card', getDigitalIdCard);
router.get('/notifications', getMyNotifications);
router.put('/notifications/mark-all-read', markAllNotificationsRead);
router.put('/notifications/:id/read', markNotificationRead);
router.delete('/notifications/clear-all', deleteAllNotifications);
router.put('/', uploadAvatar.single('profilePic'), updateProfile);

export default router;
