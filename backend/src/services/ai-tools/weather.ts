import { tool } from 'ai';
import { z } from 'zod';
import { toolDescriptions } from './tool-descriptions.js';

export const getWeather = tool({
  description: toolDescriptions.getWeather,
  parameters: z.object({
    location: z.string().describe('A localização para obter o clima'),
  }),
  execute: async ({ location }) => {
    console.log('[getWeather] Obtendo clima para:', location);
    
    // Usando uma API pública simples ou simulando se não houver chave
    try {
      // Simulação baseada na localização (poderia usar OpenWeatherMap)
      return {
        location,
        temperature: 25,
        condition: 'Ensolarado',
        humidity: 60,
        forecast: 'Céu limpo durante o dia',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('[getWeather] Erro:', error);
      return { error: 'Falha ao obter clima' };
    }
  },
});

