import { Router } from 'express';
import {
  createConnectToken,
  listConnections,
  connectAccount,
  listBankAccounts,
  syncAccount,
  syncAllAccounts,
  disconnectAccount,
  deleteBankAccount,
} from '../controllers/bank.controller.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

// Todas as rotas requerem autenticação
router.use(authenticate);

// Connect token para widget
router.post('/connect-token', createConnectToken);

// Listar conexões do Pluggy
router.get('/connections', listConnections);

// Conectar conta do Pluggy ao nosso sistema
router.post('/connect', connectAccount);

// Listar contas bancárias do usuário
router.get('/accounts', listBankAccounts);

// Sincronizar conta específica
router.post('/accounts/:accountId/sync', syncAccount);

// Sincronizar todas as contas
router.post('/sync-all', syncAllAccounts);

// Desconectar conta
router.post('/accounts/:accountId/disconnect', disconnectAccount);

// Deletar conta
router.delete('/accounts/:accountId', deleteBankAccount);

export default router;

