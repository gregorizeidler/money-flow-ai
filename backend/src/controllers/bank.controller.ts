import { Request, Response } from 'express';
import { prisma } from '../services/finance.js';
import { pluggyService } from '../services/pluggy.service.js';
import { NotFoundError, ValidationError, handleError } from '../utils/errors.js';

/**
 * Cria um connect token para o usuário conectar sua conta bancária
 */
export const createConnectToken = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const connectToken = await pluggyService.createConnectToken(userId);

    res.json({
      connectToken,
      widgetUrl: `https://cdn.pluggy.ai/pluggy-connect.html?connectToken=${connectToken}`,
    });
  } catch (error) {
    const handled = handleError(error, req);
    res.status(handled.statusCode).json(handled);
  }
};

/**
 * Lista todas as conexões bancárias do usuário
 */
export const listConnections = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    // Buscar items do Pluggy
    const items = await pluggyService.listItems(userId);

    // Buscar contas no nosso banco
    const bankAccounts = await prisma.bankAccount.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    // Combinar dados
    const connections = await Promise.all(
      items.map(async (item) => {
        const accounts = await pluggyService.listAccounts(item.id);
        const bankAccount = bankAccounts.find((ba) => ba.externalId === item.id);

        return {
          itemId: item.id,
          connector: item.connector.name,
          status: item.status,
          error: item.error,
          accounts: accounts.map((acc) => ({
            id: acc.id,
            type: acc.type,
            subtype: acc.subtype,
            name: acc.name,
            balance: acc.balance,
            currencyCode: acc.currencyCode,
            synced: bankAccount?.status === 'CONNECTED',
            bankAccountId: bankAccount?.id,
          })),
        };
      })
    );

    res.json({ connections });
  } catch (error) {
    const handled = handleError(error, req);
    res.status(handled.statusCode).json(handled);
  }
};

/**
 * Conecta uma conta do Pluggy ao nosso sistema
 */
export const connectAccount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { itemId, accountId, provider } = req.body;

    if (!itemId || !accountId || !provider) {
      const error = new ValidationError('itemId, accountId e provider são obrigatórios');
      return res.status(error.statusCode).json(handleError(error, req));
    }

    // Verificar se já existe
    const existing = await prisma.bankAccount.findFirst({
      where: {
        userId,
        externalId: accountId,
      },
    });

    if (existing) {
      // Atualizar status
      const updated = await prisma.bankAccount.update({
        where: { id: existing.id },
        data: {
          status: 'CONNECTED',
          lastSync: new Date(),
        },
      });

      return res.json(updated);
    }

    // Criar nova conexão
    const bankAccount = await prisma.bankAccount.create({
      data: {
        userId,
        provider,
        externalId: accountId,
        status: 'CONNECTED',
        lastSync: new Date(),
      },
    });

    res.status(201).json(bankAccount);
  } catch (error) {
    const handled = handleError(error, req);
    res.status(handled.statusCode).json(handled);
  }
};

/**
 * Lista contas bancárias do usuário
 */
export const listBankAccounts = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const bankAccounts = await prisma.bankAccount.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    res.json(bankAccounts);
  } catch (error) {
    const handled = handleError(error, req);
    res.status(handled.statusCode).json(handled);
  }
};

/**
 * Sincroniza transações de uma conta específica
 */
export const syncAccount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { accountId } = req.params;

    const bankAccount = await prisma.bankAccount.findUnique({
      where: { id: accountId },
    });

    if (!bankAccount) {
      const error = new NotFoundError('Conta bancária');
      return res.status(error.statusCode).json(handleError(error, req));
    }

    if (bankAccount.userId !== userId) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    const result = await pluggyService.syncAccountTransactions(userId, accountId);

    res.json({
      success: true,
      ...result,
      message: `Sincronizadas ${result.synced} transações`,
    });
  } catch (error) {
    const handled = handleError(error, req);
    res.status(handled.statusCode).json(handled);
  }
};

/**
 * Sincroniza todas as contas do usuário
 */
export const syncAllAccounts = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const result = await pluggyService.syncAllUserAccounts(userId);

    res.json({
      success: true,
      ...result,
      message: `Sincronizadas ${result.transactions} transações de ${result.accounts} contas`,
    });
  } catch (error) {
    const handled = handleError(error, req);
    res.status(handled.statusCode).json(handled);
  }
};

/**
 * Desconecta uma conta bancária
 */
export const disconnectAccount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { accountId } = req.params;

    const bankAccount = await prisma.bankAccount.findUnique({
      where: { id: accountId },
    });

    if (!bankAccount) {
      const error = new NotFoundError('Conta bancária');
      return res.status(error.statusCode).json(handleError(error, req));
    }

    if (bankAccount.userId !== userId) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    // Marcar como desconectada
    const updated = await prisma.bankAccount.update({
      where: { id: accountId },
      data: {
        status: 'DISCONNECTED',
      },
    });

    res.json(updated);
  } catch (error) {
    const handled = handleError(error, req);
    res.status(handled.statusCode).json(handled);
  }
};

/**
 * Deleta uma conta bancária
 */
export const deleteBankAccount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { accountId } = req.params;

    const bankAccount = await prisma.bankAccount.findUnique({
      where: { id: accountId },
    });

    if (!bankAccount) {
      const error = new NotFoundError('Conta bancária');
      return res.status(error.statusCode).json(handleError(error, req));
    }

    if (bankAccount.userId !== userId) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    await prisma.bankAccount.delete({
      where: { id: accountId },
    });

    res.json({ success: true });
  } catch (error) {
    const handled = handleError(error, req);
    res.status(handled.statusCode).json(handled);
  }
};

