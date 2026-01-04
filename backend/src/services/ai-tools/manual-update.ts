import { tool } from 'ai';
import { z } from 'zod';
import { pluggyService } from '../pluggy.service.js';
import { toolDescriptions } from './tool-descriptions.js';
import { getCurrentUserId } from '../context.js';

const baseUrl =
  process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL || 'https://moneyflow.app'
    : 'http://localhost:4000';

export const manualUpdate = tool({
  description: toolDescriptions.manualUpdate,
  parameters: z.object({
    itemsIds: z.array(z.string()).optional(),
    shouldSyncAll: z.boolean().optional(),
  }),
  execute: async ({ shouldSyncAll, itemsIds }) => {
    const userId = getCurrentUserId();
    if (!userId) {
      throw new Error('User not authenticated');
    }
    console.log('[manualUpdate] Usuário autenticado com sucesso. ID:', {
      userId,
      itemsIds,
      shouldSyncAll,
    });

    try {
      // Sincronizar todas as contas do usuário
      const result = await pluggyService.syncAllUserAccounts(userId);

      return {
        success: true,
        message: 'Processo de atualização de contas e transações concluído',
        interpretationGuide: {
          overview:
            'Esta resposta contém o status de todas as atualizações de contas. Use este guia para entender e explicar os resultados ao usuário.',
          howToRead: {
            totalItems: 'Número total de contas sendo processadas',
            categories: {
              completed: 'Contas atualizadas com sucesso e prontas para uso',
              inProgress:
                'Contas atualmente atualizando ou mesclando dados (estarão prontas em breve)',
              needsUserInput:
                'Contas que requerem ação do usuário (ex: 2FA, atualização de senha)',
              loginErrors:
                'Contas com problemas de autenticação que precisam ser reconectadas',
              outdated: 'Contas que não foram atualizadas recentemente',
              partialSuccess:
                'Contas parcialmente atualizadas (alguns dados podem estar faltando)',
              failed: 'Contas que falharam na atualização e precisam de solução de problemas',
            },
          },
        },
        details: {
          totalItems: result.accounts,
          completed: {
            count: result.transactions > 0 ? result.accounts : 0,
            items: [],
          },
          inProgress: {
            count: 0,
            items: [],
          },
          needsUserInput: {
            count: 0,
            items: [],
          },
          loginErrors: {
            count: 0,
            items: [],
          },
          outdated: {
            count: 0,
            items: [],
          },
          partialSuccess: {
            count: 0,
            items: [],
          },
          failed: {
            count: result.errors,
            items: [],
          },
        },
        syncResult: {
          accountsSynced: result.accounts,
          transactionsSynced: result.transactions,
          errors: result.errors,
        },
      };
    } catch (error) {
      console.error('[manualUpdate] Erro ao atualizar contas:', error);
      console.error(
        '[manualUpdate] Stack trace:',
        error instanceof Error ? error.stack : 'No stack trace available',
      );
      return {
        error: true,
        message:
          'Ocorreu um erro ao atualizar as contas - por favor, informe ao usuário para tentar novamente.',
        type: 'manual_update_error',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },
});

