import { tool } from 'ai';
import { z } from 'zod';
import { prisma } from '../finance.js';
import { toolDescriptions } from './tool-descriptions.js';
import { getCurrentUserId } from '../context.js';

export const getAccounts = tool({
  description: toolDescriptions.getAccounts,
  parameters: z.object({}),
  execute: async () => {
    console.log('[getAccounts] Iniciando execução da ferramenta');

    const userId = getCurrentUserId();

    if (!userId) {
      console.error('[getAccounts] Falha na autenticação: usuário não encontrado');
      throw new Error('User not authenticated');
    }

    console.log('Usuário autenticado com sucesso. User ID:', userId);

    try {
      // Buscar contas bancárias conectadas via Pluggy
      const bankAccounts = await prisma.bankAccount.findMany({
        where: {
          userId,
          status: 'CONNECTED',
        },
      });

      // Formatar no formato esperado
      const accounts = bankAccounts.map((account) => ({
        id: account.id,
        accountId: account.externalId || account.id,
        providerCode: account.provider?.toUpperCase() || 'UNKNOWN',
        accountName: account.provider || 'Conta',
        accountType: 'BANK' as const, // MoneyFlow não diferencia ainda
        accountSubtype: 'CHECKING_ACCOUNT' as const,
        accountBalance: 0, // Será calculado se necessário
        accountCurrencyCode: 'BRL',
        accountMarketingName: account.provider || 'Banco',
        bankData: {
          transferNumber: account.externalId || '',
          closingBalance: 0,
          automaticallyInvestedBalance: 0,
        },
        lastSync: account.lastSync,
        status: account.status,
      }));

      return accounts;
    } catch (error) {
      console.error('Erro ao obter contas:', error);
      return {
        error: true,
        message:
          'Ocorreu um erro ao buscar as contas - por favor, informe ao usuário para tentar novamente.',
        type: 'get_accounts_error',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },
});

