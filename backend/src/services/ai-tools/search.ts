import { tool } from 'ai';
import { z } from 'zod';
import { toolDescriptions } from './tool-descriptions.js';

export const searchWeb = tool({
  description: toolDescriptions.searchWeb,
  parameters: z.object({
    query: z.string().describe('A busca a ser realizada na web'),
  }),
  execute: async ({ query }) => {
    console.log('[searchWeb] Buscando:', query);
    
    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) {
      return { 
        error: 'Pesquisa web não configurada (TAVILY_API_KEY ausente).',
        fallback: 'Não consigo buscar informações em tempo real no momento.' 
      };
    }

    try {
      const response = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: apiKey,
          query,
          search_depth: 'advanced',
          max_results: 5,
        }),
      });

      const data = await response.json();
      return data.results || [];
    } catch (error) {
      console.error('[searchWeb] Erro:', error);
      return { error: 'Falha na pesquisa web' };
    }
  },
});

