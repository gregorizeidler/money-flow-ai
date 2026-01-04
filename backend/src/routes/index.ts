import { Router } from 'express';
import statsRoutes from './stats.routes.js';
import connectionRoutes from './connection.routes.js';
import userRoutes from './user.routes.js';
import transactionRoutes from './transaction.routes.js';
import adminRoutes from './admin.routes.js';
import chatRoutes from './chat.routes.js';
import goalRoutes from './goal.routes.js';
import subscriptionRoutes from './subscription.routes.js';
import bankRoutes from './bank.routes.js';
import analyticsRoutes from './analytics.routes.js';
import apiPublicRoutes from './api-public.routes.js';
import apiKeyRoutes from './api-keys.routes.js';

const router = Router();

router.use('/stats', statsRoutes);
router.use('/connection', connectionRoutes);
router.use('/users', userRoutes);
router.use('/transactions', transactionRoutes);
router.use('/admin', adminRoutes);
router.use('/chat', chatRoutes);
router.use('/goals', goalRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/bank', bankRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/public', apiPublicRoutes);
router.use('/api-keys', apiKeyRoutes);

export default router;
