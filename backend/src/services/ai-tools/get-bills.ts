import { tool } from 'ai';
import { z } from 'zod';
import { prisma } from '../finance.js';
import { toolDescriptions } from './tool-descriptions.js';
import { getCurrentUserId } from '../context.js';

export const getBills = tool({
  description: toolDescriptions.getBills,
  parameters: z.object({
    accountId: z.string().optional(),
  }),
  execute: async ({ accountId }) => {
    console.log('[getBills] Iniciando execução da ferramenta');

    const userId = getCurrentUserId();

    if (!userId) {
      console.error('[getBills] Falha na autenticação: usuário não encontrado');
      throw new Error('User not authenticated');
    }

    try {
      const now = new Date();

      // Por enquanto, retornar array vazio pois MoneyFlow não tem sistema de bills ainda
      // Isso será implementado quando tivermos integração completa com Pluggy
      return [];
    } catch (error) {
      console.error('[getBills] Erro ao obter bills:', error);
      return {
        error: true,
        message:
          'Ocorreu um erro ao buscar as contas - por favor, informe ao usuário para tentar novamente.',
        type: 'get_bills_error',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },
});

