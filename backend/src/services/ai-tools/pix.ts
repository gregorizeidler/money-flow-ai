import { tool } from 'ai';
import { z } from 'zod';
import { toolDescriptions } from './tool-descriptions.js';
import { getCurrentUserId } from '../context.js';

export const generatePix = tool({
  description: 'Gera um código PIX Copia e Cola para pagamento ou transferência. Use quando o usuário pedir para "pagar", "fazer um pix" ou "gerar um copia e cola".',
  parameters: z.object({
    amount: z.number().describe('Valor do PIX'),
    description: z.string().describe('Descrição ou motivo do pagamento'),
    receiverName: z.string().optional().describe('Nome de quem vai receber'),
    pixKey: z.string().optional().describe('Chave PIX do destinatário (se fornecida)'),
  }),
  execute: async ({ amount, description, receiverName, pixKey }) => {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('User not authenticated');

    console.log('[generatePix] Gerando PIX para:', { amount, description, receiverName });

    // Simulação de geração de código PIX (em produção usaria Pluggy Payments ou API do Banco)
    const mockPixCode = `00020101021126580014br.gov.bcb.pix0136${pixKey || 'moneyflow@pix.com.br'}520400005303986540${amount.toFixed(2)}5802BR5925${receiverName || 'MoneyFlow'}6009SAO PAULO62070503***6304${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`;

    return {
      success: true,
      pixCode: mockPixCode,
      amount,
      receiverName: receiverName || 'MoneyFlow',
      message: `✅ PIX de R$ ${amount.toFixed(2)} para ${receiverName || 'MoneyFlow'} gerado com sucesso!`,
      instructions: 'Copie o código acima e cole no aplicativo do seu banco para realizar o pagamento.',
    };
  },
});

