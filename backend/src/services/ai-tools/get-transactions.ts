import { tool } from 'ai';
import { z } from 'zod';
import { prisma } from '../finance.js';
import { toolDescriptions } from './tool-descriptions.js';
import { getCycleRange } from '../date.service.js';
import { getCurrentUserId } from '../context.js';

const TransactionSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  categories: z.array(z.string()).optional(),
  minAmount: z.number().optional(),
  maxAmount: z.number().optional(),
  accountType: z.enum(['BANK', 'CREDIT', 'INVESTMENT', 'LOAN']).optional(),
  accountSubtype: z.enum([
    'CHECKING_ACCOUNT',
    'SAVINGS_ACCOUNT',
    'CREDIT_CARD',
    'PAYMENT_ACCOUNT',
  ]).optional(),
});

export const getTransactions = tool({
  description: toolDescriptions.getTransactions,
  parameters: TransactionSchema,
  execute: async ({
    startDate,
    endDate,
    categories,
    minAmount,
    maxAmount,
    accountType,
    accountSubtype,
  }) => {
    console.log('[getTransactions] Iniciando execução da ferramenta');
    console.log('[getTransactions] Parâmetros recebidos:', {
      startDate,
      endDate,
      categories,
      minAmount,
      maxAmount,
      accountType,
      accountSubtype,
    });

    const userId = getCurrentUserId();

    if (!userId) {
      console.error(
        '[getTransactions] Falha na autenticação: ID do usuário não encontrado',
      );
      throw new Error('User not authenticated');
    }
    console.log(
      '[getTransactions] Usuário autenticado com sucesso. ID:',
      userId,
    );

    try {
      console.log('[getTransactions] Processando datas...');

      // Calculate default date range (from 3 months ago to today) when no dates provided
      const defaultStartDate = new Date();
      defaultStartDate.setMonth(defaultStartDate.getMonth() - 3);
      defaultStartDate.setDate(1); // First day of the month
      defaultStartDate.setHours(0, 0, 0, 0);

      const defaultEndDate = new Date();
      defaultEndDate.setHours(23, 59, 59, 999);

      const parsedStartDate = startDate ? new Date(startDate) : defaultStartDate;
      const parsedEndDate = endDate ? new Date(endDate) : defaultEndDate;

      console.log('[getTransactions] Datas processadas:', {
        parsedStartDate: parsedStartDate.toISOString(),
        parsedEndDate: parsedEndDate.toISOString(),
      });

      console.log(
        '[getTransactions] Chamando busca de transações...',
      );

      // Construir filtros
      const where: any = {
        userId,
        date: {
          gte: parsedStartDate,
          lte: parsedEndDate,
        },
      };

      if (categories && categories.length > 0) {
        where.category = {
          in: categories,
        };
      }

      if (minAmount !== undefined) {
        where.amount = {
          ...where.amount,
          gte: minAmount,
        };
      }

      if (maxAmount !== undefined && maxAmount > 0) {
        where.amount = {
          ...where.amount,
          lte: maxAmount,
        };
      }

      const transactions = await prisma.transaction.findMany({
        where,
        orderBy: {
          date: 'desc',
        },
        take: 1000, // Limite razoável
      });

      console.log('[getTransactions] Transações obtidas:', {
        count: transactions?.length || 0,
        firstTransaction: transactions?.[0],
        lastTransaction: transactions?.[transactions.length - 1],
      });

      // Formatar no formato esperado
      const formattedTransactions = transactions.map((tx) => ({
        id: tx.id,
        description: tx.description || tx.category,
        category: tx.category,
        currency_code: 'BRL',
        amount: tx.type === 'INCOME' ? tx.amount : -tx.amount,
        balance: 0, // Será calculado se necessário
        date: tx.date.toISOString().split('T')[0],
        type: tx.type === 'INCOME' ? 'CREDIT' : 'DEBIT',
        status: 'POSTED' as const,
        account_name: 'Conta Principal',
        account_type: accountType || 'BANK',
        account_subtype: accountSubtype || 'CHECKING_ACCOUNT',
        account_marketing_name: 'MoneyFlow',
      }));

      console.log('[getTransactions] Execução concluída com sucesso');
      return formattedTransactions;
    } catch (error) {
      console.error('[getTransactions] Erro ao obter transações:', error);
      console.error(
        '[getTransactions] Stack trace:',
        error instanceof Error ? error.stack : 'No stack trace available',
      );
      return {
        error: true,
        message: 'Ocorreu um erro ao buscar as transações. Vou tentar novamente com parâmetros diferentes.',
        type: 'get_transactions_error',
        suggestions: [
          'Tente especificar um período menor',
          'Use filtros mais específicos',
          'Verifique se a categoria está correta'
        ],
        details: error instanceof Error ? error.message : 'Erro desconhecido',
        canRetry: true,
      };
    }
  },
});

