import { Request, Response } from 'express';
import { prisma } from '../services/finance.js';
import { generateSecureApiKey } from '../utils/apiKey.js';
import { AuthError, handleError } from '../utils/errors.js';

export async function createApiKey(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    
    if (!userId) {
      throw new AuthError('Usuário não autenticado');
    }

    const { name } = req.body;

    // Verificar se usuário tem plano PREMIUM ou FAMILY
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || (user.plan !== 'PREMIUM' && user.plan !== 'FAMILY')) {
      throw new AuthError('API keys disponíveis apenas para planos PREMIUM ou FAMILY');
    }

    // Gerar nova API key
    const apiKey = generateSecureApiKey();

    // Salvar no banco
    const keyRecord = await prisma.apiKey.create({
      data: {
        userId,
        key: apiKey,
        name: name || 'API Key',
        isActive: true,
      },
    });

    return res.json({
      success: true,
      apiKey: {
        id: keyRecord.id,
        key: apiKey, // Mostrar apenas uma vez
        name: keyRecord.name,
        createdAt: keyRecord.createdAt,
      },
      warning: '⚠️ Guarde esta chave com segurança. Ela não será mostrada novamente.',
    });
  } catch (error) {
    return res.status(error instanceof AuthError ? 401 : 500).json(handleError(error, req));
  }
}

export async function listApiKeys(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    
    if (!userId) {
      throw new AuthError('Usuário não autenticado');
    }

    const keys = await prisma.apiKey.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        isActive: true,
        lastUsedAt: true,
        createdAt: true,
        // Não retornar a key completa por segurança
        key: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      keys: keys.map((k) => ({
        ...k,
        keyPreview: 'sk-***' + k.id.slice(-4), // Mostrar apenas preview
      })),
    });
  } catch (error) {
    return res.status(error instanceof AuthError ? 401 : 500).json(handleError(error, req));
  }
}

export async function revokeApiKey(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { keyId } = req.params;
    
    if (!userId) {
      throw new AuthError('Usuário não autenticado');
    }

    // Verificar se a key pertence ao usuário
    const keyRecord = await prisma.apiKey.findUnique({
      where: { id: keyId },
    });

    if (!keyRecord || keyRecord.userId !== userId) {
      throw new AuthError('API key não encontrada');
    }

    // Desativar a key
    await prisma.apiKey.update({
      where: { id: keyId },
      data: { isActive: false },
    });

    return res.json({
      success: true,
      message: 'API key revogada com sucesso',
    });
  } catch (error) {
    return res.status(error instanceof AuthError ? 401 : 500).json(handleError(error, req));
  }
}

