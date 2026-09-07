import express from 'express';
import { signup, loginMember, loginAdmin, loginSuperAdmin, completeProfilePhoto } from '../controllers/authController.js';
import { uploadAvatar } from '../middleware/uploadMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { validate, signupSchema, loginSchema } from '../middleware/validateRequest.js';

const router = express.Router();

// Apply rate limiting to all auth endpoints
router.use(authRateLimiter);

// Normal Member Signup
router.post('/signup', uploadAvatar.single('pic'), validate(signupSchema), signup);

// Three Independent Login Flows
router.post('/login/member', validate(loginSchema), loginMember);
router.post('/login/admin', validate(loginSchema), loginAdmin);
router.post('/login/superadmin', validate(loginSchema), loginSuperAdmin);

// Post-signup Photo Gate
router.post('/complete-profile', uploadAvatar.single('pic'), completeProfilePhoto);

export default router;
