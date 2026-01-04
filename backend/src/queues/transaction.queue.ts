// Sistema de Filas para Processamento Assíncrono

import { Queue, Worker, QueueEvents } from 'bullmq';
import Redis from 'ioredis';
import { parseTransaction } from '../services/ai.js';
import { addTransaction } from '../services/finance.js';
import { logContext } from '../utils/logger.js';

// Conexão Redis para filas
const connection = process.env.REDIS_URL 
  ? new Redis(process.env.REDIS_URL)
  : new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      maxRetriesPerRequest: null
    });

// Fila de transações
export const transactionQueue = new Queue('transactions', { connection });

// Eventos da fila
export const queueEvents = new QueueEvents('transactions', { connection });

// Worker para processar transações
export const transactionWorker = new Worker(
  'transactions',
  async (job) => {
    const { userId, message, type, metadata } = job.data;
    
    logContext.transaction('processing', { userId, type, jobId: job.id });

    try {
      let transactionData;

      if (type === 'text') {
        // Processar texto com IA
        transactionData = await parseTransaction(message);
        if (!transactionData) {
          throw new Error('Não foi possível processar a transação');
        }
      } else if (type === 'audio') {
        // Transcrever áudio primeiro
        const { transcribeAudio } = await import('../services/ai.js');
        const transcription = await transcribeAudio(message);
        transactionData = await parseTransaction(transcription);
      } else if (type === 'image') {
        // Analisar imagem
        const { analyzeReceipt } = await import('../services/ai.js');
        transactionData = await analyzeReceipt(message);
      } else {
        throw new Error(`Tipo de transação não suportado: ${type}`);
      }

      // Adicionar transação
      const { transaction, xpGained } = await addTransaction(
        userId,
        transactionData.amount,
        transactionData.type,
        transactionData.category,
        transactionData.description
      );

      logContext.transaction('completed', { 
        userId, 
        transactionId: transaction.id,
        xpGained 
      });

      return {
        success: true,
        transaction: {
          id: transaction.id,
          amount: transactionData.amount,
          type: transactionData.type,
          category: transactionData.category,
          xpGained
        }
      };
    } catch (error: any) {
      logContext.error(error, { userId, type, jobId: job.id });
      throw error;
    }
  },
  {
    connection,
    concurrency: 5, // Processar 5 jobs simultaneamente
    removeOnComplete: {
      age: 24 * 3600, // Manter por 24 horas
      count: 1000 // Manter últimos 1000
    },
    removeOnFail: {
      age: 7 * 24 * 3600 // Manter falhas por 7 dias
    }
  }
);

// Event listeners
queueEvents.on('completed', ({ jobId }) => {
  logContext.transaction('queue.completed', { jobId });
});

queueEvents.on('failed', ({ jobId, failedReason }) => {
  logContext.error(new Error(failedReason), { jobId, source: 'queue' });
});

// Função helper para adicionar job
export async function addTransactionJob(
  userId: string,
  message: string | Buffer,
  type: 'text' | 'audio' | 'image',
  metadata?: any
) {
  const job = await transactionQueue.add(
    'process',
    { userId, message, type, metadata },
    {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000
      },
      removeOnComplete: true
    }
  );

  return job;
}

// Obter status do job
export async function getJobStatus(jobId: string) {
  const job = await transactionQueue.getJob(jobId);
  if (!job) return null;

  const state = await job.getState();
  const progress = job.progress;
  const result = await job.getReturnvalue().catch(() => null);
  const failedReason = job.failedReason;

  return {
    id: job.id,
    state,
    progress,
    result,
    failedReason,
    data: job.data
  };
}

