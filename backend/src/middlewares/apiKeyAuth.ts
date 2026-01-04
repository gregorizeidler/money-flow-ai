import { Request, Response, NextFunction } from 'express';
import { prisma } from '../services/finance.js';
import { AuthError } from '../utils/errors.js';

export async function authenticateApiKey(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthError('API key não fornecida. Use: Authorization: Bearer sk-...');
    }

    const apiKey = authHeader.replace('Bearer ', '');

    if (!apiKey.startsWith('sk-')) {
      throw new AuthError('API key inválida. Deve começar com "sk-"');
    }

    // Buscar API key no banco
    const keyRecord = await prisma.apiKey.findUnique({
      where: { key: apiKey, isActive: true },
      include: { user: true },
    });

    if (!keyRecord) {
      throw new AuthError('API key não encontrada ou inativa');
    }

    // Verificar se usuário tem assinatura ativa (PREMIUM ou FAMILY)
    if (keyRecord.user.plan === 'FREE') {
      throw new AuthError('API keys disponíveis apenas para planos PREMIUM ou FAMILY');
    }

    // Atualizar lastUsedAt
    await prisma.apiKey.update({
      where: { id: keyRecord.id },
      data: { lastUsedAt: new Date() },
    });

    // Adicionar usuário ao request
    (req as any).user = keyRecord.user;
    (req as any).apiKey = keyRecord;

    next();
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(401).json({
        error: error.message,
        type: 'invalid_api_key',
        nextSteps: [
          'Visite /api/api-keys para gerar uma nova API key',
          'Certifique-se de que a API key está ativa e não expirou',
        ],
      });
    }

    console.error('Erro na autenticação de API key:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor',
      message: 'Ocorreu um erro ao autenticar a API key',
    });
  }
}

