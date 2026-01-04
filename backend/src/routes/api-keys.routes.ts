import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth.js';
import {
  createApiKey,
  listApiKeys,
  revokeApiKey,
} from '../controllers/api-keys.controller.js';

const router = Router();

// Todas as rotas requerem autenticação via token (não API key)
router.use(authenticateToken);

// POST /api/api-keys - Criar nova API key
router.post('/', createApiKey);

// GET /api/api-keys - Listar API keys do usuário
router.get('/', listApiKeys);

// DELETE /api/api-keys/:keyId - Revogar API key
router.delete('/:keyId', revokeApiKey);

export default router;

