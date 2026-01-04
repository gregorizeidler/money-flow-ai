import { Router } from 'express';
import { getAdvancedAnalytics } from '../controllers/analytics.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { heavyLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.get('/', authenticate, heavyLimiter, getAdvancedAnalytics);

export default router;

