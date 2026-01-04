/**
 * Descrições centralizadas de todas as ferramentas de IA
 * Este arquivo mantém consistência entre as ferramentas locais
 */

export const toolDescriptions = {
  // ===== FERRAMENTAS FINANCEIRAS PRINCIPAIS =====

  getAccounts:
    "Obtém todas as contas financeiras conectadas do usuário através do Open Banking. Lista bancos, cartões de crédito, investimentos, empréstimos com saldos, tipos, subtipos, nomes, números das contas e nomes comerciais das instituições. Use quando o usuário pergunta sobre suas contas, precisa de accountId ou itemId para outras ferramentas, quer visão geral das instituições conectadas, ou para análises que requerem contexto de múltiplas contas.",

  getTransactions:
    'Obtém histórico de transações financeiras com filtros avançados para análise detalhada. Filtra por período, categorias, valores, tipos de conta. Use para análise de gastos, busca de transações específicas, relatórios de movimento financeiro, identificação de padrões de consumo. ESTRATÉGIA: Use filtros amplos quando não tem filtros específicos (ex: buscar por período e filtrar internamente por pessoa). SEMPRE classifique transações como ENTRADAS, INVESTIMENTOS ou GASTOS REAIS ao processar resultados.',

  getInstallments:
    "Obtém informações detalhadas sobre compras parceladas e cronogramas de pagamento. Analisa parcelas de cartão de crédito, agrupa por compras originais, calcula estatísticas (total de parcelas, valores, distribuição) e mostra cronograma de pagamentos futuros. Use quando o usuário pergunta sobre parcelas/prestações, análise de fluxo de caixa futuro, planejamento de pagamentos ou identificação de compromissos financeiros.",

  getBills:
    "Obtém faturas de cartão de crédito já vencidas/fechadas para controle de pagamentos. Lista apenas faturas com vencimento no passado, mostra valores totais e mínimos, indica se permite parcelamento. Use quando o usuário pergunta sobre faturas atrasadas, análise de dívidas pendentes, planejamento de pagamentos de faturas ou controle de obrigações financeiras. Para fatura atual/aberta use getBillSummary.",

  getBillSummary:
    "Calcula o resumo da fatura atual do cartão de crédito (ainda não fechada). Calcula valor aproximado da fatura atual, mostra limite total e disponível, considera período entre datas de fechamento, detecta cartões sem data de fechamento, sugere configuração de datas. Use quando o usuário pergunta sobre fatura atual/aberta, controle de gastos no período corrente, planejamento antes do fechamento da fatura, monitoramento de limite disponível. IMPORTANTE: Sempre avisar que valores são aproximados. Para faturas já fechadas/vencidas use getBills.",

  getBalance:
    "Obtém saldo consolidado de todas as contas bancárias do usuário. Soma saldos de contas correntes e poupança, agrupa por tipo de conta, calcula saldo total disponível, exclui cartões de crédito do cálculo. Use quando o usuário pergunta sobre saldo disponível, análise de liquidez, planejamento financeiro básico ou visão geral da situação financeira.",

  getBalanceByAccount:
    "Obtém saldo e detalhes de uma conta bancária específica por accountId ou itemId. Mostra saldo atual, tipo de conta, subtipo e informações específicas da conta. Use quando o usuário pergunta sobre saldo de uma conta específica, análise detalhada de uma conta individual, ou quando precisa de informações específicas de uma única conta.",

  manualUpdate: `Força sincronização manual de todas as contas conectadas com as instituições financeiras. Sincroniza dados de todas as contas conectadas, busca transações mais recentes, atualiza saldos e informações de conta, fornece status detalhado do processo. Não é instável, mas pode demorar um pouco.
  
  EXECUTE IMEDIATAMENTE QUANDO:
  - Usuário menciona dados desatualizados/ausentes
  - Pedidos de "atualizar", "sincronizar", "dados recentes"  
  - Transações recentes não aparecem
  - Análises que requerem dados atualizados
  
  NÃO pergunte confirmação - execute automaticamente quando qualquer condição for atendida.`,

  manageClosingDate: `Gerencia datas de fechamento de faturas de cartões de crédito para cálculos precisos. Lista cartões disponíveis, insere/atualiza/remove datas de fechamento, controla status ativo/inativo, adiciona notas explicativas. Use quando getBillSummary indica falta de data de fechamento, usuário quer configurar datas, melhorar precisão do cálculo de faturas, gerenciar configurações de cartões.

    Operações: LIST_ACCOUNTS (lista cartões), INSERT (cria nova data), UPDATE (atualiza data existente), DELETE (remove configuração), GET (consulta configurações). O dia de fechamento deve ser entre 1-31.`,

  // ===== FERRAMENTAS DE CRIAÇÃO DE CONTEÚDO (ARTIFACTS) =====

  createDocument: `
    Cria documentos de texto, código ou planilhas. 
    
    ❌ NUNCA use para gráficos ou visualizações - use generateTransactionChart para isso.
    
    ✅ Use APENAS quando o usuário pedir explicitamente:
    - Código Python/JavaScript para análise
    - Relatórios em formato texto/markdown
    - Planilhas CSV/Excel
    - Scripts ou programas
    - Documentos para download
    
    NÃO use se o pedido mencionar: gráfico, chart, visualização.
  `,

  updateDocument:
    "Atualiza documentos existentes baseado em feedback ou novas necessidades. Modifica códigos existentes, atualiza planilhas com novos dados, refina relatórios e textos. Use quando o usuário pede alterações em documento criado, refinar códigos ou relatórios, adicionar funcionalidades, corrigir problemas identificados.",

  requestSuggestions:
    "Gera sugestões de melhoria para documentos usando IA. Analisa conteúdo existente, sugere melhorias de texto, considera dados financeiros no contexto. Use para melhorar relatórios criados, refinar análises escritas, otimizar documentos, feedback automático de qualidade.",

  // ===== FERRAMENTAS AUXILIARES =====

  getWeather:
    "Obtém informações meteorológicas atuais para uma localização. Fornece temperatura atual, previsão horária, horários de nascer/pôr do sol. Use para contexto em análises sazonais, correlações com gastos (clima vs consumo), informações gerais solicitadas.",

  getApiKeyInfo:
    "Obtém informações sobre como gerar e usar API keys. Fornece instruções passo a passo para criação de API keys, exemplos de uso, lista de ferramentas disponíveis. Use quando usuário pergunta sobre APIs, como obter acesso programático, ou configurar integrações.",

  searchWeb:
    "Busca informações na web usando Tavily API para questões que requerem dados atualizados. Obtém informações de notícias, preços, cotações, dados econômicos atuais e outras informações não disponíveis na base de conhecimento. Use para perguntas sobre cotações atuais, notícias econômicas, dados de mercado em tempo real ou qualquer informação que precise ser atualizada.",

  generateTransactionCharts: `
    USAR EXCLUSIVAMENTE para gerar GRÁFICOS VISUAIS de transações financeiras.
    ESSA TOOL PODE BUSCAR AS TRANSACOES E GERAR OS GRAFICOS.
    
    ✅ USE ESTA TOOL quando o usuário pedir:
    - "Mostre um gráfico de..."
    - "Visualize minhas despesas..."
    - "Gere um chart/gráfico de..."
    - "Quero ver graficamente..."
    - Qualquer pedido que mencione: gráfico, chart, visualização, dashboard
    
    ❌ NÃO use para:
    - Relatórios em texto
    - Análises sem visualização
    - Códigos ou documentos
    
    IMPORTANTE: Esta tool gera APENAS o JSON para renderizar gráficos visuais.
    O resultado é renderizado automaticamente como gráfico interativo.
    NÃO criar documento adicional após usar esta tool.
  `,
} as const;

// Tipo para garantir consistência
export type ToolName = keyof typeof toolDescriptions;

// Helper para validar se uma ferramenta existe
export const isValidToolName = (name: string): name is ToolName => {
  return name in toolDescriptions;
};

// Lista de todas as ferramentas disponíveis
export const availableTools = Object.keys(toolDescriptions) as ToolName[];

// Categorização das ferramentas
export const toolCategories = {
  financial: [
    "getAccounts",
    "getTransactions",
    "getInstallments",
    "getBills",
    "getBillSummary",
    "getBalance",
    "getBalanceByAccount",
    "manualUpdate",
    "manageClosingDate",
    "generateTransactionCharts",
  ] as ToolName[],

  content: [
    "createDocument",
    "updateDocument",
    "requestSuggestions",
  ] as ToolName[],

  utility: ["getWeather", "getApiKeyInfo", "searchWeb"] as ToolName[],
} as const;

