import { tool } from 'ai';
import { z } from 'zod';
import { getBalance } from '../finance.js';
import { toolDescriptions } from './tool-descriptions.js';
import { getCurrentUserId } from '../context.js';

export const getBalanceTool = tool({
  description: toolDescriptions.getBalance,
  parameters: z.object({}),
  execute: async () => {
    console.log('[getBalance] Iniciando execução da ferramenta');

    const userId = getCurrentUserId();

    if (!userId) {
      console.error(
        '[getBalance] Falha na autenticação: usuário não encontrado',
      );
      throw new Error('User not authenticated');
    }

    try {
      const balance = await getBalance(userId);
      
      return {
        totalBalance: balance,
        currency: 'BRL',
        accounts: [
          {
            accountId: 'main',
            accountName: 'Conta Principal',
            balance: balance,
            accountType: 'BANK',
            accountSubtype: 'CHECKING_ACCOUNT',
          }
        ],
      };
    } catch (error) {
      console.error('[getBalance] Erro ao obter balance:', error);
      return {
        error: true,
        message:
          'Ocorreu um erro ao buscar o saldo - por favor, informe ao usuário para tentar novamente.',
        type: 'get_balance_error',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },
});

