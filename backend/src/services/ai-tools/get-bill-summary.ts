import { tool } from 'ai';
import { z } from 'zod';
import { prisma } from '../finance.js';
import { toolDescriptions } from './tool-descriptions.js';
import { getCurrentUserId } from '../context.js';

export const getBillSummary = tool({
  description: toolDescriptions.getBillSummary,
  parameters: z.object({
    accountId: z.string().optional(),
    closingDay: z
      .number()
      .min(1)
      .max(31)
      .optional()
      .describe(
        'Dia de fechamento manual (1-31) para cálculo do período atual.',
      ),
  }),
  execute: async ({ accountId, closingDay }) => {
    console.log('[getBillSummary] Executando');

    const userId = getCurrentUserId();

    if (!userId) {
      console.error('[getBillSummary] Usuário não autenticado');
      throw new Error('User not authenticated');
    }

    try {
      // Por enquanto, retornar estrutura vazia
      // Isso será implementado quando tivermos integração completa com Pluggy
      return {
        important:
          'Sempre avise o usuário que o valor da fatura é aproximado. Algumas transações podem ainda não ter sido lançadas.',
        guidance:
          'Para faturas já fechadas/atrasadas use a ferramenta getBills. Use getBillSummary apenas para a fatura corrente (ainda não fechada).',
        data: [],
      };
    } catch (error) {
      console.error('[getBillSummary] Erro ao obter resumo da fatura:', error);
      return {
        error: true,
        message:
          'Ocorreu um erro ao buscar o resumo da fatura - por favor, informe ao usuário para tentar novamente.',
        type: 'get_bill_summary_error',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },
});

