import { generateText, streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import {
  getAccounts,
  getTransactions,
  getBalance,
  getInstallments,
  getBills,
  getBillSummary,
  manualUpdate,
  generateTransactionChart,
  createDocument,
  updateDocument,
  searchWeb,
  getWeather,
  generatePix,
} from './ai-tools/index.js';
import { generateSystemPrompt } from './ai-prompts.js';
import { userContext } from './context.js';

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export async function processChatWithTools(
  userId: string,
  messages: ChatMessage[],
  onStream?: (chunk: string) => void
): Promise<string> {
  return userContext.run({ userId }, async () => {
    try {
      const result = streamText({
        model: openai('gpt-4o'),
        system: generateSystemPrompt(),
        messages: messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
        maxSteps: 5,
        tools: {
          getAccounts,
          getTransactions,
          getBalance,
          getInstallments,
          getBills,
          getBillSummary,
          manualUpdate,
          generateTransactionChart,
          createDocument,
          updateDocument,
        searchWeb,
        getWeather,
        generatePix,
      },
        onFinish: async ({ response, usage }) => {
          console.log('Chat finished:', {
            userId,
            tokensUsed: usage?.totalTokens,
          });
        },
      });

      let fullResponse = '';
      
      if (onStream) {
        for await (const chunk of result.textStream) {
          fullResponse += chunk;
          onStream(chunk);
        }
      } else {
        const { text } = await result;
        fullResponse = text;
      }

      return fullResponse;
    } catch (error) {
      console.error('Erro ao processar chat com tools:', error);
      throw error;
    }
  });
}

export async function generateSuggestions(
  userId: string,
  userMessage: string,
  assistantResponse: string
): Promise<string[]> {
  try {
    const { text: suggestionsJson } = await generateText({
      model: openai('gpt-4o-mini'),
      system: `
      Você gera 3 sugestões contextuais baseadas na conversa.
      - Cada sugestão deve ser uma ação que o usuário pode tomar
      - Foque no que a IA mencionou na resposta
      - Use imperativo: "Mostre", "Analise", "Compare"
      - Máximo 30 caracteres por sugestão
      - Retorne JSON array de strings
      - Se a mensagem do usuário NÃO for sobre finanças pessoais, ainda assim produza sugestões relacionadas a finanças que tragam a conversa de volta para finanças
      `,
      prompt: `Mensagem do usuário: ${JSON.stringify(userMessage)}\n\nResposta do assistente: ${JSON.stringify(assistantResponse)}`,
    });

    try {
      const suggestions = JSON.parse(suggestionsJson);
      return Array.isArray(suggestions) ? suggestions : [];
    } catch (error) {
      console.error('Erro ao parsear sugestões JSON:', error);
      return [];
    }
  } catch (error) {
    console.error('Erro ao gerar sugestões:', error);
    return [];
  }
}

