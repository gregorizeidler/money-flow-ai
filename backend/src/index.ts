import 'dotenv/config';
import { startWhatsAppBot } from './services/whatsapp.js';
import { startTelegramBot } from './services/telegram.js';
import { startAPIServer } from './server.js';
import { startSyncJob } from './jobs/sync-bank-accounts.js';
import { logger } from './utils/logger.js';
import { initCache } from './services/cache.service.js';

async function main() {
  logger.info('🚀 Iniciando MoneyFlow Bot...');
  
  if (!process.env.OPENAI_API_KEY) {
    logger.error('OPENAI_API_KEY não encontrada no .env');
    process.exit(1);
  }

  try {
    // Inicializar cache
    initCache();
    
    // Iniciar API Server primeiro
    startAPIServer();
    logger.info('✅ API Server iniciado');
    
    // Iniciar Telegram Bot
    startTelegramBot();
    logger.info('✅ Telegram Bot iniciado');

    // Depois iniciar WhatsApp Bot
    setTimeout(() => {
      startWhatsAppBot();
      logger.info('✅ WhatsApp Bot iniciado');
    }, 1000);

    // Iniciar job de sincronização de contas bancárias (se Pluggy configurado)
    if (process.env.PLUGGY_CLIENT_ID && process.env.PLUGGY_CLIENT_SECRET) {
      const syncInterval = parseInt(process.env.PLUGGY_SYNC_INTERVAL_MINUTES || '60');
      startSyncJob(syncInterval);
      logger.info(`✅ Job de sincronização Pluggy iniciado (a cada ${syncInterval} minutos)`);
    } else {
      logger.warn('Pluggy não configurado. Sincronização automática desabilitada.');
    }
  } catch (error) {
    logger.error({ err: error }, 'Erro ao iniciar bot');
    process.exit(1);
  }
}

main();

