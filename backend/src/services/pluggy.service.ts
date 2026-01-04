// Serviço de integração com Pluggy (Open Banking Brasil)

import { prisma } from './finance.js';
import { ExternalAPIError } from '../utils/errors.js';

interface PluggyConfig {
  clientId: string;
  clientSecret: string;
  apiUrl?: string;
}

interface PluggyTokenResponse {
  accessToken: string;
  expiresIn: number;
}

interface PluggyConnectTokenResponse {
  connectToken: string;
}

interface PluggyItem {
  id: string;
  connector: {
    id: number;
    name: string;
  };
  createdAt: string;
  status: 'UPDATING' | 'UPDATED' | 'FAILED' | 'LOGIN_ERROR' | 'WAITING_USER_INPUT';
  error?: {
    code: string;
    message: string;
  };
}

interface PluggyAccount {
  id: string;
  type: 'BANK_ACCOUNT' | 'CREDIT_CARD' | 'INVESTMENT';
  subtype: string;
  name: string;
  balance: number;
  currencyCode: string;
}

interface PluggyTransaction {
  id: string;
  accountId: string;
  amount: number;
  date: string;
  description: string;
  category?: string;
  type: 'DEBIT' | 'CREDIT';
}

class PluggyService {
  private config: PluggyConfig;
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;

  constructor() {
    const clientId = process.env.PLUGGY_CLIENT_ID;
    const clientSecret = process.env.PLUGGY_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      console.warn('⚠️ Pluggy não configurado. Configure PLUGGY_CLIENT_ID e PLUGGY_CLIENT_SECRET');
      this.config = { clientId: '', clientSecret: '' };
      return;
    }

    this.config = {
      clientId,
      clientSecret,
      apiUrl: process.env.PLUGGY_API_URL || 'https://api.pluggy.ai',
    };
  }

  /**
   * Autentica e obtém token de acesso
   */
  private async authenticate(): Promise<string> {
    // Se token ainda é válido, retorna
    if (this.accessToken && Date.now() < this.tokenExpiresAt) {
      return this.accessToken;
    }

    try {
      // Pluggy usa Basic Auth com clientId:clientSecret em base64
      const credentials = Buffer.from(
        `${this.config.clientId}:${this.config.clientSecret}`
      ).toString('base64');

      const response = await fetch(`${this.config.apiUrl}/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${credentials}`,
        },
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Pluggy auth failed: ${error}`);
      }

      const data: PluggyTokenResponse = await response.json();
      this.accessToken = data.accessToken;
      // Expira 5 minutos antes para segurança
      this.tokenExpiresAt = Date.now() + (data.expiresIn - 300) * 1000;

      return this.accessToken;
    } catch (error: any) {
      throw new ExternalAPIError('Pluggy', `Erro ao autenticar: ${error.message}`);
    }
  }

  /**
   * Cria um connect token para o usuário conectar sua conta
   */
  async createConnectToken(userId: string): Promise<string> {
    if (!this.config.clientId) {
      throw new ExternalAPIError('Pluggy', 'Pluggy não configurado');
    }

    const token = await this.authenticate();

    try {
      const response = await fetch(`${this.config.apiUrl}/connect_token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': token,
        },
        body: JSON.stringify({
          clientUserId: userId, // ID do usuário no nosso sistema
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Pluggy connect token failed: ${error}`);
      }

      const data: PluggyConnectTokenResponse = await response.json();
      return data.connectToken;
    } catch (error: any) {
      throw new ExternalAPIError('Pluggy', `Erro ao criar connect token: ${error.message}`);
    }
  }

  /**
   * Lista todos os items (conexões) de um usuário
   */
  async listItems(userId: string): Promise<PluggyItem[]> {
    if (!this.config.clientId) {
      throw new ExternalAPIError('Pluggy', 'Pluggy não configurado');
    }

    const token = await this.authenticate();

    try {
      const response = await fetch(`${this.config.apiUrl}/items?clientUserId=${userId}`, {
        method: 'GET',
        headers: {
          'X-API-KEY': token,
        },
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Pluggy list items failed: ${error}`);
      }

      const data = await response.json();
      return data.results || [];
    } catch (error: any) {
      throw new ExternalAPIError('Pluggy', `Erro ao listar items: ${error.message}`);
    }
  }

  /**
   * Lista contas de um item (conexão)
   */
  async listAccounts(itemId: string): Promise<PluggyAccount[]> {
    if (!this.config.clientId) {
      throw new ExternalAPIError('Pluggy', 'Pluggy não configurado');
    }

    const token = await this.authenticate();

    try {
      const response = await fetch(`${this.config.apiUrl}/accounts?itemId=${itemId}`, {
        method: 'GET',
        headers: {
          'X-API-KEY': token,
        },
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Pluggy list accounts failed: ${error}`);
      }

      const data = await response.json();
      return data.results || [];
    } catch (error: any) {
      throw new ExternalAPIError('Pluggy', `Erro ao listar contas: ${error.message}`);
    }
  }

  /**
   * Lista transações de uma conta
   */
  async listTransactions(
    accountId: string,
    from?: string,
    to?: string
  ): Promise<PluggyTransaction[]> {
    if (!this.config.clientId) {
      throw new ExternalAPIError('Pluggy', 'Pluggy não configurado');
    }

    const token = await this.authenticate();

    try {
      let url = `${this.config.apiUrl}/transactions?accountId=${accountId}`;
      if (from) url += `&from=${from}`;
      if (to) url += `&to=${to}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'X-API-KEY': token,
        },
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Pluggy list transactions failed: ${error}`);
      }

      const data = await response.json();
      return data.results || [];
    } catch (error: any) {
      throw new ExternalAPIError('Pluggy', `Erro ao listar transações: ${error.message}`);
    }
  }

  /**
   * Função de retry com backoff exponencial
   */
  private async withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error: any) {
        if (attempt === maxRetries) throw error;
        const delay = Math.pow(2, attempt) * 1000;
        console.log(`⚠️ Tentativa ${attempt} falhou. Retentando em ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    throw new Error('Max retries reached');
  }

  /**
   * Sincroniza transações de uma conta bancária com lógica robusta
   */
  async syncAccountTransactions(
    userId: string,
    bankAccountId: string
  ): Promise<{ synced: number; errors: number }> {
    const bankAccount = await prisma.bankAccount.findUnique({
      where: { id: bankAccountId },
    });

    if (!bankAccount || bankAccount.userId !== userId) {
      throw new Error('Conta bancária não encontrada');
    }

    if (!bankAccount.externalId) {
      throw new Error('Conta não conectada ao Pluggy');
    }

    // Buscar transações dos últimos 180 dias para garantir consistência
    const from = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const to = new Date().toISOString().split('T')[0];

    const transactions = await this.withRetry(() => this.listTransactions(bankAccount.externalId!, from, to));

    let synced = 0;
    let errors = 0;

    // Processar em lotes para não sobrecarregar o banco
    const BATCH_SIZE = 50;
    for (let i = 0; i < transactions.length; i += BATCH_SIZE) {
      const batch = transactions.slice(i, i + BATCH_SIZE);
      
      await Promise.all(batch.map(async (tx) => {
        try {
          // Upsert transação (evita duplicidade e atualiza se necessário)
          const type = tx.type === 'CREDIT' ? 'INCOME' : 'EXPENSE';
          const amount = Math.abs(tx.amount);
          
          await prisma.transaction.upsert({
            where: {
              // Assumindo que temos um campo externalId na transação futuramente
              // Por enquanto, usamos a combinação de campos para detecção
              id: tx.id // Pluggy ID é único
            },
            update: {
              amount,
              description: tx.description,
              category: tx.category || 'outros',
              date: new Date(tx.date),
            },
            create: {
              id: tx.id,
              userId,
              amount,
              type,
              category: tx.category || 'outros',
              description: tx.description,
              date: new Date(tx.date),
            },
          });

          synced++;
        } catch (error) {
          console.error(`Erro ao sincronizar transação ${tx.id}:`, error);
          errors++;
        }
      }));

      // Pequeno delay entre lotes
      if (i + BATCH_SIZE < transactions.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    // Atualizar última sincronização
    await prisma.bankAccount.update({
      where: { id: bankAccountId },
      data: { lastSync: new Date() },
    });

    return { synced, errors };
  }

  /**
   * Sincroniza todas as contas de um usuário
   */
  async syncAllUserAccounts(userId: string): Promise<{
    accounts: number;
    transactions: number;
    errors: number;
  }> {
    const bankAccounts = await prisma.bankAccount.findMany({
      where: {
        userId,
        status: 'CONNECTED',
      },
    });

    let totalTransactions = 0;
    let totalErrors = 0;

    for (const account of bankAccounts) {
      try {
        const result = await this.syncAccountTransactions(userId, account.id);
        totalTransactions += result.synced;
        totalErrors += result.errors;
      } catch (error) {
        console.error(`Erro ao sincronizar conta ${account.id}:`, error);
        totalErrors++;
      }
    }

    return {
      accounts: bankAccounts.length,
      transactions: totalTransactions,
      errors: totalErrors,
    };
  }
}

export const pluggyService = new PluggyService();

