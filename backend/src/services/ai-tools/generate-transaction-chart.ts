import { tool, generateObject } from 'ai';
import { z } from 'zod';
import { prisma } from '../finance.js';
import { toolDescriptions } from './tool-descriptions.js';
import { createOpenAI } from '@ai-sdk/openai';
import { getCurrentUserId } from '../context.js';

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

const chartGenerationSchema = z.object({
  groupBy: z.enum([
    'day',
    'week',
    'month',
    'year',
    'category',
    'type',
  ]),
  metric: z.enum(['sum', 'count', 'average']).default('sum'),
  filters: z
    .object({
      onlyExpenses: z.boolean().optional(),
      onlyIncome: z.boolean().optional(),
      topN: z.number().optional(),
      categories: z.array(z.string()).optional(),
    })
    .optional(),
  chartType: z.enum(['bar', 'line']),
  title: z.string(),
  subtitle: z.string().optional(),
});

export const generateTransactionChart = tool({
  description: toolDescriptions.generateTransactionCharts,
  parameters: z.object({
    userRequest: z.string().describe('O que o usuário quer visualizar'),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    categories: z.array(z.string()).optional(),
  }),
  execute: async ({ userRequest, startDate, endDate, categories }) => {
    const userId = getCurrentUserId();

    if (!userId) {
      throw new Error('User not authenticated');
    }

    try {
      // Buscar transações
      const defaultStartDate = new Date();
      defaultStartDate.setMonth(defaultStartDate.getMonth() - 3);
      defaultStartDate.setDate(1);
      defaultStartDate.setHours(0, 0, 0, 0);

      const defaultEndDate = new Date();
      defaultEndDate.setHours(23, 59, 59, 999);

      const parsedStartDate = startDate ? new Date(startDate) : defaultStartDate;
      const parsedEndDate = endDate ? new Date(endDate) : defaultEndDate;

      const where: any = {
        userId,
        date: {
          gte: parsedStartDate,
          lte: parsedEndDate,
        },
      };

      if (categories && categories.length > 0) {
        where.category = { in: categories };
      }

      const transactions = await prisma.transaction.findMany({
        where,
        orderBy: { date: 'desc' },
        take: 1000,
      });

      if (transactions.length === 0) {
        return {
          success: false,
          error: 'Nenhuma transação encontrada para gerar o gráfico',
        };
      }

      // Gerar configuração do gráfico com IA
      const chartConfig = await generateObject({
        model: openai('gpt-4o-mini'),
        schema: chartGenerationSchema,
        system: 'Você é um especialista em visualização de dados financeiros. Gere configurações precisas para gráficos.',
        prompt: `
        Analise o pedido do usuário e gere a configuração completa para o gráfico.
        
        Pedido do usuário: "${userRequest}"
        
        Dados disponíveis:
        - ${transactions.length} transações
        - Período: ${parsedStartDate.toLocaleDateString('pt-BR')} a ${parsedEndDate.toLocaleDateString('pt-BR')}
        
        Determine:
        1. Como agrupar os dados (groupBy)
        2. Qual métrica usar (sum, count, average)
        3. Tipo de gráfico (bar ou line)
        4. Filtros necessários
        5. Título e subtítulo apropriados em português
        `,
        temperature: 0.2,
      });

      // Processar dados
      const processedData = processTransactions(transactions, chartConfig.object);

      return {
        success: true,
        chart: {
          chartType: chartConfig.object.chartType,
          data: processedData,
          config: {
            xAxisKey: 'label',
            yAxisKey: 'value',
            title: chartConfig.object.title,
            subtitle: chartConfig.object.subtitle,
            colors: { primary: '#3b82f6' },
            formatting: { prefix: 'R$ ', decimals: 2, abbreviated: true },
          },
          summary: {
            totalValue: processedData.reduce((sum, item) => sum + item.value, 0),
            averageValue: processedData.length > 0
              ? processedData.reduce((sum, item) => sum + item.value, 0) / processedData.length
              : 0,
            period: 'Período completo',
            dataPoints: processedData.length,
          },
        },
        message: `✅ Gráfico gerado com sucesso! Visualizando ${transactions.length} transações.`,
      };
    } catch (error) {
      console.error('[generateTransactionChart] Erro:', error);
      return {
        success: false,
        error: 'Erro ao gerar gráfico',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },
});

function processTransactions(
  transactions: any[],
  config: z.infer<typeof chartGenerationSchema>
): Array<{ label: string; value: number }> {
  const { groupBy, metric, filters } = config;

  let filtered = [...transactions];

  if (filters?.onlyExpenses) {
    filtered = filtered.filter((t) => t.type === 'EXPENSE');
  }
  if (filters?.onlyIncome) {
    filtered = filtered.filter((t) => t.type === 'INCOME');
  }
  if (filters?.categories?.length) {
    filtered = filtered.filter((t) => filters.categories!.includes(t.category));
  }

  // Agrupar
  const grouped: Record<string, any[]> = {};
  filtered.forEach((tx) => {
    let key = '';
    const date = new Date(tx.date);

    switch (groupBy) {
      case 'day':
        key = date.toLocaleDateString('pt-BR');
        break;
      case 'week':
        const week = getWeekNumber(date);
        key = `Sem ${week}/${date.getFullYear()}`;
        break;
      case 'month':
        key = `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
        break;
      case 'year':
        key = date.getFullYear().toString();
        break;
      case 'category':
        key = tx.category || 'Outros';
        break;
      case 'type':
        key = tx.type === 'INCOME' ? 'Receitas' : 'Despesas';
        break;
    }

    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(tx);
  });

  // Calcular métricas
  const processed = Object.entries(grouped).map(([label, group]) => {
    let value = 0;
    switch (metric) {
      case 'sum':
        value = group.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
        break;
      case 'count':
        value = group.length;
        break;
      case 'average':
        value = group.length > 0
          ? group.reduce((sum, tx) => sum + Math.abs(tx.amount), 0) / group.length
          : 0;
        break;
    }
    return { label, value: parseFloat(value.toFixed(2)) };
  });

  // Ordenar
  const isDateGrouping = ['day', 'week', 'month', 'year'].includes(groupBy);
  return isDateGrouping
    ? processed.sort((a, b) => a.label.localeCompare(b.label))
    : processed.sort((a, b) => b.value - a.value);
}

function getWeekNumber(date: Date): number {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

