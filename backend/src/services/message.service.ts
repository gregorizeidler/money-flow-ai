import { handleAuthFlow, handleSystemCommands } from '../commands/system.command.js';
import { handleFinanceCommands } from '../commands/finance.command.js';
import { handleFamilyCommands } from '../commands/family.command.js';
import { handlePlanningCommands } from '../commands/planning.command.js';
import { parseTransaction } from './ai.js';
import { addTransaction, checkBudgetAlert, prisma } from './finance.js';
import { checkAchievements } from './gamification.js';
import { processChatWithTools, generateSuggestions } from './ai-chat.service.js';

export async function processUserMessage(
    userId: string,
    text: string,
    reply: (text: string) => Promise<void>
) {
    // 1. Auth Flow (Gatekeeper)
    const handledAuth = await handleAuthFlow(userId, text, reply);
    if (handledAuth) return;

    // 2. Finance Commands
    if (await handleFinanceCommands(userId, text, reply)) return;

    // 3. Family Commands
    if (await handleFamilyCommands(userId, text, reply)) return;

    // 4. Planning Commands
    if (await handlePlanningCommands(userId, text, reply)) return;

    // 5. System Commands (Help, Name)
    if (await handleSystemCommands(userId, text, reply)) return;

    // 6. Verificar se é uma pergunta de análise financeira (usa chat com tools)
    const isAnalysisQuestion = isFinancialAnalysisQuestion(text);
    
    if (isAnalysisQuestion) {
        try {
            // Obter histórico de conversa do banco de dados (últimas 10 mensagens)
            const historyFromDb = await prisma.chatHistory.findMany({
                where: { userId },
                orderBy: { createdAt: 'asc' },
                take: 10,
            });

            const history = historyFromDb.map(h => ({
                role: h.role as 'user' | 'assistant',
                content: h.content,
            }));
            
            // Adicionar mensagem atual do usuário ao banco
            await prisma.chatHistory.create({
                data: { userId, role: 'user', content: text },
            });

            // Adicionar mensagem atual ao histórico para a IA
            history.push({ role: 'user', content: text });
            
            // Processar com tools
            let fullResponse = '';
            await processChatWithTools(
                userId,
                history,
                (chunk) => {
                    fullResponse += chunk;
                }
            );
            
            // Adicionar resposta da assistente ao banco
            await prisma.chatHistory.create({
                data: { userId, role: 'assistant', content: fullResponse },
            });
            
            // Gerar sugestões dinâmicas
            const suggestions = await generateSuggestions(userId, text, fullResponse);
            
            // Enviar resposta
            await reply(fullResponse);
            
            // Enviar sugestões se houver (limitado a 3)
            if (suggestions.length > 0) {
                const suggestionsText = '\n\n💡 *Sugestões:*\n' + suggestions.slice(0, 3).map((s, i) => `${i + 1}. ${s}`).join('\n');
                await reply(suggestionsText);
            }
            
            return;
        } catch (error) {
            console.error('Erro ao processar chat com tools:', error);
            // Fallback para processamento normal
        }
    }

    // 7. AI Transaction Processing (Fallback)
    const transactionData = await parseTransaction(text);

    if (!transactionData) {
        await reply('🤔 Não entendi. Tente algo como: "Gastei 50 reais em pizza" ou digite *ajuda*');
        return;
    }

    const { transaction, xpGained } = await addTransaction(
        userId,
        transactionData.amount,
        transactionData.type,
        transactionData.category,
        transactionData.description
    );

    const emoji = transactionData.type === 'INCOME' ? '💵' : '💸';
    let response = `${emoji} *Registrado!*\n\n`;
    response += `Valor: R$ ${transactionData.amount.toFixed(2)}\n`;
    response += `Categoria: ${transactionData.category}\n`;
    response += `Tipo: ${transactionData.type === 'INCOME' ? 'Receita' : 'Despesa'}\n`;
    response += `\n🎮 +${xpGained} XP`;

    // Verificar conquistas
    const achievements = await checkAchievements(userId);
    if (achievements.length > 0) {
        response += '\n\n' + achievements.join('\n');
    }

    // Verificar alertas de orçamento
    const alert = await checkBudgetAlert(userId, transactionData.category);
    if (alert) {
        response += '\n\n' + alert.message;
    }

    await reply(response);
}

// Função auxiliar para detectar se é uma pergunta de análise financeira
function isFinancialAnalysisQuestion(text: string): boolean {
    const lowerText = text.toLowerCase();
    
    // Palavras-chave que indicam análise financeira
    const analysisKeywords = [
        'quanto', 'quanto gastei', 'quanto tenho', 'quanto sobrou',
        'saldo', 'gastos', 'despesas', 'receitas', 'entradas',
        'análise', 'analise', 'resumo', 'relatório', 'relatorio',
        'categoria', 'categorias', 'top', 'mais', 'menos',
        'parcelas', 'parcela', 'fatura', 'faturas',
        'gráfico', 'grafico', 'chart', 'visualizar',
        'comparar', 'comparação', 'comparacao',
        'tendência', 'tendencia', 'padrão', 'padrao',
        'mostre', 'mostrar', 'liste', 'listar',
        'quais', 'quais são', 'quais sao',
    ];
    
    // Perguntas que começam com palavras de análise
    const questionWords = ['qual', 'quais', 'quanto', 'como', 'quando', 'onde', 'por que', 'porque'];
    
    // Verificar se contém palavras-chave ou é uma pergunta
    const hasKeywords = analysisKeywords.some(keyword => lowerText.includes(keyword));
    const isQuestion = questionWords.some(word => lowerText.startsWith(word)) || lowerText.includes('?');
    
    // Não é análise se for claramente um registro de transação
    const isTransaction = /(gastei|recebi|paguei|comprei|vendi)\s+\d+/i.test(text);
    
    return (hasKeywords || isQuestion) && !isTransaction;
}
