// Análise Preditiva de Gastos com IA

import { prisma } from './finance.js';
import OpenAI from 'openai';
import { getCached } from './cache.service.js';
import { logContext } from '../utils/logger.js';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

interface Prediction {
  month: number;
  year: number;
  predicted: number;
  confidence: number;
  factors: string[];
}

interface MonthlyHistory {
  month: number;
  year: number;
  total: number;
  income: number;
  expense: number;
}

/**
 * Prever gastos dos próximos meses baseado em histórico
 */
export async function predictMonthlyExpenses(
  userId: string,
  months: number = 3
): Promise<Prediction[]> {
  const cacheKey = `prediction:${userId}:${months}`;

  return await getCached(
    cacheKey,
    async () => {
      const startTime = Date.now();
      
      // Buscar histórico dos últimos 12 meses
      const history = await getTransactionHistory(userId, 12);
      
      if (history.length < 3) {
        // Não tem histórico suficiente
        return [];
      }

      const historyText = history
        .map(h => `${h.month}/${h.year}: Receitas R$ ${h.income.toFixed(2)}, Despesas R$ ${h.expense.toFixed(2)}, Total R$ ${h.total.toFixed(2)}`)
        .join('\n');

      const now = new Date();
      const prompt = `Você é um analista financeiro especializado. Analise o histórico financeiro abaixo e preveja os gastos dos próximos ${months} meses.

HISTÓRICO (últimos 12 meses):
${historyText}

Mês atual: ${now.getMonth() + 1}/${now.getFullYear()}

Considere:
- Sazonalidade (ex: dezembro tem mais gastos, janeiro tem menos)
- Tendências de aumento/diminuição
- Padrões mensais identificados
- Média histórica
- Variação sazonal

Responda APENAS em JSON no formato:
{
  "predictions": [
    {
      "month": 1,
      "year": 2025,
      "predicted": 2500.50,
      "confidence": 0.85,
      "factors": ["sazonalidade", "tendência de aumento"]
    }
  ]
}

Seja conservador nas previsões. Confidence deve ser entre 0.5 e 1.0.`;

      try {
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          temperature: 0.3 // Mais determinístico para previsões
        });

        const content = completion.choices[0].message.content || '{"predictions": []}';
        const data = JSON.parse(content);
        
        const predictions: Prediction[] = Array.isArray(data.predictions) 
          ? data.predictions 
          : [];

        logContext.performance('predictMonthlyExpenses', Date.now() - startTime, { 
          userId, 
          months,
          predictionsCount: predictions.length 
        });

        return predictions;
      } catch (error: any) {
        logContext.error(error, { userId, months });
        return [];
      }
    },
    3600 // Cache por 1 hora
  );
}

/**
 * Obter histórico de transações por mês
 */
async function getTransactionHistory(
  userId: string,
  months: number
): Promise<MonthlyHistory[]> {
  const now = new Date();
  const history: MonthlyHistory[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      },
      select: {
        type: true,
        amount: true
      }
    });

    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
      if (t.type === 'INCOME') {
        income += t.amount;
      } else {
        expense += t.amount;
      }
    });

    history.push({
      month,
      year,
      total: income - expense,
      income,
      expense
    });
  }

  return history;
}

/**
 * Comparar previsão com realidade
 */
export async function comparePredictionWithReality(
  userId: string,
  month: number,
  year: number
): Promise<{
  predicted: number;
  actual: number;
  difference: number;
  accuracy: number;
}> {
  const predictions = await predictMonthlyExpenses(userId, 12);
  const prediction = predictions.find(p => p.month === month && p.year === year);

  if (!prediction) {
    throw new Error('Previsão não encontrada para este período');
  }

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    },
    select: {
      type: true,
      amount: true
    }
  });

  let actual = 0;
  transactions.forEach(t => {
    if (t.type === 'EXPENSE') {
      actual += t.amount;
    }
  });

  const difference = actual - prediction.predicted;
  const accuracy = 1 - Math.abs(difference) / Math.max(actual, prediction.predicted);

  return {
    predicted: prediction.predicted,
    actual,
    difference,
    accuracy: Math.max(0, accuracy)
  };
}

