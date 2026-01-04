import { Router } from 'express';
import { createCheckoutSessionController, handleWebhook } from '../controllers/subscription.controller.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.post('/checkout', authenticate, createCheckoutSessionController);
router.post('/webhook', handleWebhook); // Webhook usa assinatura do Stripe, não auth de header

export default router;

