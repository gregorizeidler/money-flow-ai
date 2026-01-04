'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Target, 
  Plus, 
  ChevronRight, 
  TrendingUp, 
  Calendar,
  Zap,
  Star,
  ShieldCheck
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';

interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  icon: string;
}

export default function GoalsPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || (typeof window !== 'undefined' ? localStorage.getItem('dashboardToken') : null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetch('http://localhost:4000/api/goals', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setGoals(data);
      })
      .catch(err => console.error('Erro ao buscar metas:', err))
      .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  if (loading) return <div className="p-8 text-center">Carregando metas...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black tracking-tight">Metas de Sonhos</h1>
          <p className="text-gray-400 mt-2 font-medium">Transforme economia em realidade.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-500/20 rounded-2xl gap-2 px-6 py-6 h-auto text-lg font-bold">
          <Plus className="w-5 h-5" /> Criar Novo Sonho
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {goals.map((goal) => {
          const percent = (goal.currentAmount / goal.targetAmount) * 100;
          return (
            <Card key={goal.id} className="bg-[#111113] border-white/5 rounded-[32px] overflow-hidden group hover:border-blue-500/30 transition-all duration-500">
              <CardContent className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-16 h-16 bg-white/5 rounded-[24px] flex items-center justify-center text-4xl group-hover:scale-110 transition-transform duration-500 shadow-inner">
                    {goal.icon}
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-blue-400 font-black mb-1">Status</p>
                    <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-bold border border-blue-500/20">
                      Em progresso
                    </span>
                  </div>
                </div>

                <h3 className="text-2xl font-black mb-2">{goal.name}</h3>
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <p className="text-gray-500 text-xs font-bold uppercase mb-1">Acumulado</p>
                    <p className="text-xl font-black text-white">R$ {goal.currentAmount.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-500 text-xs font-bold uppercase mb-1">Meta</p>
                    <p className="text-sm font-bold text-gray-300">R$ {goal.targetAmount.toLocaleString()}</p>
                  </div>
                </div>

                <div className="relative h-4 bg-white/5 rounded-full overflow-hidden mb-6 border border-white/5">
                  <div 
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-600 to-blue-400 rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-gray-400 text-xs font-bold">
                    <Calendar className="w-3 h-3" />
                    {goal.deadline ? new Date(goal.deadline).toLocaleDateString() : 'Sem prazo'}
                  </div>
                  <p className="text-2xl font-black italic text-blue-500">{percent.toFixed(0)}%</p>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Card SaaS Upsell */}
        <Card className="bg-gradient-to-br from-purple-600/20 to-blue-600/20 border-dashed border-2 border-purple-500/30 rounded-[32px] p-8 flex flex-col items-center justify-center text-center group cursor-pointer hover:from-purple-600/30 hover:to-blue-600/30 transition-all duration-500">
          <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Zap className="text-purple-400 w-8 h-8 fill-purple-400" />
          </div>
          <h3 className="text-xl font-black mb-2">Desbloqueie Metas Ilimitadas</h3>
          <p className="text-gray-400 text-sm mb-6 font-medium">Assine o plano <strong>Premium</strong> e tenha consultoria de IA para realizar seus sonhos mais rápido.</p>
          <Button variant="outline" className="border-purple-500/50 text-purple-400 hover:bg-purple-500 hover:text-white rounded-xl font-bold">
            Ver Planos
          </Button>
        </Card>
      </div>

      {/* Insights Section */}
      <div className="bg-[#111113] border border-white/5 rounded-[40px] p-10 mt-12 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row gap-10 items-center">
          <div className="w-24 h-24 bg-blue-500/10 rounded-[32px] flex items-center justify-center flex-shrink-0 shadow-inner">
            <TrendingUp className="text-blue-500 w-12 h-12" />
          </div>
          <div className="flex-1">
            <h3 className="text-2xl font-black mb-4">Análise de Viabilidade IA</h3>
            <p className="text-gray-400 leading-relaxed font-medium">
              Com base nos seus gastos atuais de <span className="text-white">R$ 2.450/mês</span>, você pode atingir a meta da <span className="text-blue-400 font-bold italic">Viagem Japão</span> 2 meses antes do previsto se reduzir 15% das despesas na categoria "Restaurantes".
            </p>
          </div>
          <Button className="bg-white text-black hover:bg-gray-200 rounded-2xl px-8 py-4 font-black h-auto">
            Aplicar Ajuste Automático
          </Button>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[100px] -mr-32 -mt-32"></div>
      </div>
    </div>
  );
}

