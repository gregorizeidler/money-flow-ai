// Job para sincronização automática de contas bancárias

import { prisma } from '../services/finance.js';
import { pluggyService } from '../services/pluggy.service.js';

/**
 * Sincroniza todas as contas bancárias conectadas
 * Deve ser executado periodicamente (ex: a cada hora)
 */
export async function syncAllBankAccounts() {
  console.log('🔄 Iniciando sincronização automática de contas bancárias...');

  try {
    // Buscar todas as contas conectadas
    const connectedAccounts = await prisma.bankAccount.findMany({
      where: {
        status: 'CONNECTED',
      },
      include: {
        user: true,
      },
    });

    console.log(`📊 Encontradas ${connectedAccounts.length} contas para sincronizar`);

    let totalSynced = 0;
    let totalErrors = 0;

    for (const account of connectedAccounts) {
      try {
        // Verificar se precisa sincronizar (última sincronização há mais de 1 hora)
        const lastSync = account.lastSync || new Date(0);
        const hoursSinceSync = (Date.now() - lastSync.getTime()) / (1000 * 60 * 60);

        if (hoursSinceSync < 1) {
          console.log(`⏭️  Conta ${account.id} sincronizada recentemente, pulando...`);
          continue;
        }

        console.log(`🔄 Sincronizando conta ${account.id} do usuário ${account.userId}...`);

        const result = await pluggyService.syncAccountTransactions(
          account.userId,
          account.id
        );

        totalSynced += result.synced;
        totalErrors += result.errors;

        console.log(
          `✅ Conta ${account.id}: ${result.synced} transações sincronizadas, ${result.errors} erros`
        );
      } catch (error: any) {
        console.error(`❌ Erro ao sincronizar conta ${account.id}:`, error.message);

        // Marcar conta como erro se falhar múltiplas vezes
        await prisma.bankAccount.update({
          where: { id: account.id },
          data: {
            status: 'ERROR',
          },
        });

        totalErrors++;
      }
    }

    console.log(
      `✅ Sincronização concluída: ${totalSynced} transações sincronizadas, ${totalErrors} erros`
    );

    return {
      accounts: connectedAccounts.length,
      transactionsSynced: totalSynced,
      errors: totalErrors,
    };
  } catch (error: any) {
    console.error('❌ Erro na sincronização automática:', error);
    throw error;
  }
}

/**
 * Inicia o job de sincronização periódica
 * @param intervalMinutes Intervalo em minutos (padrão: 60 minutos)
 */
export function startSyncJob(intervalMinutes: number = 60) {
  console.log(`⏰ Iniciando job de sincronização automática (a cada ${intervalMinutes} minutos)`);

  // Executar imediatamente
  syncAllBankAccounts().catch(console.error);

  // Executar periodicamente
  const interval = setInterval(() => {
    syncAllBankAccounts().catch(console.error);
  }, intervalMinutes * 60 * 1000);

  return interval;
}

