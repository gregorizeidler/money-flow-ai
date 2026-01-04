'use client';

import { useMemo } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Tag, 
  Calendar,
  Filter
} from 'lucide-react';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  type: 'CREDIT' | 'DEBIT';
}

interface TransactionsAnalyzerProps {
  transactions: Transaction[];
}

export function TransactionsAnalyzer({ transactions }: TransactionsAnalyzerProps) {
  const stats = useMemo(() => {
    const incomes = transactions.filter(t => t.type === 'CREDIT').reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'DEBIT').reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    const byCategory = transactions.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + Math.abs(t.amount);
      return acc;
    }, {} as Record<string, number>);

    return {
      totalIncomes: incomes,
      totalExpenses: expenses,
      balance: incomes - expenses,
      byCategory: Object.entries(byCategory).sort((a, b) => b[1] - a[1])
    };
  }, [transactions]);

  return (
    <div className="flex flex-col gap-6 p-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-200 dark:border-zinc-800">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white dark:bg-zinc-800 rounded-lg shadow-sm border border-zinc-100 dark:border-zinc-700">
          <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-1 text-sm font-medium">
            <ArrowUpCircle size={16} /> Receitas
          </div>
          <div className="text-xl font-bold">R$ {stats.totalIncomes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
        </div>
        
        <div className="p-4 bg-white dark:bg-zinc-800 rounded-lg shadow-sm border border-zinc-100 dark:border-zinc-700">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400 mb-1 text-sm font-medium">
            <ArrowDownCircle size={16} /> Despesas
          </div>
          <div className="text-xl font-bold">R$ {stats.totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-800 rounded-lg shadow-sm border border-zinc-100 dark:border-zinc-700">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-1 text-sm font-medium">
            <Filter size={16} /> Balanço
          </div>
          <div className="text-xl font-bold">R$ {stats.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
          <Tag size={16} className="text-zinc-400" /> Gastos por Categoria
        </h4>
        <div className="flex flex-wrap gap-2">
          {stats.byCategory.map(([category, amount]) => (
            <div 
              key={category}
              className="px-3 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs flex flex-col gap-0.5"
            >
              <span className="text-zinc-500 font-medium">{category}</span>
              <span className="font-bold">R$ {amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
          <Calendar size={16} className="text-zinc-400" /> Últimas Transações
        </h4>
        <div className="space-y-2">
          {transactions.slice(0, 5).map(t => (
            <div 
              key={t.id}
              className="flex items-center justify-between p-3 bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-lg"
            >
              <div className="flex flex-col">
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{t.description}</span>
                <span className="text-xs text-zinc-500">{format(new Date(t.date), "dd 'de' MMMM", { locale: ptBR })}</span>
              </div>
              <span className={`text-sm font-bold ${t.type === 'CREDIT' ? 'text-green-600' : 'text-red-600'}`}>
                {t.type === 'CREDIT' ? '+' : '-'} R$ {Math.abs(t.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

