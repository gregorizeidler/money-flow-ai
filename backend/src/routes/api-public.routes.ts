import { Router, Request, Response } from 'express';
import { authenticateApiKey } from '../middlewares/apiKeyAuth.js';
import { getAccounts } from '../services/ai-tools/get-accounts.js';
import { getTransactions } from '../services/ai-tools/get-transactions.js';
import { getBalanceTool } from '../services/ai-tools/get-balance.js';
import { getInstallments } from '../services/ai-tools/get-installments.js';
import { getBills } from '../services/ai-tools/get-bills.js';
import { getBillSummary } from '../services/ai-tools/get-bill-summary.js';

const router = Router();

// Todas as rotas requerem autenticação via API Key
router.use(authenticateApiKey);

// Wrapper para executar tools com userId do contexto
async function executeTool(tool: any, req: Request, res: Response) {
  try {
    const userId = (req as any).user.id;
    (global as any).currentUserId = userId;
    
    const result = await tool.execute(req.query || req.body);
    
    delete (global as any).currentUserId;
    
    return res.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    delete (global as any).currentUserId;
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

// GET /api/public/accounts
router.get('/accounts', async (req, res) => {
  return executeTool(getAccounts, req, res);
});

// GET /api/public/transactions
router.get('/transactions', async (req, res) => {
  return executeTool(getTransactions, req, res);
});

// GET /api/public/balance
router.get('/balance', async (req, res) => {
  return executeTool(getBalanceTool, req, res);
});

// GET /api/public/installments
router.get('/installments', async (req, res) => {
  return executeTool(getInstallments, req, res);
});

// GET /api/public/bills
router.get('/bills', async (req, res) => {
  return executeTool(getBills, req, res);
});

// GET /api/public/bill-summary
router.get('/bill-summary', async (req, res) => {
  return executeTool(getBillSummary, req, res);
});

export default router;

