'use client';

import { Check, Zap, Star, ShieldCheck, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function PricingPage() {
  const plans = [
    {
      name: 'Free',
      price: 'R$ 0',
      description: 'O essencial para começar.',
      features: [
        'Registro manual via WhatsApp/Telegram',
        'Dashboard básico (7 dias)',
        'Até 2 metas de sonhos',
        'Suporte da comunidade'
      ],
      cta: 'Começar Agora',
      highlight: false
    },
    {
      name: 'Premium',
      price: 'R$ 19,90',
      period: '/mês',
      description: 'Potencialize sua economia com IA.',
      features: [
        'Insights de IA Ilimitados',
        'Leitura de notas item a item (GPT-4o Vision)',
        'Conexão bancária automática (Open Banking)',
        'Metas e Orçamentos ilimitados',
        'Relatórios em PDF/Excel',
        'Assistente de Voz (Whisper + TTS)'
      ],
      cta: 'Seja Premium',
      highlight: true
    },
    {
      name: 'Família',
      price: 'R$ 34,90',
      period: '/mês',
      description: 'Controle total para toda a casa.',
      features: [
        'Tudo do plano Premium',
        'Até 5 membros da família',
        'Ranking e Gamificação familiar',
        'Visão unificada de gastos',
        'Painel exclusivo para administradores'
      ],
      cta: 'Assinar Família',
      highlight: false
    }
  ];

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 space-y-12 animate-in fade-in duration-1000">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-5xl font-black tracking-tighter">Escolha o seu nível.</h1>
        <p className="text-gray-400 text-lg font-medium">Invista na sua liberdade financeira com as ferramentas mais avançadas de IA do mercado.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
        {plans.map((plan) => (
          <Card 
            key={plan.name} 
            className={`relative rounded-[40px] overflow-hidden transition-all duration-500 hover:scale-[1.02] ${
              plan.highlight 
                ? 'bg-[#111113] border-blue-500/50 shadow-2xl shadow-blue-500/10 h-[650px]' 
                : 'bg-[#0d0d0f] border-white/5 h-[600px]'
            }`}
          >
            {plan.highlight && (
              <div className="absolute top-0 inset-x-0 bg-blue-500 text-white text-[10px] font-black uppercase tracking-[0.3em] py-2 text-center">
                Mais Popular
              </div>
            )}
            
            <CardContent className={`p-10 flex flex-col h-full ${plan.highlight ? 'pt-14' : ''}`}>
              <div className="mb-8">
                <h3 className="text-2xl font-black mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black tracking-tighter">{plan.price}</span>
                  <span className="text-gray-500 font-bold">{plan.period}</span>
                </div>
                <p className="text-gray-500 text-sm mt-3 font-medium">{plan.description}</p>
              </div>

              <div className="flex-1 space-y-4">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3">
                    <div className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${plan.highlight ? 'bg-blue-500/20' : 'bg-white/5'}`}>
                      <Check className={`w-3 h-3 ${plan.highlight ? 'text-blue-400' : 'text-gray-500'}`} />
                    </div>
                    <span className="text-sm text-gray-300 font-medium">{feature}</span>
                  </div>
                ))}
              </div>

              <Button 
                className={`mt-10 w-full py-7 rounded-2xl text-lg font-black transition-all duration-300 gap-2 ${
                  plan.highlight 
                    ? 'bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-500/20' 
                    : 'bg-white text-black hover:bg-gray-200'
                }`}
              >
                {plan.cta} <ArrowRight className="w-5 h-5" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Trust Section */}
      <div className="bg-[#111113] border border-white/5 rounded-[40px] p-12 flex flex-col md:flex-row justify-around items-center gap-8 text-center md:text-left">
        <div className="flex items-center gap-4">
          <ShieldCheck className="text-blue-500 w-10 h-10" />
          <div>
            <p className="font-black text-lg">Segurança Bancária</p>
            <p className="text-gray-500 text-sm font-medium">Dados criptografados de ponta a ponta.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Zap className="text-purple-500 w-10 h-10" />
          <div>
            <p className="font-black text-lg">IA de Última Geração</p>
            <p className="text-gray-500 text-sm font-medium">Equipado com OpenAI GPT-4o e Whisper.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Star className="text-yellow-500 w-10 h-10" />
          <div>
            <p className="font-black text-lg">Suporte de Elite</p>
            <p className="text-gray-500 text-sm font-medium">Atendimento prioritário para Premium.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

