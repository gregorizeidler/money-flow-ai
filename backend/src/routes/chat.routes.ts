import { Router } from 'express';
import { handleChat } from '../controllers/chat.controller.js';
import { validateBotRequest } from '../middlewares/auth.js';
import { chatLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.post('/', validateBotRequest, chatLimiter, handleChat);

export default router;
