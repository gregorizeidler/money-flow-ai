'use client';

import { useEffect, useState } from 'react';
import { useIsWebview } from '@/hooks/use-is-webview';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Calendar, 
  Sparkles, 
  RefreshCw, 
  Trophy,
  ArrowRight,
  ChevronRight,
  PlusCircle,
  Clock,
  ChevronLeft,
  Edit,
  Trash2,
  Settings,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useSearchParams } from 'next/navigation';

interface Stats {
  users: { total: number; active: number };
  transactions: { today: number; week: number; month: number };
  financials: { income: number; expense: number; balance: number };
  topCategories: Array<{ category: string; total: number }>;
  period: { month: number; year: number };
  user?: {
    name: string | null;
    phoneNumber: string;
    role: string;
    familyGroupId?: string | null;
    isFamilyAdmin?: boolean;
  };
}

interface Transaction {
  id: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  description: string | null;
  createdAt: string;
}

export default function DashboardContent({ apiUrl }: { apiUrl: string }) {
  const searchParams = useSearchParams();
  const isWebview = useIsWebview();
  const [token, setToken] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const t = searchParams.get('token') || localStorage.getItem('dashboardToken');
    if (t) setToken(t);
    else setLoading(false);
  }, [searchParams]);

  useEffect(() => {
    if (!token) return;
    setLoading(true);

    const headers = { 'Authorization': `Bearer ${token}` };

    Promise.all([
      fetch(`${apiUrl}/api/stats?month=${selectedMonth}&year=${selectedYear}`, { headers }).then(res => res.json()),
      fetch(`${apiUrl}/api/transactions/chart?days=7`, { headers }).then(res => res.json()),
      fetch(`${apiUrl}/api/transactions?limit=5`, { headers }).then(res => res.json())
    ]).then(([statsData, chartData, transData]) => {
      setStats(statsData);
      setChartData(chartData);
      setTransactions(transData.transactions || []);
    }).finally(() => setLoading(false));
  }, [token, selectedMonth, selectedYear]);

  if (loading) return (
    <div className="flex items-center justify-center h-[80vh]">
      <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
    </div>
  );

  if (!stats) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-center px-4">
      <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
        <Wallet className="w-10 h-10 text-red-500" />
      </div>
      <h2 className="text-2xl font-bold mb-2">Acesso Expirado</h2>
      <p className="text-gray-400 max-w-sm mb-8">O seu token de acesso expirou ou não é válido. Solicite um novo link via bot.</p>
      <Button className="bg-blue-600 hover:bg-blue-700">Solicitar Acesso</Button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header com Bento Grid Style */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-gray-400 mt-2 flex items-center gap-2 font-medium">
            <Calendar className="w-4 h-4 text-blue-500" />
            Período de {selectedMonth}/{selectedYear}
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="bg-[#111113] border-white/5 hover:bg-white/10 gap-2"
            onClick={() => {
              if (token) {
                window.location.href = `${apiUrl}/api/transactions/export?token=${token}`;
              }
            }}
          >
            <TrendingDown className="w-4 h-4" /> Exportar CSV
          </Button>
          <Button variant="outline" className="bg-[#111113] border-white/5 hover:bg-white/10 gap-2">
          <Button className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20 gap-2">
            <PlusCircle className="w-4 h-4" /> Novo Gasto
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Balanço Principal */}
        <div className="md:col-span-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-[32px] p-8 shadow-2xl shadow-blue-500/20 relative overflow-hidden group">
          <div className="relative z-10">
            <p className="text-blue-100 font-medium mb-1">Saldo Disponível</p>
            <h2 className="text-5xl font-black text-white tracking-tighter mb-8">
              R$ {stats.financials.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </h2>
            <div className="flex gap-8">
              <div>
                <p className="text-blue-200 text-sm mb-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Receitas
                </p>
                <p className="text-xl font-bold text-white">R$ {stats.financials.income.toFixed(2)}</p>
              </div>
              <div className="w-px h-10 bg-white/20 self-center"></div>
              <div>
                <p className="text-blue-200 text-sm mb-1 flex items-center gap-1">
                  <TrendingDown className="w-3 h-3" /> Despesas
                </p>
                <p className="text-xl font-bold text-white">R$ {stats.financials.expense.toFixed(2)}</p>
              </div>
            </div>
          </div>
          <Wallet className="absolute -right-4 -bottom-4 w-48 h-48 text-white/10 group-hover:scale-110 transition-transform duration-500" />
        </div>

        {/* Card IA Insights */}
        <div className="md:col-span-2 bg-[#111113] border border-white/5 rounded-[32px] p-8 relative overflow-hidden group">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <Sparkles className="text-purple-400 w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold">Insights MoneyFlow IA</h3>
          </div>
          <div className="space-y-4">
            {stats.insights && stats.insights.length > 0 ? (
              stats.insights.map((insight: string, index: number) => (
                <div key={index} className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-colors">
                  <p className="text-sm text-gray-300 leading-relaxed">
                    "{insight}"
                  </p>
                </div>
              ))
            ) : (
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <p className="text-sm text-gray-400">
                  Registre mais transações para receber insights personalizados!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Gráfico Principal */}
        <div className="md:col-span-3 bg-[#111113] border border-white/5 rounded-[32px] p-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold">Fluxo de Caixa</h3>
            <div className="flex gap-2">
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div> Receitas
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <div className="w-3 h-3 rounded-full bg-red-500"></div> Despesas
              </div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#4b5563', fontSize: 12 }}
                  tickFormatter={(val) => new Date(val).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111113', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="income" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Categorias */}
        <div className="bg-[#111113] border border-white/5 rounded-[32px] p-8">
          <h3 className="text-xl font-bold mb-8">Categorias</h3>
          <div className="space-y-6">
            {stats.topCategories.slice(0, 4).map((cat, i) => (
              <div key={cat.category} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 capitalize">{cat.category}</span>
                  <span className="font-bold">R$ {cat.total.toFixed(0)}</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${['bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500'][i]}`}
                    style={{ width: `${Math.min(100, (cat.total / stats.financials.expense) * 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Transações Recentes */}
        <div className="md:col-span-4 bg-[#111113] border border-white/5 rounded-[32px] p-8 overflow-hidden">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold">Histórico Recente</h3>
            <Button variant="link" className="text-blue-500 p-0 h-auto hover:no-underline flex items-center gap-1 group">
              Ver tudo <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
          <div className="space-y-2">
            {transactions.map(t => (
              <div key={t.id} className="flex items-center justify-between p-4 hover:bg-white/[0.02] rounded-2xl transition-colors border border-transparent hover:border-white/5 group">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg shadow-inner ${
                    t.type === 'INCOME' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                  }`}>
                    {t.type === 'INCOME' ? '↓' : '↑'}
                  </div>
                  <div>
                    <p className="font-bold text-gray-100">{t.description || t.category}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(t.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-black text-lg ${t.type === 'INCOME' ? 'text-green-500' : 'text-white'}`}>
                    {t.type === 'INCOME' ? '+' : '-'} R$ {t.amount.toFixed(2)}
                  </p>
                  <p className="text-[10px] uppercase tracking-widest text-gray-600 font-bold">{t.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
