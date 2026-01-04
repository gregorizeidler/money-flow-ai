# 🚀 MoneyFlow

> **Plataforma SaaS de gestão financeira pessoal e familiar impulsionada por Inteligência Artificial de última geração.**

![MoneyFlow Hero](docs/hero.png)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-purple.svg)](https://openai.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue.svg)](https://www.postgresql.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)

---

## 📖 Sobre o Projeto

O **MoneyFlow** é uma plataforma completa de gestão financeira que elimina a fricção no registro de despesas através de múltiplos canais de comunicação (WhatsApp e Telegram) e o poder da **OpenAI** (GPT-4o, Whisper, Vision e TTS).

### 🎯 O Problema que Resolvemos

A maioria das pessoas falha no controle financeiro por **falta de disciplina** ou **complexidade das ferramentas**:
- Planilhas são chatas de preencher
- Apps tradicionais exigem muitos cliques
- O controle familiar é desorganizado

O **MoneyFlow** resolve isso tornando o registro de gastos tão natural quanto conversar com um amigo.

---

## 🏗️ Arquitetura do Sistema

```mermaid
graph TB
    subgraph "📱 Canais de Entrada"
        WA[📱 WhatsApp Bot<br/>Baileys<br/>Porta: Conexão QR]
        TG[💬 Telegram Bot<br/>Telegraf<br/>Porta: Webhook]
        WEB[🌐 Dashboard Web<br/>Next.js 15<br/>Porta: 3000]
    end

    subgraph "⚙️ Backend API"
        API[Express API<br/>Porta: 4000<br/>REST + WebSocket]
        WS[WebSocket Server<br/>Socket.io<br/>QR Code em Tempo Real]
    end

    subgraph "🤖 Serviços Core"
        AI[🤖 OpenAI Service<br/>GPT-4o, Whisper, Vision, TTS]
        FIN[💰 Finance Service<br/>Transações & Balanço]
        GAM[🎮 Gamification<br/>XP, Níveis, Conquistas]
        FAM[👨‍👩‍👧‍👦 Family Service<br/>Grupos Familiares]
        GOAL[🎯 Goals Service<br/>Metas de Sonhos]
        PLAN[📊 Planning Service<br/>Orçamentos & Planos]
        AUTH[🔐 Auth Service<br/>Chaves de Acesso]
        PLUG[🔗 Pluggy Service<br/>Open Banking Brasil]
    end

    subgraph "💾 Camada de Dados"
        PR[Prisma ORM<br/>Type-Safe Queries]
        PG[(PostgreSQL<br/>Database<br/>Porta: 5432)]
    end

    WA -->|HTTP/WebSocket| API
    TG -->|HTTP/Webhook| API
    WEB -->|HTTP| API
    WEB <-->|Socket.io| WS
    
    API --> AI
    API --> FIN
    API --> GAM
    API --> FAM
    API --> GOAL
    API --> PLAN
    API --> AUTH
    API --> PLUG
    
    FIN --> PR
    GAM --> PR
    FAM --> PR
    GOAL --> PR
    PLAN --> PR
    AUTH --> PR
    PLUG --> PR
    PR --> PG
    
    PLUG -.->|API Externa| PLUGGY[🔗 Pluggy API<br/>Open Banking]

    style AI fill:#10a37f,stroke:#fff,stroke-width:3px,color:#fff
    style PG fill:#336791,stroke:#fff,stroke-width:2px,color:#fff
    style WEB fill:#000000,stroke:#fff,stroke-width:2px,color:#fff
    style WA fill:#25d366,stroke:#fff,stroke-width:2px,color:#fff
    style TG fill:#0088cc,stroke:#fff,stroke-width:2px,color:#fff
    style API fill:#ff6b6b,stroke:#fff,stroke-width:2px,color:#fff
    style GAM fill:#ffd93d,stroke:#333,stroke-width:2px,color:#333
    style FAM fill:#6bcf7f,stroke:#fff,stroke-width:2px,color:#fff
    style PLUG fill:#4a90e2,stroke:#fff,stroke-width:2px,color:#fff
    style PLUGGY fill:#4a90e2,stroke:#fff,stroke-width:2px,color:#fff
    style PLUG fill:#4a90e2,stroke:#fff,stroke-width:2px,color:#fff
    style PLUGGY fill:#4a90e2,stroke:#fff,stroke-width:2px,color:#fff
```

---

## ✨ Funcionalidades Principais

### 1. 🤖 Processamento Multimodal com IA

O MoneyFlow suporta **3 formas** de registro de transações, todas processadas pela OpenAI:

#### 📝 **Texto Natural**
```
Usuário: "Gastei 50 reais em pizza"
Bot: ✅ Registrado! Categoria: bares e restaurantes. +10 XP
```

#### 🎤 **Áudio (Whisper)**
```
Usuário: [Envia áudio] "Recebi 3000 de salário"
Bot: Transcreve → Processa → Registra como INCOME
```

#### 📸 **Nota Fiscal (GPT-4o Vision)**
```
Usuário: [Envia foto da nota]
Bot: Extrai valor total, estabelecimento, categoria e itens
```

### 2. 🎮 Sistema de Gamificação

- **XP (Experiência):** Ganhe pontos a cada transação registrada (+10 XP por transação)
- **Níveis:** Sistema progressivo (não linear):
  - Level 1: 0-99 XP
  - Level 2: 100-249 XP
  - Level 3: 250-449 XP
  - Level 4: 450-699 XP
  - Level 5+: XP necessário aumenta progressivamente
- **Streaks:** Mantenha dias consecutivos de uso (até 48h entre atividades)
- **Conquistas:** Desbloqueie badges automaticamente:
  - 🎯 **Primeiro Passo** (+50 XP) - Primeira transação registrada
  - 🔥 **Semana Completa** (+100 XP) - Streak de 7 dias consecutivos
  - 👑 **Mestre do Controle** (+200 XP) - Ficou dentro do orçamento em 28 de 30 dias consecutivos
  - 💰 **Poupador** (+150 XP) - Teve mais receitas que despesas no mês atual

### 3. 👨‍👩‍👧‍👦 Grupos Familiares

- Crie grupos familiares com código de convite único (6 caracteres hexadecimais)
- Visão unificada de gastos de todos os membros
- Ranking familiar por XP e nível
- Painel administrativo exclusivo para admins
- Planos de orçamento compartilhados com aprovação de admin
- Relatórios detalhados por membro e por categoria

### 4. 📊 Dashboard Inteligente

Interface moderna em **Dark Mode** com:
- **Bento Grid Layout:** Visualização organizada de dados
- **Gráficos Interativos:** Receitas vs Despesas (últimos 7 dias) usando Recharts
- **Top Categorias:** Ranking de gastos por categoria
- **Insights de IA:** Conselhos automáticos e acionáveis baseados em:
  - Receitas vs Despesas
  - Taxa de poupança
  - Top categorias com percentuais
  - Metas financeiras e progresso
- **Detecção Inteligente de Gastos Recorrentes:** 
  - Algoritmo avançado que detecta padrões
  - Normalização de descrições
  - Detecção de frequência (mensal, semanal, quinzenal)
  - Cálculo de confiança do padrão
  - Tolerância a variações de valor (até 10%)
- **Histórico Completo:** Lista paginada de todas as transações
- **Exportação CSV:** Exporte seus dados para análise externa

### 5. 🎯 Metas de Sonhos

- Crie metas financeiras (ex: "Viagem Japão - R$ 15.000")
- Acompanhe progresso em tempo real
- Visualize percentual de conclusão
- Defina prazos e ícones personalizados
- Atualize progresso manualmente ou automaticamente

### 6. 📊 Planejamento Financeiro

- Crie planos de orçamento por categoria
- Suporte a valores fixos (R$) ou percentuais (%)
- Planos pessoais ou familiares (com aprovação de admin)
- Status: ACTIVE (aprovado), PENDING (aguardando), REJECTED (rejeitado)
- Acompanhamento em tempo real com barras de progresso
- Alertas quando próximo do limite (90% do orçamento)

### 7. 💎 Sistema SaaS (Planos)

- **FREE:** Registro manual, dashboard básico, processamento básico de IA
- **PREMIUM:** IA ilimitada, resposta por voz (TTS) no WhatsApp e Telegram, análise detalhada de notas com GPT-4o Vision, insights avançados
- **FAMILY:** Tudo do Premium + múltiplos membros e ranking familiar
- Integração com Stripe (real quando configurado, mock em desenvolvimento)
- Webhook automático com verificação de assinatura
- Cancelamento de planos via Stripe

### 8. 🔍 Detecção Inteligente de Gastos Recorrentes

Algoritmo avançado que identifica padrões de gastos automaticamente:
- Normalização de descrições (remove pontuação, case-insensitive)
- Algoritmo de similaridade (Levenshtein)
- Detecção de frequência (mensal, semanal, quinzenal)
- Cálculo de confiança baseado em ocorrências e regularidade
- Tolerância a variações de valor (até 10%)
- Retornado em `/api/stats` como `recurringExpenses`

### 9. 📊 Analytics Avançado e Predições com IA

Sistema completo de análise financeira e predição:
- **Tendências Temporais:** Análise de receitas, despesas e saldo ao longo dos meses
- **Comparações Inteligentes:** Comparação automática com mês anterior e ano anterior
- **Crescimento de Categorias:** Identificação de categorias em crescimento ou declínio
- **Predição de Gastos:** Previsão dos próximos 3 meses usando GPT-4o-mini baseado em histórico
- **Cache Inteligente:** Resultados cacheados para melhor performance
- **Limites por Plano:** FREE (10 análises/hora), PREMIUM (200/hora), FAMILY (500/hora)

### 10. 🔗 Integração Bancária (Pluggy - Open Banking Brasil)

- **Conexão Automática:** Conecte suas contas bancárias via widget Pluggy
- **Sincronização Automática:** Transações sincronizadas automaticamente a cada hora
- **Sincronização Manual:** Sincronize quando quiser via API
- **Categorização Inteligente:** IA categoriza automaticamente as transações importadas
- **Deduplicação:** Evita transações duplicadas automaticamente
- **Múltiplas Contas:** Conecte várias contas bancárias
- **Status em Tempo Real:** Acompanhe status das conexões

**Bancos Suportados:** Nubank, Itaú, Bradesco, Banco do Brasil, Santander, e mais de 100 instituições via Pluggy.

### 11. 🔐 Controle de Acesso e Autenticação

- **Sistema de Chaves de Acesso:** Controle de usuários via chaves únicas (AccessKey)
- **Fila de Espera:** Usuários podem se cadastrar por email para aguardar liberação
- **Tokens de Dashboard:** Tokens únicos por usuário para acesso ao dashboard web
- **Autenticação Multi-Camada:**
  - Bearer Token para APIs web
  - API Keys para acesso programático (PREMIUM/FAMILY)
  - Autenticação via header `x-bot-secret` para bots
  - Autenticação admin via role `ADMIN` ou header `x-admin-secret`
- **Sistema de Sessões:** Gerenciamento de estado de conversação para wizards e fluxos interativos

### 12. 🔑 API Keys e Acesso Programático

- **Geração de API Keys:** Usuários PREMIUM e FAMILY podem gerar chaves de API
- **Formato:** `sk-` seguido de 32 caracteres alfanuméricos
- **Endpoints Públicos:** Acesso via API Key aos seguintes recursos:
  - `/api/public/accounts` - Listar contas bancárias
  - `/api/public/transactions` - Buscar transações com filtros
  - `/api/public/balance` - Obter saldo consolidado
  - `/api/public/installments` - Listar parcelas e prestações
  - `/api/public/bills` - Obter faturas vencidas/fechadas
  - `/api/public/bill-summary` - Resumo da fatura atual
- **Gerenciamento:** Criar, listar e revogar API keys via dashboard
- **Segurança:** Keys são mostradas apenas uma vez na criação

### 13. 🔄 Sistema de Filas e Processamento Assíncrono

- **BullMQ:** Sistema de filas baseado em Redis para processamento assíncrono
- **Fila de Transações:** Processamento em background de transações via texto, áudio ou imagem
- **Concorrência:** Processa até 5 jobs simultaneamente
- **Retry Automático:** Até 3 tentativas com backoff exponencial
- **Limpeza Automática:** Jobs completos mantidos por 24h, falhas por 7 dias
- **Status de Jobs:** Rastreamento de status, progresso e resultados

### 14. 📡 Sistema de Eventos (Event-Driven Architecture)

- **Event Bus:** Sistema de eventos baseado em EventEmitter
- **Eventos Disponíveis:**
  - `transaction.created` - Transação criada (invalida cache, verifica conquistas, alertas de orçamento)
  - `transaction.updated` - Transação atualizada (invalida cache)
  - `transaction.deleted` - Transação deletada (invalida cache)
  - `achievement.unlocked` - Conquista desbloqueada (envia notificação via WebSocket)
  - `budget.alert` - Alerta de orçamento próximo do limite (90% do orçamento)
  - `budget.exceeded` - Orçamento excedido (envia notificação)
  - `goal.reached` - Meta atingida (envia notificação de parabéns)
  - `goal.progress` - Progresso na meta (atualiza percentual)
  - `bank.sync.complete` - Sincronização bancária concluída (notifica usuário)
  - `bank.sync.error` - Erro na sincronização (marca conta como ERROR)
  - `family.member.joined` - Novo membro na família (notifica todos os membros)
  - `family.invite.sent` - Convite enviado (notifica destinatário)
  - `user.level.up` - Usuário subiu de nível (envia notificação)
  - `user.streak.updated` - Streak atualizado (mantém, incrementa ou reseta)
  - `subscription.activated` - Assinatura ativada (atualiza plano do usuário)
  - `subscription.cancelled` - Assinatura cancelada (reverte para FREE)
- **Listeners Automáticos:** 
  - Cache invalidation em eventos de transação
  - Notificações em tempo real via WebSocket
  - Verificação automática de conquistas
  - Alertas de orçamento
  - Broadcast para família em eventos relevantes
- **Event Bus Pattern:** Sistema baseado em EventEmitter para desacoplamento
- **Wildcard Listener:** Listener `*` para log de todos os eventos

### 15. 🔔 Sistema de Notificações em Tempo Real

- **WebSocket:** Notificações push via Socket.io
- **Tipos de Notificação:**
  - Transações registradas
  - Conquistas desbloqueadas
  - Alertas de orçamento
  - Metas atingidas
  - Sincronização bancária
  - Eventos familiares
- **Notificações Familiares:** Broadcast para todos os membros do grupo
- **Tempo Real:** Notificações instantâneas sem necessidade de refresh

### 16. 💾 Sistema de Cache Inteligente

- **Redis Opcional:** Cache baseado em Redis quando disponível
- **Fallback em Memória:** Cache em memória se Redis não estiver disponível
- **Invalidação Automática:** Cache invalidado automaticamente em eventos relevantes
- **TTL Configurável:** Tempo de vida configurável por tipo de dado
- **Performance:** Cache de análises pesadas e predições para melhor performance

### 17. 🤖 Ferramentas de IA Avançadas

O sistema inclui um conjunto completo de ferramentas de IA para análise financeira:

#### Ferramentas Financeiras:
- **getAccounts:** Lista todas as contas bancárias conectadas
- **getTransactions:** Busca transações com filtros avançados (período, categoria, valor, tipo)
- **getBalance:** Saldo consolidado de todas as contas
- **getInstallments:** Análise de compras parceladas e cronograma de pagamentos
- **getBills:** Faturas de cartão vencidas/fechadas
- **getBillSummary:** Resumo da fatura atual do cartão
- **manualUpdate:** Força sincronização manual de todas as contas
- **generateTransactionChart:** Gera gráficos visuais de transações

#### Ferramentas de Conteúdo:
- **createDocument:** Cria documentos de texto, código ou planilhas
- **updateDocument:** Atualiza documentos existentes
- **requestSuggestions:** Gera sugestões de melhoria para documentos

#### Ferramentas Auxiliares:
- **getWeather:** Informações meteorológicas
- **searchWeb:** Busca na web usando Tavily API
- **getApiKeyInfo:** Informações sobre API keys
- **generatePix:** Gera código PIX Copia e Cola para pagamentos (formato EMV QR Code)

### 18. 🔌 MCP Server (Model Context Protocol)

- **Servidor MCP:** Permite que editores (Cursor, Claude Code) acessem dados financeiros
- **Ferramentas Expostas:** Todas as ferramentas financeiras disponíveis via MCP
- **Segurança:** Autenticação via API Key ou contexto do editor
- **STDIO Transport:** Comunicação via entrada/saída padrão

### 19. 📱 Aplicativo Mobile

- **React Native:** Aplicativo mobile nativo usando Expo
- **Plataformas:** iOS e Android
- **Funcionalidades:** Acesso ao dashboard via WebView
- **Tracking Transparency:** Suporte a transparência de rastreamento (iOS)

### 20. 🗂️ Gerenciamento de Documentos e Arquivos

- **Model Document:** Armazena documentos de texto, código ou planilhas criados pela IA
- **Model File:** Armazena arquivos enviados pelos usuários
- **Tipos Suportados:** Texto, código (com linguagem), planilhas, imagens
- **Indexação:** Documentos indexados por usuário para busca rápida

### 21. ⏰ Jobs e Tarefas Agendadas

- **Sincronização Automática:** Job que sincroniza contas bancárias periodicamente
- **Intervalo Configurável:** Padrão de 60 minutos (configurável via `PLUGGY_SYNC_INTERVAL_MINUTES`)
- **Verificação Inteligente:** Sincroniza apenas contas que não foram sincronizadas nas últimas horas
- **Tratamento de Erros:** Marca contas como ERROR após múltiplas falhas
- **Logging Detalhado:** Logs completos de cada sincronização

### 22. 💬 Sistema de Chat com IA Avançado

- **Streaming de Respostas:** Respostas em tempo real via streaming
- **Histórico Persistente:** Histórico de conversas salvo no banco de dados (ChatHistory)
- **Contexto de Usuário:** AsyncLocalStorage para manter contexto do usuário durante execução
- **Sugestões Dinâmicas:** Geração automática de 3 sugestões contextuais após cada resposta
- **Multi-Step Reasoning:** Até 5 steps de raciocínio para respostas complexas
- **Ferramentas Automáticas:** IA decide automaticamente quais ferramentas usar
- **Análise Financeira Inteligente:** Detecta perguntas financeiras e usa ferramentas automaticamente

### 23. 📅 Sistema de Ciclos de Faturamento

- **Ciclo Personalizado:** Ciclo de faturamento customizado (dia 9 ao dia 8 do mês seguinte)
- **Cálculo Automático:** Funções para calcular início e fim de ciclos
- **Ciclo Atual:** Identificação automática do ciclo atual baseado na data
- **Suporte a Múltiplos Períodos:** Análises por ciclo, mês calendário ou período customizado

### 24. 🎯 Sistema de Prompts e Contexto

- **System Prompt Inteligente:** Prompt do sistema otimizado para análise financeira
- **Classificação Automática:** Distingue automaticamente ENTRADAS, INVESTIMENTOS e GASTOS REAIS
- **Regras de Análise:** Regras específicas para análise temporal, categorização e insights
- **Estratégia de Ferramentas:** Uso obrigatório de ferramentas quando dados são necessários
- **Processamento Inteligente:** Análise semântica, variações de nomes, cálculos automáticos

### 25. 🔄 Sistema de Contexto de Usuário

- **AsyncLocalStorage:** Contexto assíncrono thread-safe para rastreamento de userId
- **Isolamento de Requisições:** Cada requisição mantém seu próprio contexto
- **Acesso Seguro:** Helper para obter userId do contexto atual de forma segura
- **Suporte a Ferramentas:** Todas as ferramentas de IA têm acesso ao contexto do usuário

### 26. 📊 Sistema de Análise Preditiva

- **Previsão de Gastos:** Previsão dos próximos 3 meses usando GPT-4o-mini
- **Análise de Tendências:** Identificação de padrões sazonais e tendências
- **Nível de Confiança:** Cada previsão inclui nível de confiança (0.5-1.0)
- **Fatores Identificados:** Lista de fatores que influenciam a previsão
- **Comparação com Realidade:** Função para comparar previsões com gastos reais
- **Cache Inteligente:** Previsões cacheadas por 1 hora para performance

### 27. 🔁 Detecção de Gastos Recorrentes

- **Algoritmo Avançado:** Normalização de descrições, similaridade (Levenshtein), análise de frequência
- **Detecção de Padrões:** Identifica gastos mensais, semanais, quinzenais ou irregulares
- **Cálculo de Confiança:** Confiança baseada em ocorrências e regularidade
- **Tolerância a Variações:** Aceita variações de até 10% no valor
- **Ranking Inteligente:** Ordena por confiança × ocorrências para identificar os mais relevantes

---

## 📊 Fluxos de Processamento Detalhados

### Fluxo: Registro via Texto Natural

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant B as 🤖 Bot (WA/TG)
    participant API as 🌐 Express API
    participant MSG as 📨 Message Service
    participant AI as 🧠 OpenAI GPT-4o
    participant FIN as 💰 Finance Service
    participant GAM as 🎮 Gamification
    participant DB as 💾 PostgreSQL

    U->>B: "Gastei 50 em pizza"
    B->>API: POST /api/chat {message, userId}
    API->>MSG: processUserMessage(userId, text)
    MSG->>MSG: Verifica Auth Flow
    MSG->>MSG: Verifica Comandos Especiais
    MSG->>AI: parseTransaction("Gastei 50 em pizza")
    AI->>AI: Analisa com GPT-4o<br/>Categorias: 51 disponíveis
    AI-->>MSG: {amount: 50, type: "EXPENSE",<br/>category: "bares e restaurantes"}
    MSG->>FIN: addTransaction(userId, 50, EXPENSE, ...)
    FIN->>DB: INSERT Transaction
    FIN->>GAM: addXP(userId, 10)
    GAM->>DB: UPDATE User XP & Level
    GAM->>GAM: updateStreak(userId)
    GAM->>GAM: checkAchievements(userId)
    GAM-->>MSG: ["🎉 Conquista: Primeiro Passo!"]
    FIN->>FIN: checkBudgetAlert(userId, category)
    FIN-->>MSG: Budget alert (se >90%)
    MSG-->>API: Response formatada
    API-->>B: ✅ Registrado! +10 XP
    B-->>U: 💸 Registrado!<br/>Valor: R$ 50.00<br/>Categoria: bares e restaurantes<br/>🎮 +10 XP<br/>🎉 Conquista desbloqueada!
```

### Fluxo: Processamento de Áudio

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant B as 🤖 Bot
    participant API as 🌐 API
    participant AI as 🧠 OpenAI Whisper
    participant MSG as 📨 Message Service
    participant TTS as 🔊 Text-to-Speech

    U->>B: [Envia áudio OGG/MP3]
    B->>B: Download media message
    B->>AI: transcribeAudio(buffer)
    AI->>AI: Whisper API<br/>language: 'pt'
    AI-->>B: "Recebi 3000 de salário"
    B->>API: POST /api/chat<br/>{message: transcription}
    API->>MSG: Processa como texto normal
    MSG->>MSG: Registra como INCOME
    
    alt Usuário é PREMIUM
        MSG->>TTS: speak(response)
        TTS->>TTS: OpenAI TTS API<br/>voice: "alloy"
        TTS-->>MSG: Buffer MP3
        MSG-->>B: Resposta texto + áudio
        B-->>U: ✅ Salário registrado!<br/>[Áudio de resposta]
    else Usuário é FREE
        MSG-->>B: Resposta apenas texto
        B-->>U: ✅ Salário registrado!
    end
```

### Fluxo: Análise de Nota Fiscal

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant B as 🤖 Bot
    participant AI as 🧠 GPT-4o Vision
    participant DB as 💾 Database
    participant GAM as 🎮 Gamification

    U->>B: [Envia foto da nota fiscal]
    B->>B: Converte para Base64
    B->>AI: analyzeReceipt(imageBuffer)
    AI->>AI: GPT-4o Vision API<br/>Analisa imagem completa
    AI->>AI: Extrai:<br/>- Valor total<br/>- Estabelecimento<br/>- Categoria<br/>- Lista de itens
    AI-->>B: JSON com:<br/>{amount: 200,<br/>category: "mercado",<br/>description: "Supermercado X",<br/>items: [...]}
    B->>DB: Salva Transaction
    DB->>GAM: Adiciona XP (+10)
    GAM->>GAM: Verifica conquistas
    DB-->>B: Confirmação + XP ganho
    B-->>U: 📸 Nota processada!<br/>Valor: R$ 200,00<br/>Local: Supermercado X<br/>Categoria: mercado<br/>🎮 +10 XP
```

### Fluxo: Gamificação e Conquistas

```mermaid
stateDiagram-v2
    [*] --> RegistrarTransacao
    RegistrarTransacao --> AdicionarXP: +10 XP por transação
    AdicionarXP --> CalcularNivel: Verifica se subiu nível
    CalcularNivel --> VerificarStreak: Atualiza lastActivity
    VerificarStreak --> StreakContinua: < 24h desde última
    VerificarStreak --> StreakIncrementa: 24h-48h desde última
    VerificarStreak --> StreakResetada: > 48h desde última
    
    StreakContinua --> VerificarConquistas: Mantém streak atual
    StreakIncrementa --> VerificarConquistas: Incrementa streak +1
    StreakResetada --> VerificarConquistas: Reseta para 1
    
    VerificarConquistas --> PrimeiroPasso: 1ª transação?
    VerificarConquistas --> SemanaCompleta: Streak >= 7?
    VerificarConquistas --> MestreControle: 30 dias no orçamento?
    VerificarConquistas --> Poupador: Receitas > Despesas?
    VerificarConquistas --> [*]: Nenhuma conquista
    
    PrimeiroPasso --> DesbloquearBadge: +50 XP
    SemanaCompleta --> DesbloquearBadge: +100 XP
    MestreControle --> DesbloquearBadge: +200 XP
    Poupador --> DesbloquearBadge: +150 XP
    DesbloquearBadge --> [*]
    
    note right of AdicionarXP
        Fórmula de nível:
        level = floor(1 + XP / 100)
    end note
```

### Fluxo: Criação e Gestão de Família

```mermaid
sequenceDiagram
    autonumber
    participant U1 as 👤 Usuário 1 (Admin)
    participant U2 as 👤 Usuário 2
    participant B as 🤖 Bot
    participant API as 🌐 API
    participant FAM as 👨‍👩‍👧‍👦 Family Service
    participant DB as 💾 Database

    U1->>B: /familia criar
    B->>API: POST /api/chat
    API->>FAM: createFamilyGroup(userId)
    FAM->>FAM: Gera código único<br/>(6 chars hex)
    FAM->>DB: INSERT FamilyGroup<br/>SET adminId = userId
    FAM->>DB: UPDATE User<br/>SET familyGroupId
    DB-->>FAM: FamilyGroup criado
    FAM-->>API: {familyGroup, inviteCode}
    API-->>B: Código: ABC123
    B-->>U1: 🎉 Família criada!<br/>Código: ABC123

    U2->>B: /familia entrar ABC123
    B->>API: POST /api/chat
    API->>FAM: joinFamilyGroup(userId, "ABC123")
    FAM->>DB: Busca FamilyGroup<br/>WHERE inviteCode = "ABC123"
    FAM->>DB: UPDATE User<br/>SET familyGroupId
    DB-->>FAM: Usuário adicionado
    FAM-->>API: {familyGroup}
    API-->>B: Sucesso
    B-->>U2: 🎉 Você entrou na família!

    U1->>B: /familia
    B->>API: POST /api/chat
    API->>FAM: getFamilyReport(userId)
    FAM->>DB: Busca transações<br/>de todos os membros
    FAM->>FAM: Calcula:<br/>- Total receitas<br/>- Total despesas<br/>- Por membro<br/>- Por categoria<br/>- Planos ativos
    FAM-->>API: Relatório completo
    API-->>B: Relatório formatado
    B-->>U1: 👨‍👩‍👧‍👦 Família: Silva<br/>💰 Saldo: R$ X<br/>👤 Por Membro...<br/>📊 Por Categoria...
```

### Fluxo: Sistema de Planejamento

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant B as 🤖 Bot
    participant API as 🌐 API
    participant PLAN as 📊 Planning Service
    participant DB as 💾 Database
    participant FIN as 💰 Finance Service

    U->>B: /planejamento
    B->>API: POST /api/chat
    API->>PLAN: getPlans(userId)
    PLAN->>DB: Busca BudgetPlan<br/>ACTIVE + PENDING
    PLAN->>FIN: getMonthlyExpenses(userId)
    FIN->>DB: Busca transações do mês
    FIN-->>PLAN: Gastos por categoria
    PLAN->>PLAN: Calcula progresso<br/>de cada plano
    PLAN-->>API: {activePlans, pendingPlans}
    API-->>B: Menu interativo
    B-->>U: 🎯 Planejamento<br/>[Botões: Nova Meta, Editar, Excluir]

    U->>B: [Clica: Nova Meta]
    B->>API: Callback: plan_create
    API->>PLAN: Inicia wizard
    PLAN-->>API: "Digite a categoria"
    API-->>B: "Digite a categoria"
    B-->>U: 📝 Digite a categoria...

    U->>B: "Lazer"
    B->>API: POST /api/chat "Lazer"
    API->>PLAN: Wizard step 2
    PLAN-->>API: "Digite o valor"
    API-->>B: "Digite o valor (500 ou 10%)"
    B-->>U: 💰 Digite o valor...

    U->>B: "500"
    B->>API: POST /api/chat "500"
    API->>PLAN: createPlan(userId, "Lazer", FIXED, 500)
    PLAN->>DB: INSERT BudgetPlan<br/>status: ACTIVE ou PENDING
    alt Usuário é Admin
        PLAN->>DB: status = ACTIVE
    else Usuário não é Admin
        PLAN->>DB: status = PENDING
    end
    DB-->>PLAN: Plano criado
    PLAN-->>API: {plan, isPending}
    API-->>B: Sucesso
    B-->>U: ✅ Plano criado!<br/>ou<br/>📝 Sugestão enviada!
```

### Fluxo: Autenticação e Controle de Acesso

```mermaid
graph LR
    A[👤 Usuário Novo] -->|Envia mensagem| B[🤖 Bot]
    B -->|Verifica| C{isAuthorized?}
    C -->|Não| D[🔒 Bloqueado]
    D -->|Envia chave| E{Chave válida?}
    D -->|Envia email| F[📧 Fila de Espera]
    E -->|Sim| G[✅ Ativa Acesso]
    E -->|Não| H[❌ Chave inválida]
    G -->|Atualiza DB| I[💾 User.isAuthorized = true]
    I -->|Gera token| J[🎫 Dashboard Token]
    J --> K[✅ Acesso Liberado]
    C -->|Sim| K
    K -->|Processa mensagem| L[📨 Message Handler]
    
    style D fill:#ff6b6b,stroke:#fff,stroke-width:2px,color:#fff
    style G fill:#51cf66,stroke:#fff,stroke-width:2px,color:#fff
    style K fill:#51cf66,stroke:#fff,stroke-width:2px,color:#fff
    style F fill:#ffd93d,stroke:#333,stroke-width:2px,color:#333
```

### Fluxo: Integração Bancária (Pluggy)

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant WEB as 🌐 Dashboard
    participant API as 🌐 API
    participant PLUG as 🔗 Pluggy Service
    participant PLUGGY as 🔗 Pluggy API
    participant DB as 💾 Database
    participant JOB as ⏰ Sync Job

    U->>WEB: Clica "Conectar Conta"
    WEB->>API: POST /api/bank/connect-token
    API->>PLUG: createConnectToken(userId)
    PLUG->>PLUGGY: POST /connect_token
    PLUGGY-->>PLUG: { connectToken }
    PLUG-->>API: { connectToken, widgetUrl }
    API-->>WEB: Widget URL
    
    WEB->>WEB: Exibe widget Pluggy
    U->>WEB: Seleciona banco e conecta
    WEB->>PLUGGY: Usuário conecta via widget
    PLUGGY-->>WEB: { itemId, accountId }
    
    WEB->>API: POST /api/bank/connect<br/>{ itemId, accountId, provider }
    API->>PLUG: connectAccount(userId, ...)
    PLUG->>DB: INSERT BankAccount<br/>status: CONNECTED
    PLUG->>PLUG: syncAccountTransactions(...)
    PLUG->>PLUGGY: GET /transactions
    PLUGGY-->>PLUG: Lista de transações
    PLUG->>PLUG: Categoriza com IA
    PLUG->>DB: INSERT Transactions (deduplicadas)
    PLUG-->>API: { success, synced: N }
    API-->>WEB: ✅ Conta conectada!<br/>N transações importadas
    
    Note over JOB: A cada hora
    JOB->>DB: Busca contas CONNECTED
    JOB->>PLUG: syncAllBankAccounts()
    PLUG->>PLUGGY: Sincroniza todas
    PLUG->>DB: Atualiza lastSync
```

### Fluxo: Processamento via Fila (BullMQ)

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant B as 🤖 Bot
    participant API as 🌐 API
    participant QUEUE as 📋 Transaction Queue
    participant WORKER as ⚙️ Worker
    participant AI as 🧠 OpenAI
    participant FIN as 💰 Finance Service
    participant DB as 💾 Database
    participant EVENTS as 📡 Event Bus

    U->>B: Envia mensagem/áudio/imagem
    B->>API: POST /api/chat
    API->>QUEUE: addTransactionJob(userId, data, type)
    QUEUE-->>API: { jobId }
    API-->>B: ⏳ Processando...
    
    Note over WORKER: Worker processa em background
    QUEUE->>WORKER: Job disponível
    WORKER->>WORKER: Verifica tipo
    
    alt Tipo: texto
        WORKER->>AI: parseTransaction(text)
        AI-->>WORKER: TransactionData
    else Tipo: áudio
        WORKER->>AI: transcribeAudio(buffer)
        AI-->>WORKER: Transcription
        WORKER->>AI: parseTransaction(transcription)
        AI-->>WORKER: TransactionData
    else Tipo: imagem
        WORKER->>AI: analyzeReceipt(imageBuffer)
        AI-->>WORKER: TransactionData
    end
    
    WORKER->>FIN: addTransaction(userId, ...)
    FIN->>DB: INSERT Transaction
    FIN->>EVENTS: Emit transaction.created
    EVENTS->>EVENTS: Invalida cache
    EVENTS->>EVENTS: Verifica conquistas
    EVENTS->>EVENTS: Envia notificação
    
    WORKER-->>QUEUE: Job completo
    QUEUE->>B: Notifica conclusão (via WebSocket)
    B-->>U: ✅ Registrado! +10 XP
```

### Fluxo: Chat com IA e Ferramentas

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant B as 🤖 Bot
    participant API as 🌐 API
    participant CHAT as 💬 AI Chat Service
    participant AI as 🧠 GPT-4o
    participant TOOLS as 🔧 AI Tools
    participant DB as 💾 Database

    U->>B: "Quanto gastei em mercado este mês?"
    B->>API: POST /api/chat {message, userId}
    API->>CHAT: processChatWithTools(userId, history)
    
    CHAT->>AI: Envia pergunta + histórico
    AI->>AI: Analisa pergunta
    AI-->>CHAT: Precisa usar getTransactions
    
    CHAT->>TOOLS: getTransactions.execute({<br/>  period: "this_month",<br/>  category: "mercado"<br/>})
    TOOLS->>DB: Busca transações filtradas
    DB-->>TOOLS: Lista de transações
    TOOLS->>TOOLS: Calcula total
    TOOLS-->>CHAT: { total: 450.00, count: 5 }
    
    CHAT->>AI: Envia resultado da tool
    AI->>AI: Formata resposta
    AI-->>CHAT: "Você gastou R$ 450,00<br/>em mercado este mês<br/>em 5 transações."
    
    CHAT-->>API: Resposta formatada
    API-->>B: Resposta completa
    B-->>U: 💰 Você gastou R$ 450,00<br/>em mercado este mês<br/>em 5 transações.
```

### Fluxo: Criação e Gerenciamento de Metas

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant WEB as 🌐 Dashboard
    participant API as 🌐 API
    participant GOAL as 🎯 Goal Service
    participant DB as 💾 Database
    participant EVENTS as 📡 Event Bus

    U->>WEB: Cria nova meta
    WEB->>API: POST /api/goals<br/>{ name, targetAmount, deadline, icon }
    API->>GOAL: createGoal(userId, ...)
    GOAL->>DB: INSERT Goal<br/>currentAmount: 0
    DB-->>GOAL: Goal criada
    GOAL-->>API: { goal }
    API-->>WEB: ✅ Meta criada
    
    Note over U,EVENTS: Usuário atualiza progresso
    U->>WEB: Atualiza progresso
    WEB->>API: PATCH /api/goals/:id/amount<br/>{ amount: 500 }
    API->>GOAL: updateGoalAmount(goalId, 500)
    GOAL->>DB: UPDATE Goal<br/>SET currentAmount = 500
    GOAL->>GOAL: Verifica se atingiu meta
    
    alt Meta atingida
        GOAL->>EVENTS: Emit goal.reached
        EVENTS->>EVENTS: Envia notificação
        GOAL-->>API: { goal, reached: true }
        API-->>WEB: 🎉 Meta atingida!
    else Meta não atingida
        GOAL->>GOAL: Calcula percentual
        GOAL->>EVENTS: Emit goal.progress
        GOAL-->>API: { goal, progress: 33% }
        API-->>WEB: Progresso atualizado
    end
```

### Fluxo: Geração e Uso de API Keys

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário (PREMIUM)
    participant WEB as 🌐 Dashboard
    participant API as 🌐 API
    participant AUTH as 🔐 Auth Middleware
    participant DB as 💾 Database
    participant EXT as 🌍 Cliente Externo

    U->>WEB: Clica "Criar API Key"
    WEB->>API: POST /api/api-keys<br/>{ name: "Minha Integração" }
    API->>AUTH: Verifica autenticação
    AUTH->>DB: Verifica plano (PREMIUM/FAMILY)
    DB-->>AUTH: ✅ Plano válido
    AUTH-->>API: Usuário autenticado
    
    API->>API: generateSecureApiKey()<br/>Formato: sk-xxxxxxxx
    API->>DB: INSERT ApiKey<br/>{ key, userId, name, isActive: true }
    DB-->>API: ApiKey criada
    API-->>WEB: { apiKey: "sk-xxx...",<br/>warning: "Guarde com segurança" }
    WEB-->>U: ⚠️ API Key gerada!<br/>Guarde com segurança.
    
    Note over EXT: Cliente externo usa API Key
    EXT->>API: GET /api/public/transactions<br/>Header: Authorization: Bearer sk-xxx...
    API->>AUTH: authenticateApiKey()
    AUTH->>DB: Busca ApiKey WHERE key = "sk-xxx..."
    DB-->>AUTH: { userId, isActive: true }
    AUTH->>DB: UPDATE ApiKey<br/>SET lastUsedAt = NOW()
    AUTH-->>API: Usuário identificado
    API->>API: Processa requisição
    API-->>EXT: { transactions: [...] }
```

### Fluxo: Sincronização Automática de Contas

```mermaid
sequenceDiagram
    autonumber
    participant JOB as ⏰ Sync Job
    participant DB as 💾 Database
    participant PLUG as 🔗 Pluggy Service
    participant PLUGGY as 🔗 Pluggy API
    participant AI as 🧠 OpenAI
    participant EVENTS as 📡 Event Bus

    Note over JOB: A cada 60 minutos
    JOB->>JOB: startSyncJob()
    JOB->>DB: Busca BankAccount<br/>WHERE status = CONNECTED
    DB-->>JOB: Lista de contas
    
    loop Para cada conta
        JOB->>JOB: Verifica lastSync<br/>(deve ter >1h)
        
        alt Precisa sincronizar
            JOB->>PLUG: syncAccountTransactions(userId, accountId)
            PLUG->>PLUGGY: GET /transactions<br/>accountId, desde lastSync
            PLUGGY-->>PLUG: Lista de transações
            
            PLUG->>PLUG: Deduplica transações
            PLUG->>AI: Categoriza cada transação
            AI-->>PLUG: Categorias identificadas
            
            PLUG->>DB: INSERT Transactions<br/>(apenas novas)
            PLUG->>DB: UPDATE BankAccount<br/>SET lastSync = NOW()
            
            PLUG->>EVENTS: Emit bank.sync.complete
            EVENTS->>EVENTS: Envia notificação ao usuário
            
            PLUG-->>JOB: { synced: N, errors: 0 }
        else Sincronizada recentemente
            JOB->>JOB: Pula conta
        end
    end
    
    alt Erro na sincronização
        JOB->>DB: UPDATE BankAccount<br/>SET status = ERROR
        JOB->>EVENTS: Emit bank.sync.error
    end
    
    JOB-->>JOB: Log de resultados
```

### Fluxo: WebSocket e Notificações em Tempo Real

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant WEB as 🌐 Dashboard
    participant WS as 🔌 WebSocket Server
    participant EVENTS as 📡 Event Bus
    participant DB as 💾 Database
    participant NOTIF as 🔔 Notification Service

    U->>WEB: Abre dashboard
    WEB->>WS: socket.emit('authenticate',<br/>{ token })
    WS->>DB: Valida dashboardToken
    DB-->>WS: { userId }
    WS->>WS: socket.join(`user:${userId}`)
    WS-->>WEB: authenticated event
    
    Note over EVENTS: Evento ocorre no sistema
    EVENTS->>EVENTS: achievement.unlocked<br/>{ userId, achievementName }
    EVENTS->>NOTIF: sendNotification(userId, type, data)
    NOTIF->>DB: Busca usuário
    NOTIF->>WS: io.to(`user:${userId}`)<br/>.emit('notification', {...})
    WS-->>WEB: notification event
    WEB->>WEB: Exibe notificação na UI
    
    Note over WS: QR Code atualizado
    WS->>WS: QR Code gerado
    WS-->>WEB: qr event<br/>{ qr: "data:image/png..." }
    WEB->>WEB: Atualiza QR Code na tela
    
    Note over WS: Status de conexão
    WS->>WS: WhatsApp conectado
    WS-->>WEB: connection-status<br/>{ connected: true, phoneNumber, uptime }
    WEB->>WEB: Atualiza status na UI
```

### Fluxo: Análise Financeira com IA e Ferramentas

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant B as 🤖 Bot
    participant API as 🌐 API
    participant CHAT as 💬 AI Chat Service
    participant CTX as 🔄 User Context
    participant AI as 🧠 GPT-4o
    participant TOOLS as 🔧 AI Tools
    participant DB as 💾 Database
    participant STREAM as 📡 Stream Response

    U->>B: "Quanto gastei em mercado?"
    B->>API: POST /api/chat {message, userId}
    API->>CHAT: processChatWithTools(userId, history)
    
    CHAT->>CTX: userContext.run({ userId })
    CTX->>CTX: AsyncLocalStorage.set(userId)
    
    CHAT->>DB: Busca ChatHistory<br/>(últimas 10 mensagens)
    DB-->>CHAT: Histórico de conversa
    CHAT->>DB: INSERT ChatHistory<br/>(mensagem do usuário)
    
    CHAT->>AI: streamText({<br/>  model: 'gpt-4o',<br/>  messages: history,<br/>  tools: [...],<br/>  maxSteps: 5<br/>})
    
    AI->>AI: Analisa pergunta
    AI->>AI: Decide usar getTransactions
    
    AI->>TOOLS: getTransactions.execute({<br/>  period: "this_month",<br/>  category: "mercado"<br/>})
    TOOLS->>CTX: getCurrentUserId()
    CTX-->>TOOLS: userId do contexto
    TOOLS->>DB: Busca transações filtradas
    DB-->>TOOLS: Lista de transações
    TOOLS->>TOOLS: Calcula total
    TOOLS-->>AI: { total: 450.00, count: 5 }
    
    AI->>AI: Formata resposta com contexto
    AI-->>CHAT: Stream de texto
    CHAT->>STREAM: onStream(chunk)
    STREAM-->>B: Chunk de resposta
    B-->>U: 💰 Você gastou R$ 450,00...
    
    CHAT->>CHAT: Gera sugestões dinâmicas
    CHAT->>AI: generateSuggestions(...)
    AI-->>CHAT: ["Mostre gráfico", "Compare meses", "Analise tendência"]
    CHAT->>DB: INSERT ChatHistory<br/>(resposta do assistente)
    CHAT-->>API: Resposta completa + sugestões
    API-->>B: { message, suggestions: [...] }
    B-->>U: Resposta + botões de sugestão
```

### Fluxo: Assinatura Stripe Completa

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant WEB as 🌐 Dashboard
    participant API as 🌐 API
    participant STRIPE as 💳 Stripe Service
    participant STRIPE_API as 💳 Stripe API
    participant DB as 💾 Database
    participant WEBHOOK as 🔔 Webhook Handler

    U->>WEB: Clica "Assinar Premium"
    WEB->>API: POST /api/subscriptions/checkout<br/>{ plan: "PREMIUM" }
    API->>STRIPE: createCheckoutSession(userId, plan)
    
    alt Stripe Configurado
        STRIPE->>STRIPE_API: POST /checkout/sessions
        STRIPE_API-->>STRIPE: { sessionId, url }
        STRIPE-->>API: { url, sessionId }
        API-->>WEB: Redirect para Stripe
        WEB->>STRIPE_API: Usuário completa pagamento
        STRIPE_API->>WEBHOOK: POST /webhook<br/>(checkout.session.completed)
        WEBHOOK->>WEBHOOK: verifyWebhookSignature()
        WEBHOOK->>DB: UPDATE User<br/>SET plan = PREMIUM<br/>SET planExpiresAt = +30 dias<br/>SET stripeId = subscription_id
        WEBHOOK->>EVENTS: Emit subscription.activated
        WEBHOOK-->>STRIPE_API: 200 OK
        WEB->>WEB: Redirect para /pricing?success=true
    else Modo Mock (Desenvolvimento)
        STRIPE->>STRIPE: Gera URL mock
        STRIPE-->>API: { url: mock_url }
        API-->>WEB: Redirect para mock
        WEB->>WEB: Simula pagamento
        WEB->>API: GET /pricing?mock_checkout=true
        API->>DB: UPDATE User<br/>SET plan = PREMIUM (mock)
        API-->>WEB: ✅ Plano ativado (mock)
    end
    
    Note over U,DB: Usuário cancela assinatura
    U->>WEB: Clica "Cancelar Assinatura"
    WEB->>API: POST /api/subscriptions/cancel
    API->>STRIPE: cancelPlan(userId)
    STRIPE->>STRIPE_API: DELETE /subscriptions/:id
    STRIPE->>DB: UPDATE User<br/>SET plan = FREE<br/>SET planExpiresAt = null
    STRIPE-->>API: Plano cancelado
    API-->>WEB: ✅ Assinatura cancelada
```

### Fluxo: Geração de PIX

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant B as 🤖 Bot
    participant API as 🌐 API
    participant CHAT as 💬 AI Chat Service
    participant AI as 🧠 GPT-4o
    participant PIX as 💰 Generate PIX Tool
    participant CTX as 🔄 User Context

    U->>B: "Gera um PIX de 100 reais para João"
    B->>API: POST /api/chat {message, userId}
    API->>CHAT: processChatWithTools(userId, history)
    CHAT->>AI: streamText({ tools: [generatePix, ...] })
    
    AI->>AI: Identifica intenção de gerar PIX
    AI->>PIX: generatePix.execute({<br/>  amount: 100,<br/>  description: "Pagamento",<br/>  receiverName: "João"<br/>})
    
    PIX->>CTX: getCurrentUserId()
    CTX-->>PIX: userId
    PIX->>PIX: Gera código EMV QR Code<br/>Formato: 00020101021126...
    PIX-->>AI: {<br/>  pixCode: "000201...",<br/>  amount: 100,<br/>  receiverName: "João",<br/>  instructions: "Copie e cole..."<br/>}
    
    AI->>AI: Formata resposta amigável
    AI-->>CHAT: "✅ PIX de R$ 100,00 gerado!<br/>Código: 000201..."
    CHAT-->>API: Resposta formatada
    API-->>B: Resposta completa
    B-->>U: 💰 PIX gerado!<br/>Código: 000201...<br/>Copie e cole no app do banco
```

### Fluxo: Sistema de Ciclos de Faturamento

```mermaid
stateDiagram-v2
    [*] --> CalcularCiclo
    CalcularCiclo --> VerificarDia: Data atual
    
    VerificarDia --> CicloAtual: Dia >= 9
    VerificarDia --> CicloAnterior: Dia < 9
    
    CicloAtual --> CalcularRange: Mês atual + 1
    CicloAnterior --> CalcularRange: Mês atual
    
    CalcularRange --> DefinirInicio: Dia 9 do mês anterior
    DefinirInicio --> DefinirFim: Dia 8 do mês atual
    DefinirFim --> [*]
    
    note right of CalcularRange
        Exemplo:
        - Hoje: 15 de Janeiro
        - Ciclo: 9/Dez a 8/Jan
        - Ciclo atual: Janeiro
    end note
```

---

## 🗄️ Estrutura de Dados Completa

```mermaid
erDiagram
    User ||--o{ Transaction : "tem"
    User ||--o{ Goal : "cria"
    User ||--o{ Budget : "define"
    User ||--o{ UserAchievement : "desbloqueia"
    User }o--|| FamilyGroup : "pertence"
    User }o--o| AccessKey : "usa"
    User }o--o| BankAccount : "conecta"
    User ||--o{ BudgetPlan : "cria"
    User ||--o{ ApiKey : "possui"
    User ||--o{ Document : "cria"
    User ||--o{ File : "envia"
    User ||--o{ ChatHistory : "tem"
    
    FamilyGroup ||--o{ BudgetPlan : "tem"
    FamilyGroup ||--o{ User : "contém"
    Achievement ||--o{ UserAchievement : "desbloqueada_por"
    
    User {
        string id PK
        string phoneNumber UK
        string email UK
        string name
        int xp
        int level
        int streak
        datetime lastActivity
        enum plan "FREE|PREMIUM|FAMILY"
        string dashboardToken UK
        boolean isAuthorized
        enum role "USER|ADMIN"
        string stripeId UK
        datetime planExpiresAt
        string familyGroupId FK
        datetime createdAt
        datetime updatedAt
    }
    
    Transaction {
        string id PK
        string userId FK
        float amount
        enum type "INCOME|EXPENSE"
        string category
        string description
        datetime date
        datetime createdAt
    }
    
    Goal {
        string id PK
        string userId FK
        string name
        float targetAmount
        float currentAmount
        datetime deadline
        string icon
        datetime createdAt
        datetime updatedAt
    }
    
    Budget {
        string id PK
        string userId FK
        string category
        float limit
        int month
        int year
        datetime createdAt
    }
    
    BudgetPlan {
        string id PK
        string userId FK
        string familyGroupId FK
        string category
        enum type "FIXED|PERCENTAGE"
        float amount
        enum status "ACTIVE|PENDING|REJECTED"
        datetime createdAt
        datetime updatedAt
    }
    
    FamilyGroup {
        string id PK
        string name
        string inviteCode UK
        string adminId FK
        datetime createdAt
        datetime updatedAt
    }
    
    Achievement {
        string id PK
        string name UK
        string description
        string icon
        int xpReward
    }
    
    UserAchievement {
        string id PK
        string userId FK
        string achievementId FK
        datetime unlockedAt
    }
    
    AccessKey {
        string id PK
        string key UK
        boolean isUsed
        datetime usedAt
        string usedByUserId FK
        datetime createdAt
    }
    
    ApiKey {
        string id PK
        string userId FK
        string key UK
        string name
        boolean isActive
        datetime lastUsedAt
        datetime createdAt
    }
    
    BankAccount {
        string id PK
        string userId FK
        string provider
        string externalId UK
        enum status "CONNECTED|DISCONNECTED|ERROR|PENDING"
        datetime lastSync
        datetime createdAt
    }
    
    Document {
        string id PK
        string userId FK
        string title
        text content
        string type
        string language
        datetime createdAt
        datetime updatedAt
    }
    
    File {
        string id PK
        string userId FK
        string name
        string url
        string type
        int size
        datetime createdAt
    }
    
    ChatHistory {
        string id PK
        string userId FK
        enum role "user|assistant"
        text content
        datetime createdAt
    }
```

---

## 🛠️ Stack Tecnológica Completa

### Frontend
| Tecnologia | Versão | Uso |
|------------|--------|-----|
| **Next.js** | 15.x | Framework React com App Router |
| **TypeScript** | 5.x | Tipagem estática |
| **Tailwind CSS** | 4.x | Estilização moderna |
| **Recharts** | 3.x | Gráficos interativos |
| **Socket.io Client** | 4.x | WebSocket para QR Code |
| **Lucide React** | Latest | Ícones modernos |
| **Radix UI** | Latest | Componentes acessíveis |
| **React Query** | 5.x | Gerenciamento de estado |
| **Framer Motion** | Latest | Animações |
| **Zustand** | 5.x | Estado global |
| **QRCode** | Latest | Geração de QR codes |
| **date-fns** | 4.x | Manipulação de datas |

### Backend
| Tecnologia | Versão | Uso |
|------------|--------|-----|
| **Node.js** | 20+ | Runtime |
| **TypeScript** | 5.x | Linguagem principal |
| **Express** | 5.x | Framework web |
| **Prisma** | 6.x | ORM type-safe |
| **PostgreSQL** | 16 | Banco de dados |
| **Socket.io** | 4.x | WebSocket server |
| **Baileys** | 7.x | WhatsApp Bot |
| **Telegraf** | 4.x | Telegram Bot |
| **Pino** | 9.x | Logging estruturado |
| **dotenv** | Latest | Variáveis de ambiente |
| **ioredis** | Latest | Cache e filas (opcional) |
| **BullMQ** | 5.x | Sistema de filas assíncronas |
| **express-rate-limit** | Latest | Rate limiting base |
| **Zod** | 4.x | Validação de schemas |
| **Stripe** | 17.x | Pagamentos e assinaturas |
| **Pluggy SDK** | Latest | Integração Open Banking |
| **@modelcontextprotocol/sdk** | Latest | Servidor MCP |
| **@hapi/boom** | Latest | Tratamento de erros HTTP |

### Inteligência Artificial
| Serviço OpenAI | Modelo | Uso |
|----------------|--------|-----|
| **Chat Completions** | GPT-4o / GPT-4o-mini | Categorização de transações |
| **Vision** | GPT-4o | Análise de notas fiscais |
| **Whisper** | whisper-1 | Transcrição de áudio |
| **TTS** | tts-1 | Resposta por voz (Premium) |

---

## 📱 Comandos Disponíveis

### 💰 Comandos Financeiros

| Comando | Descrição | Exemplo |
|---------|-----------|---------|
| `/saldo` | Ver saldo atual | `/saldo` |
| `/resumo` | Relatório do mês | `/resumo` |
| `/dashboard` | Link para dashboard web | `/dashboard` |
| `"Gastei 50 em pizza"` | Registro natural | Texto livre |
| `[Áudio]` | Registro por voz | Enviar áudio |
| `[Foto]` | Análise de nota fiscal | Enviar foto |

### 👨‍👩‍👧‍👦 Comandos de Família

| Comando | Descrição | Exemplo |
|---------|-----------|---------|
| `/familia` | Ver painel da família | `/familia` |
| `/familia criar` | Criar grupo familiar | `/familia criar` |
| `/familia entrar [código]` | Entrar em família | `/familia entrar ABC123` |

### 🎯 Comandos de Planejamento

| Comando | Descrição | Exemplo |
|---------|-----------|---------|
| `/planejamento` | Menu interativo | `/planejamento` |
| `[Botões]` | Criar/Editar/Excluir | Interface gráfica |

### ⚙️ Comandos do Sistema

| Comando | Descrição | Exemplo |
|---------|-----------|---------|
| `/ajuda` | Menu de ajuda | `/ajuda` |
| `/ajuda financas` | Ajuda sobre finanças | `/ajuda financas` |
| `/ajuda familia` | Ajuda sobre família | `/ajuda familia` |
| `/ajuda planejamento` | Ajuda sobre planejamento | `/ajuda planejamento` |
| `/nome [Seu Nome]` | Alterar nome exibido | `/nome João Silva` |

---

## 🎨 Categorias Suportadas (51 Categorias)

O sistema reconhece **51 categorias** pré-definidas:

### 🏠 Moradia
- `aluguel` - Pagamento de aluguel residencial
- `condomínio` - Taxa de condomínio
- `contas residenciais` - Energia elétrica, água, gás, internet

### 🚗 Transporte
- `combustivel` - Posto de gasolina, álcool, diesel
- `manutenção veículo` - Oficina, peças, consertos
- `obrigações veículo` - IPVA, licenciamento, seguro, multas

### 🍔 Alimentação
- `mercado` - Supermercado, feira, mantimentos
- `padaria` - Padarias, pães, lanches rápidos
- `bares e restaurantes` - Comer fora, restaurantes, bares, iFood
- `galão de agua` - Água mineral em galão

### 🏥 Saúde & Bem-estar
- `saúde` - Farmácia, consultas, exames, plano de saúde
- `cuidados pessoais` - Cabeleireiro, barbearia, estética, cosméticos

### 📚 Educação
- `colégio` - Mensalidade escolar, materiais didáticos, uniformes
- `capoeira` - Mensalidades ou equipamentos de capoeira

### 🎮 Lazer & Entretenimento
- `lazer` - Cinema, shows, passeios, entretenimento
- `viagem` - Passagens, hospedagem, gastos em viagens

### 🛍️ Compras
- `compras` - Vestuário, eletrônicos, presentes (geral), itens para casa
- `presentes` - Compra de presentes para outras pessoas

### 👨‍👩‍👧‍👦 Família
- `família` - Gastos gerais de manutenção da família
- `filhos` - Escola, brinquedos, roupas e outros gastos com filhos
- `manuella` - Gastos específicos relacionados à Manuella
- `thiago` - Gastos específicos relacionados ao Thiago
- `roberta` - Gastos específicos relacionados à Roberta
- `rafaella` - Gastos específicos relacionados à Rafaella

### 💼 Serviços & Outros
- `serviços` - Assinaturas de streaming, serviços prestados, reparos domésticos
- `celular` - Conta de celular, recarga, plano de telefone
- `impostos` - IPVA, IPTU, IRPF, taxas diversas
- `outros gastos` - Despesas diversas que não se encaixam nas demais

### 💵 Receitas
- `renda` - Salário, bônus, recebimentos, vendas, dividendos

---

## 🚀 Instalação e Configuração

### Pré-requisitos

- **Node.js** 20 ou superior
- **PostgreSQL** 16 (local ou Docker)
- **OpenAI API Key** ([obter aqui](https://platform.openai.com/api-keys))
- **Telegram Bot Token** (opcional, via [@BotFather](https://t.me/botfather))

### Passo a Passo

#### 1. Clone o Repositório

```bash
git clone <repository-url>
cd moneyflow
```

#### 2. Configure o Backend

```bash
cd backend
npm install

# Copie o template de ambiente
cp env-template.txt .env

# Edite o .env com suas credenciais
```

**Variáveis de Ambiente Completas:**

```env
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/moneyflow?schema=public"

# OpenAI API
OPENAI_API_KEY="sk-..." # Obrigatório
OPENAI_MODEL="gpt-4o-mini" # Padrão: gpt-4o-mini

# WhatsApp
ALLOWED_PHONE="" # Opcional: restringir bot a um número específico (formato: 5511999999999)

# Telegram
TELEGRAM_BOT_TOKEN="..." # Opcional: token do bot Telegram

# Server
PORT=4000 # Porta da API (padrão: 4000)
API_PORT=4000 # Alternativa para PORT
FRONTEND_URL="http://localhost:3000" # URL do frontend para CORS

# Pluggy (Open Banking Brasil)
PLUGGY_CLIENT_ID="seu-client-id" # Opcional - para integração bancária
PLUGGY_CLIENT_SECRET="seu-client-secret" # Opcional
PLUGGY_API_URL="https://api.pluggy.ai" # Padrão: https://api.pluggy.ai
PLUGGY_SYNC_INTERVAL_MINUTES=60 # Intervalo de sincronização (padrão: 60)

# Redis (Cache e Filas)
REDIS_URL="redis://localhost:6379" # Opcional - para cache e rate limiting
REDIS_HOST="localhost" # Alternativa se não usar REDIS_URL
REDIS_PORT=6379 # Porta do Redis

# Stripe (Assinaturas)
STRIPE_SECRET_KEY="sk_..." # Opcional - para pagamentos
STRIPE_WEBHOOK_SECRET="whsec_..." # Opcional - para webhooks

# Segurança
BOT_SECRET="seu-secret-aqui" # Secret para autenticação de bots
ADMIN_SECRET="seu-admin-secret" # Secret para autenticação admin (produção)
```

#### 3. Configure o Banco de Dados

```bash
# Gere o cliente Prisma
npx prisma generate

# Execute as migrations
npx prisma migrate dev --name init
```

#### 4. Configure o Frontend

```bash
cd ../frontend
npm install

# Configure variáveis de ambiente se necessário
# NEXT_PUBLIC_API_URL="http://localhost:4000"
```

#### 5. Inicie os Serviços

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev  # Desenvolvimento com hot-reload
# ou
npm run build && npm start  # Produção
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev  # Desenvolvimento com Turbopack
# ou
npm run build && npm start  # Produção
```

### Scripts Disponíveis

#### Backend (`/backend`)

```bash
npm run dev              # Inicia em modo desenvolvimento (ts-node)
npm run build            # Compila TypeScript para JavaScript
npm start                 # Inicia servidor compilado
npm run prisma:generate  # Gera cliente Prisma
npm run prisma:migrate   # Executa migrations do Prisma
```

#### Frontend (`/frontend`)

```bash
npm run dev              # Inicia em modo desenvolvimento (Turbopack)
npm run build            # Build de produção
npm start                # Inicia servidor de produção
npm run lint             # Executa linter
```

#### Mobile (`/mobile`)

```bash
npm start                # Inicia Expo
npm run android          # Executa no Android
npm run ios              # Executa no iOS
npm run web              # Executa no navegador
```

### Estrutura de Pastas

```
financaia/
├── backend/                 # Backend Node.js/Express
│   ├── src/
│   │   ├── commands/        # Comandos do bot (família, finanças, etc)
│   │   ├── controllers/     # Controllers da API REST
│   │   ├── services/        # Serviços de negócio
│   │   │   ├── ai-tools/    # Ferramentas de IA
│   │   │   └── ...
│   │   ├── routes/          # Rotas da API
│   │   ├── middlewares/     # Middlewares (auth, rate limit, etc)
│   │   ├── jobs/            # Jobs agendados
│   │   ├── queues/          # Filas BullMQ
│   │   ├── events/          # Event Bus
│   │   ├── socket/          # WebSocket (Socket.io)
│   │   ├── utils/           # Utilitários
│   │   └── ...
│   ├── prisma/
│   │   ├── schema.prisma    # Schema do banco
│   │   └── migrations/     # Migrations
│   └── dist/                # Código compilado
├── frontend/                # Frontend Next.js
│   ├── src/
│   │   ├── app/             # App Router (Next.js 15)
│   │   ├── components/      # Componentes React
│   │   ├── hooks/           # Custom hooks
│   │   └── lib/              # Bibliotecas e utils
│   └── public/               # Arquivos estáticos
├── mobile/                  # App React Native/Expo
│   └── src/                 # Código fonte mobile
├── docker-compose.yml       # Docker Compose (desenvolvimento)
├── docker-compose.prod.yml  # Docker Compose (produção)
└── README.md                # Este arquivo
```

### 🐳 Alternativa com Docker

#### Desenvolvimento

```bash
# Apenas PostgreSQL
docker-compose up -d postgres

# Ou tudo (Backend + Frontend + PostgreSQL)
docker-compose up -d
```

#### Produção

```bash
# Usar docker-compose.prod.yml
docker-compose -f docker-compose.prod.yml up -d
```

**Configuração Docker:**
- **PostgreSQL:** Porta 5432, volume persistente para dados
- **Backend:** Porta 4000, depende do PostgreSQL estar saudável
- **Frontend:** Porta 3000, depende do backend
- **Rede:** Rede isolada `moneyflow-network` em produção
- **Health Checks:** Verificação de saúde do PostgreSQL antes de iniciar serviços dependentes

---

## 📱 Como Usar

### Via WhatsApp

1. **Conecte o Bot:**
   - Acesse `http://localhost:3000/connection`
   - Escaneie o QR Code com seu WhatsApp
   - Aguarde confirmação de conexão

2. **Registre Transações:**
   ```
   Você: "Gastei 50 reais em pizza"
   Bot: ✅ Registrado! Categoria: bares e restaurantes. +10 XP
   
   Você: [Envia áudio] "Recebi 3000 de salário"
   Bot: ✅ Salário registrado! +10 XP
   
   Você: [Envia foto da nota fiscal]
   Bot: 📸 Nota processada! Valor: R$ 200,00. Local: Supermercado X. +10 XP
   ```

### Via Telegram

1. **Inicie Conversa:**
   - Procure seu bot no Telegram
   - Envie `/start` ou `/menu`
   - Use o menu de botões para navegar

2. **Comandos Disponíveis:**
   - Use os botões do menu ou comandos de texto
   - Envie áudios para registro por voz
   - Envie fotos para análise de notas fiscais

### Via Dashboard Web

1. **Acesse:** `http://localhost:3000`
2. **Faça Login:** Use o token recebido via `/dashboard` no bot
3. **Explore:**
   - **Dashboard:** Visão geral com gráficos e insights
   - **Metas:** Crie e acompanhe seus objetivos financeiros
   - **Assinatura:** Veja planos e recursos Premium
   - **Contas Bancárias:** Conecte e sincronize suas contas (PREMIUM/FAMILY)
   - **Admin:** Painel administrativo (se for admin)

### Via Integração Bancária (Pluggy)

1. **Obtenha Connect Token:** `POST /api/bank/connect-token`
2. **Exiba Widget:** Use o `widgetUrl` retornado para exibir o widget Pluggy
3. **Usuário Conecta:** Usuário conecta conta no widget
4. **Conecte ao Sistema:** `POST /api/bank/connect` com dados da conta
5. **Sincronização Automática:** Sistema sincroniza a cada hora automaticamente
6. **Sincronização Manual:** Use `POST /api/bank/accounts/:id/sync` quando necessário

---

## 📈 API Endpoints Completos

### Autenticação
- `GET /api/stats` - Estatísticas do usuário (requer token Bearer)
- `POST /api/chat` - Processar mensagem de chat

### Transações
- `GET /api/transactions` - Listar transações (paginado, query: `?month=11&year=2024&limit=20&page=1`)
- `GET /api/transactions/recent` - Últimas transações (query: `?limit=20`)
- `GET /api/transactions/chart` - Dados para gráficos (query: `?days=7`)
- `PUT /api/transactions/:id` - Atualizar transação
- `DELETE /api/transactions/:id` - Deletar transação
- `DELETE /api/transactions/reset` - Deletar todas do período (query: `?month=11&year=2024`)
- `GET /api/transactions/export` - Exportar CSV

### Metas (Goals)
- `GET /api/goals` - Listar metas do usuário
- `POST /api/goals` - Criar nova meta
- `PATCH /api/goals/:id/amount` - Atualizar progresso
- `DELETE /api/goals/:id` - Deletar meta

### Estatísticas
- `GET /api/stats` - Estatísticas completas (query: `?month=11&year=2024`)
  - Retorna: receitas, despesas, top categorias, gastos recorrentes detectados, insights de IA, dados de gamificação, ranking familiar (se aplicável)

### Analytics Avançado
- `GET /api/analytics` - Análises avançadas e predições (query: `?months=12`)
  - Retorna:
    - **Tendências Mensais:** Receitas, despesas e saldo dos últimos N meses
    - **Comparações:** Comparação com mês anterior e ano anterior
    - **Crescimento de Categorias:** Análise de crescimento por categoria nos últimos 6 meses
    - **Predições:** Previsão de gastos dos próximos 3 meses usando IA
    - Requer autenticação e plano PREMIUM/FAMILY para limites maiores

### Conexão e WebSocket
- `GET /api/connection/status` - Status do WhatsApp (connected, phoneNumber, uptime)

**WebSocket Events (Socket.io):**

**Cliente → Servidor:**
- `join:user` - Entrar na sala do usuário (data: `{ userId, token }`)
- `disconnect` - Desconectar do WebSocket

**Servidor → Cliente:**
- `qr` - QR Code atualizado (data: `{ qr: string }`)
- `connection:status` - Status da conexão (data: `{ connected: boolean, phoneNumber?: string }`)
- `notification` - Notificação em tempo real (data: `{ type, title, message, data, timestamp }`)

**Exemplo de Uso:**
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:4000');

socket.emit('join:user', { userId: 'user-id', token: 'dashboard-token' });

socket.on('qr', (data) => {
  console.log('QR Code:', data.qr);
});

socket.on('connection:status', (data) => {
  console.log('Conectado:', data.connected);
});

socket.on('notification', (notification) => {
  console.log('Nova notificação:', notification);
});
```

### Assinaturas
- `POST /api/subscriptions/checkout` - Criar sessão de pagamento (Stripe)
- `POST /api/subscriptions/webhook` - Webhook do Stripe

### Admin (requer role ADMIN ou x-admin-secret header)
- `GET /api/admin/waitlist` - Listar fila de espera (usuários não autorizados)
- `POST /api/admin/approve` - Aprovar usuário (body: `{ userId }`)
- `GET /api/admin/active-users` - Listar usuários ativos
- `POST /api/admin/revoke` - Revogar acesso de usuário (body: `{ userId }`)

### Usuários
- `GET /api/users` - Listar usuários (requer admin)

### Integração Bancária (Pluggy)
- `POST /api/bank/connect-token` - Criar token para widget Pluggy
- `GET /api/bank/connections` - Listar conexões do Pluggy
- `POST /api/bank/connect` - Conectar conta ao sistema (body: `{ itemId, accountId, provider }`)
- `GET /api/bank/accounts` - Listar contas bancárias do usuário
- `POST /api/bank/accounts/:accountId/sync` - Sincronizar transações de uma conta
- `POST /api/bank/sync-all` - Sincronizar todas as contas do usuário
- `POST /api/bank/accounts/:accountId/disconnect` - Desconectar conta
- `DELETE /api/bank/accounts/:accountId` - Deletar conta bancária

### API Keys (PREMIUM/FAMILY)
- `POST /api/api-keys` - Criar nova API key (body: `{ name? }`)
- `GET /api/api-keys` - Listar API keys do usuário
- `DELETE /api/api-keys/:keyId` - Revogar API key

### Endpoints Públicos (requer API Key)
- `GET /api/public/accounts` - Listar contas bancárias (query: filtros opcionais)
- `GET /api/public/transactions` - Buscar transações (query: `period`, `category`, `minAmount`, `maxAmount`, `accountId`)
- `GET /api/public/balance` - Obter saldo consolidado
- `GET /api/public/installments` - Listar parcelas e prestações
- `GET /api/public/bills` - Obter faturas vencidas/fechadas
- `GET /api/public/bill-summary` - Resumo da fatura atual

### Chat e Mensagens
- `POST /api/chat` - Processar mensagem de chat (body: `{ message, userId }`)

### Usuários
- `GET /api/users` - Listar usuários (requer admin)

---

## 🧪 Exemplos de Uso Detalhados

### Exemplo 1: Registro Simples de Texto

```typescript
// Usuário envia: "Gastei 50 em pizza"
// Backend processa:
const transaction = await parseTransaction("Gastei 50 em pizza");
// Retorna: { 
//   amount: 50, 
//   type: "EXPENSE", 
//   category: "bares e restaurantes",
//   description: undefined
// }

await addTransaction(userId, 50, "EXPENSE", "bares e restaurantes");
// Automaticamente:
// - Adiciona +10 XP
// - Atualiza streak
// - Verifica conquistas
// - Atualiza nível se necessário
// - Verifica alertas de orçamento
```

### Exemplo 2: Análise de Nota Fiscal

```typescript
// Usuário envia foto
const imageBuffer = await downloadMediaMessage(message, 'buffer', {});
const receipt = await analyzeReceipt(imageBuffer);
// Retorna: { 
//   amount: 200, 
//   category: "mercado", 
//   description: "Supermercado X",
//   items: [
//     { name: "Arroz", price: 15.90 },
//     { name: "Feijão", price: 8.50 }
//   ]
// }

await addTransaction(userId, 200, "EXPENSE", "mercado", "Supermercado X");
```

### Exemplo 3: Gamificação Completa

```typescript
// Após registrar transação
await addTransaction(userId, amount, type, category);

// 1. Adiciona XP
const xpGained = 10;
await prisma.user.update({
  where: { id: userId },
  data: { xp: { increment: xpGained } }
});

// 2. Calcula novo nível (sistema progressivo)
function calculateLevel(xp: number): number {
  if (xp < 100) return 1;
  if (xp < 250) return 2;
  if (xp < 450) return 3;
  if (xp < 700) return 4;
  // Level 5+: aumenta progressivamente
  let level = 4;
  let requiredXP = 700;
  while (xp >= requiredXP) {
    level++;
    const xpForNextLevel = 250 + (level - 5) * 50;
    requiredXP += xpForNextLevel;
  }
  return level;
}
const newLevel = calculateLevel(user.xp + xpGained);
if (newLevel > user.level) {
  // Usuário subiu de nível!
}

// 3. Atualiza streak
const diffHours = (now - lastActivity) / (1000 * 60 * 60);
if (diffHours < 24) {
  // Mesma streak
} else if (diffHours < 48) {
  // Incrementa streak
  await prisma.user.update({
    where: { id: userId },
    data: { streak: { increment: 1 } }
  });
} else {
  // Reseta streak
  await prisma.user.update({
    where: { id: userId },
    data: { streak: 1 }
  });
}

// 4. Verifica conquistas automaticamente
const achievements = await checkAchievements(userId);
// Verifica:
// - Primeiro Passo: primeira transação
// - Semana Completa: streak >= 7 dias
// - Mestre do Controle: dentro do orçamento 28/30 dias consecutivos
// - Poupador: receitas > despesas no mês atual
```

### Exemplo 4: Criação de Família

```typescript
// Usuário envia: /familia criar
const result = await createFamilyGroup(userId);

// Gera código único
let inviteCode = '';
let isUnique = false;
while (!isUnique) {
  inviteCode = randomBytes(3).toString('hex').toUpperCase(); // 6 caracteres
  const existing = await prisma.familyGroup.findUnique({
    where: { inviteCode }
  });
  if (!existing) isUnique = true;
}

// Cria família
const familyGroup = await prisma.familyGroup.create({
  data: {
    name: `Família de ${user.name}`,
    inviteCode,
    adminId: userId,
    members: { connect: { id: userId } }
  }
});

// Retorna: { familyGroup, inviteCode: "ABC123" }
```

### Exemplo 5: Relatório Familiar

```typescript
// Usuário envia: /familia
const report = await getFamilyReport(userId);

// Busca transações de todos os membros
const transactions = await prisma.transaction.findMany({
  where: {
    user: { familyGroupId: familyId },
    date: { gte: startDate, lte: endDate }
  },
  include: { user: true }
});

// Calcula totais
const expenses = transactions.filter(t => t.type === 'EXPENSE');
const incomes = transactions.filter(t => t.type === 'INCOME');
const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0);
const totalIncome = incomes.reduce((acc, t) => acc + t.amount, 0);

// Agrupa por membro e categoria
const byMember = {};
const byCategory = {};
expenses.forEach(t => {
  const memberName = t.user.name || t.user.phoneNumber;
  byMember[memberName] = (byMember[memberName] || 0) + t.amount;
  byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
});

// Retorna relatório completo
return {
  familyName: familyGroup.name,
  inviteCode: familyGroup.inviteCode,
  totalIncome,
  totalExpense,
  totalAvailable: totalIncome - totalExpense,
  byMember,
  byCategory,
  budgets: {...}, // Planos ativos
  memberCount: familyGroup.members.length
};
```

### Exemplo 6: Integração Bancária Completa

```typescript
// 1. Criar connect token
const response = await fetch('http://localhost:4000/api/bank/connect-token', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${dashboardToken}`
  }
});
const { connectToken, widgetUrl } = await response.json();

// 2. Exibir widget Pluggy
// widgetUrl: "https://cdn.pluggy.ai/pluggy-connect.html?connectToken=..."

// 3. Usuário conecta conta no widget
// Widget retorna: { itemId: "item_123", accountId: "acc_456" }

// 4. Conectar conta ao sistema
const connectResponse = await fetch('http://localhost:4000/api/bank/connect', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${dashboardToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    itemId: "item_123",
    accountId: "acc_456",
    provider: "Nubank"
  })
});
const bankAccount = await connectResponse.json();

// 5. Sincronizar transações manualmente
const syncResponse = await fetch(
  `http://localhost:4000/api/bank/accounts/${bankAccount.id}/sync`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${dashboardToken}`
    }
  }
);
const { synced, errors } = await syncResponse.json();
// Retorna: { synced: 15, errors: 0 }
```

### Exemplo 7: Uso de API Keys

```typescript
// 1. Criar API Key (via dashboard ou API)
const createKeyResponse = await fetch('http://localhost:4000/api/api-keys', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${dashboardToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ name: 'Minha Integração' })
});
const { apiKey } = await createKeyResponse.json();
// ⚠️ Guarde esta chave! Ela não será mostrada novamente.

// 2. Usar API Key para acessar dados
const transactionsResponse = await fetch(
  'http://localhost:4000/api/public/transactions?period=this_month&category=mercado',
  {
    headers: {
      'Authorization': `Bearer ${apiKey}` // sk-xxxxxxxx...
    }
  }
);
const { data } = await transactionsResponse.json();
// Retorna: { transactions: [...], total: 450.00 }

// 3. Listar API Keys
const keysResponse = await fetch('http://localhost:4000/api/api-keys', {
  headers: {
    'Authorization': `Bearer ${dashboardToken}`
  }
});
const { keys } = await keysResponse.json();
// Retorna: [{ id, name, isActive, lastUsedAt, keyPreview: "sk-***1234" }]

// 4. Revogar API Key
await fetch(`http://localhost:4000/api/api-keys/${keyId}`, {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${dashboardToken}`
  }
});
```

### Exemplo 8: Chat com IA e Ferramentas

```typescript
// Usuário pergunta: "Quanto gastei em mercado este mês?"

// Backend processa:
const history = conversationHistory.get(userId) || [];
history.push({ role: 'user', content: 'Quanto gastei em mercado este mês?' });

// IA decide usar ferramenta
const tools = [
  {
    name: 'getTransactions',
    description: 'Busca transações com filtros',
    execute: async ({ period, category }) => {
      const transactions = await prisma.transaction.findMany({
        where: {
          userId,
          category: category || undefined,
          date: getPeriodFilter(period)
        }
      });
      return {
        total: transactions.reduce((sum, t) => sum + t.amount, 0),
        count: transactions.length,
        transactions
      };
    }
  }
];

// IA usa a ferramenta
const toolResult = await tools[0].execute({ 
  period: 'this_month', 
  category: 'mercado' 
});
// Retorna: { total: 450.00, count: 5 }

// IA formata resposta
const response = `Você gastou R$ ${toolResult.total.toFixed(2)} em mercado este mês em ${toolResult.count} transações.`;

history.push({ role: 'assistant', content: response });
// Resposta enviada ao usuário
```

### Exemplo 9: Processamento via Fila

```typescript
// Adicionar job à fila
import { addTransactionJob } from './queues/transaction.queue.js';

// Processamento assíncrono
const job = await addTransactionJob(
  userId,
  "Gastei 50 em pizza",
  'text',
  { source: 'whatsapp' }
);

// Job é processado em background
// Worker processa:
// 1. parseTransaction("Gastei 50 em pizza")
// 2. addTransaction(userId, 50, "EXPENSE", "bares e restaurantes")
// 3. Emite eventos (transaction.created)
// 4. Verifica conquistas
// 5. Envia notificação

// Verificar status do job
const status = await getJobStatus(job.id);
// Retorna: { id, state: 'completed', result: {...} }
```

### Exemplo 10: WebSocket e Notificações

```typescript
// Cliente (Frontend)
import io from 'socket.io-client';

const socket = io('http://localhost:4000');

// Entrar na sala do usuário
socket.emit('join:user', { 
  userId: 'user-123', 
  token: 'dashboard-token-abc' 
});

// Escutar QR Code
socket.on('qr', (data) => {
  const qrImage = document.getElementById('qr-code');
  qrImage.src = data.qr; // data:image/png;base64,...
});

// Escutar status de conexão
socket.on('connection:status', (data) => {
  if (data.connected) {
    console.log(`Conectado como: ${data.phoneNumber}`);
  } else {
    console.log('Desconectado');
  }
});

// Escutar notificações
socket.on('notification', (notification) => {
  // Exibir notificação na UI
  showNotification({
    type: notification.type,
    title: notification.title,
    message: notification.message,
    timestamp: notification.timestamp
  });
  
  // Exemplo de notificação:
  // {
  //   type: 'ACHIEVEMENT_UNLOCKED',
  //   title: '🏆 Primeiro Passo Desbloqueada!',
  //   message: 'Você ganhou 50 XP!',
  //   timestamp: '2024-01-15T10:30:00Z'
  // }
});
```

### Exemplo 11: Criação e Acompanhamento de Metas

```typescript
// Criar meta
const goal = await fetch('http://localhost:4000/api/goals', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${dashboardToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Viagem para Japão',
    targetAmount: 15000,
    deadline: '2024-12-31',
    icon: '✈️'
  })
});
// Retorna: { id, name, targetAmount: 15000, currentAmount: 0, ... }

// Atualizar progresso
const update = await fetch(`http://localhost:4000/api/goals/${goalId}/amount`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${dashboardToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ amount: 5000 })
});
// Retorna: { 
//   goal: { currentAmount: 5000, progress: 33.33 },
//   reached: false 
// }

// Se atingir meta (currentAmount >= targetAmount)
// Sistema emite evento goal.reached
// Notificação é enviada automaticamente
```

### Exemplo 12: Sistema de Eventos

```typescript
import { eventBus, Events } from './events/eventBus.js';
import { addTransaction } from './services/finance.js';

// Registrar transação
const { transaction } = await addTransaction(userId, 50, 'EXPENSE', 'mercado');

// Evento é emitido automaticamente
eventBus.emit(Events.TRANSACTION_CREATED, {
  userId,
  transactionId: transaction.id,
  month: new Date().getMonth() + 1,
  year: new Date().getFullYear()
});

// Listeners automáticos executam:
// 1. Invalida cache de estatísticas
// 2. Verifica conquistas
// 3. Verifica alertas de orçamento
// 4. Envia notificação via WebSocket

// Escutar eventos customizados
eventBus.on(Events.ACHIEVEMENT_UNLOCKED, async (data) => {
  console.log(`Conquista desbloqueada: ${data.achievementName}`);
  // Fazer algo customizado
});
```

### Exemplo 13: Chat com IA e Streaming

```typescript
import { processChatWithTools } from './services/ai-chat.service.js';

// Processar mensagem com streaming
let fullResponse = '';
await processChatWithTools(
  userId,
  [
    { role: 'user', content: 'Quanto gastei este mês?' }
  ],
  (chunk) => {
    // Recebe chunks em tempo real
    fullResponse += chunk;
    console.log('Chunk recebido:', chunk);
    // Enviar para frontend via WebSocket
    socket.emit('chat:chunk', chunk);
  }
);

// Resposta completa após streaming
console.log('Resposta completa:', fullResponse);
```

### Exemplo 14: Geração de PIX

```typescript
import { generatePix } from './services/ai-tools/pix.js';

// Via ferramenta de IA (automático)
// Usuário: "Gera um PIX de 50 reais para Maria"
// IA chama automaticamente:

const result = await generatePix.execute({
  amount: 50,
  description: 'Pagamento',
  receiverName: 'Maria',
  pixKey: 'maria@email.com' // Opcional
});

// Retorna:
// {
//   success: true,
//   pixCode: '00020101021126580014br.gov.bcb.pix...',
//   amount: 50,
//   receiverName: 'Maria',
//   message: '✅ PIX gerado com sucesso!',
//   instructions: 'Copie o código acima...'
// }
```

### Exemplo 15: Sistema de Ciclos

```typescript
import { getCycleRange, getCurrentCycleInfo } from './services/date.service.js';

// Obter ciclo atual
const { month, year } = getCurrentCycleInfo();
// Se hoje é 15 de Janeiro: { month: 1, year: 2024 }

// Obter range do ciclo
const { startDate, endDate } = getCycleRange(month, year);
// Para Janeiro: startDate = 9/Dez, endDate = 8/Jan

// Usar em queries
const transactions = await prisma.transaction.findMany({
  where: {
    userId,
    createdAt: {
      gte: startDate,
      lte: endDate
    }
  }
});
```

### Exemplo 16: Detecção de Gastos Recorrentes

```typescript
import { detectRecurringExpenses } from './services/recurring.service.js';

// Detectar gastos recorrentes
const recurring = await detectRecurringExpenses(userId, 10);

// Retorna:
// [
//   {
//     name: "Netflix",
//     amount: 29.90,
//     category: "serviços",
//     frequency: "monthly",
//     confidence: 0.95,
//     lastOccurrence: "2024-01-15",
//     occurrences: 12
//   },
//   {
//     name: "Supermercado X",
//     amount: 450.00,
//     category: "mercado",
//     frequency: "monthly",
//     confidence: 0.85,
//     lastOccurrence: "2024-01-10",
//     occurrences: 6
//   }
// ]

// Usar em insights
console.log(`Você tem ${recurring.length} gastos recorrentes identificados`);
```

### Exemplo 17: Análise Preditiva

```typescript
import { predictMonthlyExpenses, comparePredictionWithReality } from './services/prediction.service.js';

// Prever gastos dos próximos 3 meses
const predictions = await predictMonthlyExpenses(userId, 3);

// Retorna:
// [
//   {
//     month: 2,
//     year: 2024,
//     predicted: 2500.50,
//     confidence: 0.85,
//     factors: ["sazonalidade", "tendência de aumento"]
//   },
//   {
//     month: 3,
//     year: 2024,
//     predicted: 2300.00,
//     confidence: 0.80,
//     factors: ["média histórica"]
//   }
// ]

// Comparar previsão com realidade (após o mês passar)
const comparison = await comparePredictionWithReality(userId, 1, 2024);
// Retorna:
// {
//   predicted: 2500.50,
//   actual: 2450.00,
//   difference: -50.50,
//   accuracy: 0.98
// }
```

### Exemplo 18: Sistema de Contexto de Usuário

```typescript
import { userContext, getCurrentUserId } from './services/context.js';

// Executar código com contexto
await userContext.run({ userId: 'user-123' }, async () => {
  // Dentro deste contexto, userId está disponível
  const currentUserId = getCurrentUserId();
  console.log(currentUserId); // 'user-123'
  
  // Ferramentas de IA têm acesso automático
  await someTool.execute({});
  // Tool pode chamar getCurrentUserId() internamente
});

// Fora do contexto
const userId = getCurrentUserId();
console.log(userId); // undefined
```

### Exemplo 19: Histórico de Chat Persistente

```typescript
import { prisma } from './services/finance.js';

// Salvar mensagem do usuário
await prisma.chatHistory.create({
  data: {
    userId: 'user-123',
    role: 'user',
    content: 'Quanto gastei este mês?'
  }
});

// Buscar histórico
const history = await prisma.chatHistory.findMany({
  where: { userId: 'user-123' },
  orderBy: { createdAt: 'asc' },
  take: 10
});

// Usar no chat com IA
const messages = history.map(h => ({
  role: h.role as 'user' | 'assistant',
  content: h.content
}));

await processChatWithTools(userId, messages, onStream);
```

### Exemplo 20: Sugestões Dinâmicas

```typescript
import { generateSuggestions } from './services/ai-chat.service.js';

// Gerar sugestões após resposta
const suggestions = await generateSuggestions(
  userId,
  'Quanto gastei este mês?',
  'Você gastou R$ 450,00 este mês em 5 transações.'
);

// Retorna:
// [
//   "Mostre gráfico de gastos",
//   "Compare com mês anterior",
//   "Analise por categoria"
// ]

// Exibir como botões no frontend
suggestions.forEach(suggestion => {
  // Criar botão com texto da sugestão
  // Ao clicar, enviar como nova mensagem
});
```

---

## 🔒 Segurança

### Autenticação e Autorização

- **Tokens de Dashboard:** Acesso único por usuário (UUID v4)
- **Autenticação Multi-Camada:** 
  - Bearer Token para APIs web (header `Authorization: Bearer <token>`)
  - API Keys para acesso programático (header `Authorization: Bearer <api-key>`)
  - Query parameter `?token=<token>` como alternativa
- **Validação de Usuário:** 
  - Verifica se usuário está autorizado (`isAuthorized`)
  - Valida token e associa ao usuário correto
- **Autenticação Admin:** 
  - Verifica role `ADMIN` do usuário autenticado OU
  - Valida secret via header `x-admin-secret` (obrigatório em produção)
- **Validação de Bot:** 
  - Valida secret via header `x-bot-secret`
  - Em produção: sempre exige secret válido
  - Em desenvolvimento: permite localhost OU secret
- **API Key Authentication:**
  - Formato: `sk-` seguido de 32 caracteres alfanuméricos
  - Validação de formato antes de buscar no banco
  - Rastreamento de último uso (`lastUsedAt`)
  - Revogação imediata ao desativar

### Validação de Dados

Sistema completo de validação:
- **Telefone:** Formato brasileiro/internacional validado
- **Email:** Regex validado, formato correto
- **Valores Monetários:** Positivos, limites máximos configuráveis
- **Categorias:** Lista permitida de 51 categorias
- **Datas:** Intervalos válidos, validação de formato
- **Sanitização:** Remove HTML, limita tamanho de strings
- **Zod Schemas:** Validação type-safe em runtime

### Tratamento de Erros

Sistema estruturado:
- **Classes de Erro Customizadas:**
  - `ValidationError` - Erros de validação (400)
  - `AuthenticationError` - Erros de autenticação (401)
  - `NotFoundError` - Recursos não encontrados (404)
  - `ForbiddenError` - Acesso negado (403)
- **Logging Estruturado:** 
  - Contexto completo de cada erro
  - Logs com Pino (estruturados em JSON)
  - Níveis de log: error, warn, info, debug
- **Middleware Global:** Captura e formata erros consistentemente
- **Mensagens Informativas:** Erros retornam mensagens claras sem expor detalhes internos

### Rate Limiting Inteligente

Sistema baseado em planos:
- **API Geral:** 
  - FREE: 100 req/15min
  - PREMIUM: 1000 req/15min
  - FAMILY: 2000 req/15min
- **Endpoints Pesados (IA/Analytics):** 
  - FREE: 10/hora
  - PREMIUM: 200/hora
  - FAMILY: 500/hora
- **Chat/Bot:** 30 mensagens por minuto
- **Headers de Rate Limit:**
  - `X-RateLimit-Limit` - Limite total
  - `X-RateLimit-Remaining` - Requisições restantes
  - `X-RateLimit-Reset` - Timestamp de reset
- **Cache-Based:** Usa Redis ou memória para rastreamento eficiente

### Outras Medidas de Segurança

- **CORS:** Configurado para desenvolvimento e produção
- **Chaves de Acesso:** Sistema de controle de acesso via chaves únicas
- **Sanitização de Inputs:** Todos os inputs são sanitizados antes do processamento
- **SQL Injection Protection:** Prisma ORM previne SQL injection
- **XSS Protection:** Sanitização de strings, escape de HTML
- **HTTPS:** Recomendado em produção (via proxy reverso)

---

## 🎨 Interface do Dashboard

O Dashboard foi projetado com uma estética **Dark Mode Premium**, seguindo princípios de **Bento Grid** e **Glassmorphism**:

### Páginas Disponíveis

- **Dashboard Principal (`/dashboard`):**
  - Sidebar lateral com navegação moderna e perfil do usuário
  - Cards de estatísticas: Receitas, Despesas e Saldo em destaque
  - Gráficos interativos: Visualização de fluxo de caixa (7 dias) usando Recharts
  - Insights de IA: Conselhos automáticos baseados nos seus dados
  - Top Categorias: Ranking visual de gastos
  - Histórico completo: Tabela paginada com filtros
  - Exportação CSV: Download de dados para análise externa

- **Metas (`/goals`):**
  - Visualização de todas as metas financeiras
  - Criação e edição de metas
  - Acompanhamento de progresso em tempo real

- **Assinatura (`/pricing`):**
  - Visualização de planos disponíveis
  - Integração com Stripe para checkout
  - Gerenciamento de assinatura

- **Conexão (`/connection`):**
  - QR Code em tempo real para WhatsApp (via WebSocket)
  - Status da conexão
  - Instruções de conexão

- **Chat (`/chat`):**
  - Interface de chat com IA
  - Análise de transações
  - Sugestões dinâmicas

- **Admin (`/admin`):**
  - Painel administrativo (apenas para admins)
  - Gerenciamento de usuários
  - Fila de espera
  - Aprovação de usuários

### Componentes Principais

- **Navbar:** Navegação superior com links principais
- **ConnectionManager:** Gerenciamento de conexão WhatsApp
- **ChatInterface:** Interface de chat com IA
- **Artifacts:** Visualização de documentos criados pela IA
- **UI Components:** Biblioteca completa de componentes (Radix UI)

---

## 📄 Licença

Este projeto está licenciado sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para:
- 🐛 Reportar bugs
- 💡 Sugerir novas funcionalidades
- 📝 Melhorar a documentação
- 🔧 Enviar pull requests

---

## 📞 Suporte e Troubleshooting

### Logs e Debugging

**Backend:**
- Logs estruturados com Pino
- Níveis: `error`, `warn`, `info`, `debug`
- Formato JSON em produção, pretty em desenvolvimento
- Contexto completo em cada log

**Verificar Logs:**
```bash
# Backend
cd backend
npm run dev  # Logs no console

# Docker
docker logs moneyflow-backend
docker logs moneyflow-postgres
```

### Problemas Comuns

**1. Erro de Conexão com Banco de Dados**
```bash
# Verificar se PostgreSQL está rodando
docker ps | grep postgres

# Verificar variável DATABASE_URL
echo $DATABASE_URL

# Testar conexão
psql $DATABASE_URL
```

**2. WhatsApp Bot não Conecta**
- Verificar QR Code em `http://localhost:3000/connection`
- Verificar se WebSocket está funcionando
- Limpar sessão: deletar pasta `auth_info_baileys` (se existir)

**3. Erro de Autenticação**
- Verificar se usuário está autorizado (`isAuthorized = true`)
- Verificar token no header `Authorization: Bearer <token>`
- Verificar se `dashboardToken` está correto

**4. Rate Limit Excedido**
- Verificar headers `X-RateLimit-*`
- Aguardar reset ou fazer upgrade de plano
- Verificar se Redis está configurado (melhora performance)

**5. Pluggy não Sincroniza**
- Verificar credenciais (`PLUGGY_CLIENT_ID`, `PLUGGY_CLIENT_SECRET`)
- Verificar se conta está `CONNECTED`
- Verificar logs do job de sincronização
- Executar sincronização manual: `POST /api/bank/accounts/:id/sync`

### Comandos Úteis

**Prisma:**
```bash
# Gerar cliente Prisma
npx prisma generate

# Criar nova migration
npx prisma migrate dev --name nome_da_migration

# Resetar banco (CUIDADO: apaga todos os dados)
npx prisma migrate reset

# Abrir Prisma Studio (GUI)
npx prisma studio
```

**Docker:**
```bash
# Ver logs
docker-compose logs -f

# Reiniciar serviços
docker-compose restart

# Parar tudo
docker-compose down

# Parar e remover volumes (CUIDADO: apaga dados)
docker-compose down -v
```

**Desenvolvimento:**
```bash
# Limpar node_modules e reinstalar
rm -rf node_modules package-lock.json
npm install

# Verificar variáveis de ambiente
cat .env

# Testar conexão com API
curl http://localhost:4000/api/connection/status
```

### Suporte

Para dúvidas ou problemas:
1. Abra uma [Issue](../../issues) no GitHub
2. Consulte os logs do backend para erros detalhados
3. Verifique a documentação da API em `/public/openapi.json` (se disponível)
4. Verifique se todas as variáveis de ambiente estão configuradas

---

## 🎯 Roadmap Futuro

### ✅ Implementado

- [x] ~~Integração bancária completa (Pluggy/Open Banking)~~ ✅
- [x] ~~Análise preditiva de gastos com IA~~ ✅
- [x] ~~Analytics avançado com tendências e comparações~~ ✅
- [x] ~~Sistema de cache (Redis)~~ ✅
- [x] ~~Rate limiting inteligente baseado em planos~~ ✅
- [x] ~~Sistema de filas assíncronas (BullMQ)~~ ✅
- [x] ~~Sistema de eventos (Event Bus)~~ ✅
- [x] ~~Notificações em tempo real via WebSocket~~ ✅
- [x] ~~API Keys para acesso programático~~ ✅
- [x] ~~MCP Server para editores~~ ✅
- [x] ~~Sistema de documentos e arquivos~~ ✅
- [x] ~~Job de sincronização automática~~ ✅
- [x] ~~App mobile (React Native/Expo)~~ ✅

### 🚧 Em Desenvolvimento / Planejado

- [ ] Notificações push nativas (mobile)
- [ ] Relatórios PDF personalizados
- [ ] Integração com mais serviços de pagamento
- [ ] Sistema de tags personalizadas
- [ ] Exportação para Excel/Google Sheets
- [ ] Dashboard de contas bancárias no frontend
- [ ] Webhook do Pluggy para sincronização em tempo real
- [ ] Dashboard de analytics avançado no frontend
- [ ] Suporte a múltiplas moedas
- [ ] Categorias personalizadas por usuário
- [ ] Templates de orçamento
- [ ] Integração com Google Calendar para lembretes
- [ ] Modo offline para mobile
- [ ] Backup automático de dados
- [ ] Exportação completa de dados (GDPR compliance)

---

## 📚 Recursos Adicionais

### Documentação de API

- **Endpoints REST:** Todos os endpoints documentados acima
- **WebSocket:** Eventos Socket.io documentados
- **Autenticação:** Sistema completo de autenticação documentado
- **Rate Limits:** Limites por plano documentados

### Integrações

- **OpenAI:** GPT-4o, Whisper, Vision, TTS
- **Pluggy:** Open Banking Brasil (100+ instituições)
- **Stripe:** Pagamentos e assinaturas
- **Socket.io:** WebSocket em tempo real
- **Redis:** Cache e filas (opcional)
- **PostgreSQL:** Banco de dados principal

### Performance

- **Cache Inteligente:** Redis ou memória para análises pesadas
- **Processamento Assíncrono:** Filas BullMQ para tarefas pesadas
- **Rate Limiting:** Proteção contra abuso
- **Indexação:** Índices otimizados no banco de dados
- **Paginação:** Todas as listagens são paginadas

### Escalabilidade

- **Arquitetura Modular:** Serviços separados e desacoplados
- **Event-Driven:** Sistema de eventos para comunicação assíncrona
- **Filas:** Processamento assíncrono de tarefas pesadas
- **Cache:** Reduz carga no banco de dados
- **Docker:** Fácil deploy e escalonamento

### Monitoramento

- **Logging Estruturado:** Logs em JSON com contexto completo
- **Health Checks:** Verificação de saúde dos serviços
- **Error Tracking:** Sistema completo de rastreamento de erros
- **Metrics:** Rate limiting expõe métricas via headers

---

**MoneyFlow** - Transformando cada centavo em inteligência. 💰🤖

---

