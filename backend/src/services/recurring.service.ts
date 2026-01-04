// Detecção inteligente de gastos recorrentes

import { prisma } from './finance.js';

interface RecurringExpense {
  name: string;
  amount: number;
  category: string;
  frequency: 'monthly' | 'weekly' | 'biweekly' | 'irregular';
  confidence: number; // 0-1
  lastOccurrence: Date;
  occurrences: number;
}

// Normaliza descrição para comparação
function normalizeDescription(description: string | null): string {
  if (!description) return '';
  
  return description
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, '') // Remove pontuação
    .replace(/\s+/g, ' ') // Normaliza espaços
    .substring(0, 50); // Limita tamanho
}

// Calcula similaridade entre duas strings (Levenshtein simplificado)
function similarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 1.0;
  
  const distance = levenshteinDistance(longer, shorter);
  return (longer.length - distance) / longer.length;
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
}

// Detecta frequência baseada em datas
function detectFrequency(dates: Date[]): { frequency: RecurringExpense['frequency']; confidence: number } {
  if (dates.length < 2) {
    return { frequency: 'irregular', confidence: 0 };
  }

  const sortedDates = dates.sort((a, b) => a.getTime() - b.getTime());
  const intervals: number[] = [];
  
  for (let i = 1; i < sortedDates.length; i++) {
    const diffDays = (sortedDates[i].getTime() - sortedDates[i - 1].getTime()) / (1000 * 60 * 60 * 24);
    intervals.push(diffDays);
  }

  const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - avgInterval, 2), 0) / intervals.length;
  const stdDev = Math.sqrt(variance);

  // Se desvio padrão é baixo, é recorrente
  if (stdDev < 3) {
    if (avgInterval >= 28 && avgInterval <= 31) {
      return { frequency: 'monthly', confidence: 1 - (stdDev / avgInterval) };
    } else if (avgInterval >= 6 && avgInterval <= 8) {
      return { frequency: 'weekly', confidence: 1 - (stdDev / avgInterval) };
    } else if (avgInterval >= 13 && avgInterval <= 15) {
      return { frequency: 'biweekly', confidence: 1 - (stdDev / avgInterval) };
    }
  }

  return { frequency: 'irregular', confidence: 0.3 };
}

export async function detectRecurringExpenses(userId: string, limit: number = 10): Promise<RecurringExpense[]> {
  // Buscar todas as despesas do usuário
  const expenses = await prisma.transaction.findMany({
    where: {
      userId,
      type: 'EXPENSE',
    },
    orderBy: {
      date: 'desc',
    },
  });

  // Agrupar por descrição normalizada e categoria
  const groups: Map<string, {
    transactions: typeof expenses;
    normalizedName: string;
  }> = new Map();

  for (const expense of expenses) {
    const normalized = normalizeDescription(expense.description);
    const key = `${normalized}_${expense.category}`;
    
    if (!groups.has(key)) {
      groups.set(key, {
        transactions: [],
        normalizedName: normalized,
      });
    }
    
    groups.get(key)!.transactions.push(expense);
  }

  // Filtrar grupos com pelo menos 2 ocorrências
  const recurring: RecurringExpense[] = [];

  for (const [key, group] of groups.entries()) {
    if (group.transactions.length < 2) continue;

    const amounts = group.transactions.map(t => t.amount);
    const avgAmount = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    
    // Verificar se valores são similares (dentro de 10% de variação)
    const amountVariance = amounts.every(amount => 
      Math.abs(amount - avgAmount) / avgAmount < 0.1
    );

    if (!amountVariance) continue;

    const dates = group.transactions.map(t => new Date(t.date || t.createdAt));
    const { frequency, confidence } = detectFrequency(dates);

    // Só incluir se confiança > 0.5 ou se tiver muitas ocorrências
    if (confidence > 0.5 || group.transactions.length >= 3) {
      recurring.push({
        name: group.transactions[0].description || group.transactions[0].category,
        amount: Math.round(avgAmount * 100) / 100,
        category: group.transactions[0].category,
        frequency,
        confidence: Math.min(1, confidence + (group.transactions.length - 2) * 0.1),
        lastOccurrence: dates[0],
        occurrences: group.transactions.length,
      });
    }
  }

  // Ordenar por confiança e ocorrências
  return recurring
    .sort((a, b) => {
      const scoreA = a.confidence * a.occurrences;
      const scoreB = b.confidence * b.occurrences;
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

