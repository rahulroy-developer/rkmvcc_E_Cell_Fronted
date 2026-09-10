import express from 'express';
import { getPublicTeam, getPublicNotices, getPublicMemberVerification, getPublicTeamsList } from '../controllers/publicController.js';

const router = express.Router();

// Public Read-Only Endpoints
router.get('/team', getPublicTeam);
router.get('/notices', getPublicNotices);
router.get('/verify/:memberId', getPublicMemberVerification);
router.get('/teams-list', getPublicTeamsList);

export default router;
