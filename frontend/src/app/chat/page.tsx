'use client';

import { useState, useRef, useEffect } from 'react';
import { useChat } from 'ai/react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Paperclip, 
  Mic, 
  Bot, 
  User, 
  Sparkles,
  ChevronLeft,
  LayoutDashboard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SuggestionList } from '@/components/chat/Suggestions';
import { TransactionsAnalyzer } from '@/components/chat/TransactionsAnalyzer';
import { Artifact } from '@/components/artifacts/Artifact';
import { useArtifact } from '@/hooks/use-artifact';
import Link from 'next/link';

export default function ChatPage() {
  const [token, setToken] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { setArtifact } = useArtifact();

  // Integrar com o hook useChat do Vercel AI SDK
  const { 
    messages, 
    input, 
    handleInputChange, 
    handleSubmit, 
    isLoading,
    data: chatData,
    append
  } = useChat({
    api: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/chat`,
    headers: {
      'Authorization': `Bearer ${token}`
    },
    onResponse: (response) => {
      // Tratar metadados como abertura de artefatos
    },
    onFinish: (message) => {
      // Verificar se a IA sugeriu abrir um artefato
    }
  });

  useEffect(() => {
    const t = localStorage.getItem('dashboardToken');
    if (t) setToken(t);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const onSelectSuggestion = (suggestion: string) => {
    append({ role: 'user', content: suggestion });
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 z-10">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ChevronLeft size={20} />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold text-sm">MoneyFlow Assistant</h1>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Inteligência Financeira</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard">
            <Button variant="outline" size="sm" className="gap-2 text-xs border-zinc-200 dark:border-zinc-800">
              <LayoutDashboard size={14} /> Dashboard
            </Button>
          </Link>
        </div>
      </header>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth no-scrollbar"
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center max-w-md mx-auto space-y-6">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center">
              <Bot size={32} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Como posso te ajudar hoje?</h2>
              <p className="text-zinc-500 mt-2">Analise seus gastos, peça relatórios ou tire dúvidas sobre sua vida financeira.</p>
            </div>
            <div className="grid grid-cols-1 gap-2 w-full">
              {[
                "Quanto eu gastei este mês?",
                "Mostre meus gastos por categoria",
                "Quais são minhas parcelas futuras?",
                "Gere um relatório das minhas despesas",
                "Crie uma planilha de projeção de gastos"
              ].map((s, i) => (
                <button
                  key={i}
                  onClick={() => onSelectSuggestion(s)}
                  className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-left hover:border-blue-500 transition-all shadow-sm"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${
                m.role === 'user' ? 'bg-zinc-200 dark:bg-zinc-800' : 'bg-blue-600'
              }`}>
                {m.role === 'user' ? <User size={16} /> : <Bot size={16} className="text-white" />}
              </div>
              <div className="space-y-4">
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  m.role === 'user' 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                    : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm'
                }`}>
                  {m.content}
                </div>

                {/* Renderização Especial de Ferramentas */}
                {m.toolInvocations?.map((toolInvocation) => {
                  const { toolName, toolCallId, state } = toolInvocation;

                  if (state === 'result') {
                    if (toolName === 'getTransactions') {
                      return <TransactionsAnalyzer key={toolCallId} transactions={toolInvocation.result} />;
                    }
                    if (toolName === 'createDocument') {
                      return (
                        <div key={toolCallId} className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700">
                          <p className="text-xs font-medium text-zinc-500 mb-2 uppercase">Documento Gerado</p>
                          <Button 
                            size="sm" 
                            onClick={() => setArtifact({ 
                              isVisible: true, 
                              title: toolInvocation.result.title || 'Documento',
                              content: toolInvocation.result.content,
                              kind: toolInvocation.result.type || 'text'
                            })}
                          >
                            Abrir Visualização Lateral
                          </Button>
                        </div>
                      );
                    }
                  }
                  return null;
                })}
              </div>
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <Bot size={16} className="text-white animate-pulse" />
              </div>
              <div className="flex gap-1 items-center p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <form 
          onSubmit={handleSubmit}
          className="max-w-4xl mx-auto relative flex items-end gap-2"
        >
          <div className="relative flex-1 group">
            <Input
              value={input}
              onChange={handleInputChange}
              placeholder="Pergunte sobre seus gastos ou peça um relatório..."
              className="pr-12 py-6 bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-2xl focus-visible:ring-blue-500 transition-all"
            />
            <div className="absolute right-3 bottom-3 flex items-center gap-1">
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-zinc-600">
                <Mic size={18} />
              </Button>
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-zinc-600">
                <Paperclip size={18} />
              </Button>
            </div>
          </div>
          <Button 
            type="submit" 
            disabled={!input || isLoading}
            className="h-[52px] w-[52px] rounded-2xl bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20"
          >
            <Send size={20} />
          </Button>
        </form>
      </div>

      {/* Lateral Artifact View */}
      <Artifact />
    </div>
  );
}
