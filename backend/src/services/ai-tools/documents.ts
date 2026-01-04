import { tool } from 'ai';
import { z } from 'zod';
import { prisma } from '../finance.js';
import { toolDescriptions } from './tool-descriptions.js';
import { getCurrentUserId } from '../context.js';

export const createDocument = tool({
  description: toolDescriptions.createDocument,
  parameters: z.object({
    title: z.string().describe('Título do documento'),
    content: z.string().describe('Conteúdo completo do documento'),
    type: z.enum(['text', 'code', 'sheet']).describe('Tipo do documento'),
    language: z.string().optional().describe('Linguagem de programação (se tipo for code)'),
  }),
  execute: async ({ title, content, type, language }) => {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('User not authenticated');

    try {
      const document = await prisma.document.create({
        data: {
          userId,
          title,
          content,
          type,
          language,
        },
      });

      return {
        success: true,
        documentId: document.id,
        message: `✅ Documento "${title}" criado com sucesso!`,
        __instruction: 'Documento criado e pronto para visualização lateral.',
      };
    } catch (error) {
      console.error('[createDocument] Erro:', error);
      return { success: false, error: 'Falha ao criar documento' };
    }
  },
});

export const updateDocument = tool({
  description: toolDescriptions.updateDocument,
  parameters: z.object({
    documentId: z.string().describe('ID do documento a ser atualizado'),
    content: z.string().describe('Novo conteúdo completo do documento'),
    title: z.string().optional().describe('Novo título (opcional)'),
  }),
  execute: async ({ documentId, content, title }) => {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('User not authenticated');

    try {
      const document = await prisma.document.update({
        where: { id: documentId, userId },
        data: {
          content,
          ...(title && { title }),
        },
      });

      return {
        success: true,
        documentId: document.id,
        message: `✅ Documento "${document.title}" atualizado com sucesso!`,
      };
    } catch (error) {
      console.error('[updateDocument] Erro:', error);
      return { success: false, error: 'Falha ao atualizar documento' };
    }
  },
});

