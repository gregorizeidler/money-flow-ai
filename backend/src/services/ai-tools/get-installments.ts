import { tool } from 'ai';
import { z } from 'zod';
import { prisma } from '../finance.js';
import { toolDescriptions } from './tool-descriptions.js';
import { getCurrentUserId } from '../context.js';

export const getInstallments = tool({
  description: toolDescriptions.getInstallments,
  parameters: z.object({
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  }),
  execute: async ({ startDate, endDate }) => {
    console.log('Starting getInstallments tool');

    const userId = getCurrentUserId();

    if (!userId) {
      console.error('Authentication failed: No user ID found');
      throw new Error('User not authenticated');
    }

    try {
      // Calculate default date range (from 3 months ago to today)
      const defaultStartDate = new Date();
      defaultStartDate.setMonth(defaultStartDate.getMonth() - 3);
      defaultStartDate.setDate(1);
      defaultStartDate.setHours(0, 0, 0, 0);

      const defaultEndDate = new Date();
      defaultEndDate.setHours(23, 59, 59, 999);

      let parsedStartDate = startDate ? new Date(startDate) : defaultStartDate;

      // If startDate is equal to or greater than today, subtract 3 months
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (parsedStartDate >= today) {
        parsedStartDate = new Date(parsedStartDate);
        parsedStartDate.setMonth(parsedStartDate.getMonth() - 3);
      }

      const parsedEndDate = endDate ? new Date(endDate) : defaultEndDate;

      // Buscar transações que podem ser parcelas
      // Por enquanto, vamos detectar padrões de descrição similares e valores similares
      const transactions = await prisma.transaction.findMany({
        where: {
          userId,
          type: 'EXPENSE',
          date: {
            gte: parsedStartDate,
            lte: parsedEndDate,
          },
        },
        orderBy: {
          date: 'desc',
        },
        take: 1000,
      });

      // Processar para identificar parcelas
      const processedTransactions = processInstallmentStats(transactions);
      const serializedTransactions = JSON.stringify(processedTransactions);
      return serializedTransactions;
    } catch (error) {
      console.error('Failed to get installment transactions:', error);
      return {
        error: true,
        message:
          'Ocorreu um erro ao buscar as parcelas - por favor, informe ao usuário para tentar novamente.',
        type: 'get_installments_error',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },
});

// Função auxiliar para processar estatísticas de parcelas
function processInstallmentStats(transactions: any[]) {
  // Agrupar transações por descrição similar e valor similar
  // (simulação básica - em produção seria mais sofisticado)
  const grouped: Record<string, any[]> = {};

  transactions.forEach((tx) => {
    // Normalizar descrição
    const normalizedDesc = (tx.description || tx.category || '').toLowerCase().trim();
    
    // Tentar encontrar grupo existente
    let found = false;
    for (const key in grouped) {
      const group = grouped[key];
      const firstTx = group[0];
      
      // Verificar se é similar (mesma categoria e valor similar)
      if (
        firstTx.category === tx.category &&
        Math.abs(firstTx.amount - tx.amount) / firstTx.amount < 0.1 // 10% de tolerância
      ) {
        group.push(tx);
        found = true;
        break;
      }
    }
    
    if (!found) {
      grouped[normalizedDesc] = [tx];
    }
  });

  // Processar grupos que parecem ser parcelas (múltiplas transações similares)
  const purchases: any[] = [];
  
  Object.values(grouped).forEach((group) => {
    if (group.length >= 2) {
      // Ordenar por data
      group.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      
      const totalAmount = group.reduce((sum, tx) => sum + tx.amount, 0);
      const purchaseDate = group[0].date;
      
      purchases.push({
        purchaseDate: purchaseDate.toISOString().split('T')[0],
        totalAmount,
        installments: group.map((tx, index) => ({
          description: tx.description || tx.category,
          amount: tx.amount,
          installmentNumber: index + 1,
          totalInstallments: group.length,
          dueDate: tx.date.toISOString().split('T')[0],
          category: tx.category,
          status: 'POSTED' as const,
        })),
      });
    }
  });

  const totalAmount = purchases.reduce((sum, p) => sum + p.totalAmount, 0);
  const totalInstallments = purchases.reduce((sum, p) => sum + p.installments.length, 0);

  return {
    summary: {
      totalAmount,
      totalInstallments,
      totalPurchases: purchases.length,
      installmentDistribution: [],
    },
    purchases: purchases.sort(
      (a, b) =>
        new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime(),
    ),
    instructions: {
      description:
        'Estatísticas e informações sobre compras parceladas. O sistema analisa transações similares.',
      dataStructure:
        'Os dados são organizados em um sumário geral e compras agrupadas por data.',
      importantFields: [
        'summary.totalAmount: valor total de todas as parcelas',
        'summary.totalInstallments: número total de parcelas',
        'summary.totalPurchases: número total de compras parceladas',
        'purchases: array de compras agrupadas por data',
      ],
      usage: [
        'Use summary para análises gerais de gastos parcelados',
        'Use purchases para análise detalhada de cada compra',
      ],
      bestPractices: [
        'Considere a data de compra para análises temporais',
        'Use o totalAmount de cada compra para análises de valor',
      ],
      commonUseCases: [
        'Análise de gastos parcelados por período',
        'Identificação de compras parceladas recentes',
        'Cálculo de valor total em parcelas',
      ],
    },
  };
}

