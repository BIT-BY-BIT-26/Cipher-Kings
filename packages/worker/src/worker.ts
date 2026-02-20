import 'dotenv/config';
import { Redis } from 'ioredis';
import { logger } from './infrastructure/logger';
import { emailWorker } from './queues/email/email.worker';
import { cleanupWorker } from './queues/cleanup/cleanup.worker';
import { env } from './config/env';

const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });

redis.on('connect', () => logger.info('Redis connected'));
redis.on('error', (err) => logger.error('Redis error', { err }));

async function main() {
  logger.info('Starting worker process...');
  logger.info(`Concurrency: ${env.WORKER_CONCURRENCY}`);

  // Workers register themselves on import — just keep process alive
  logger.info(`Workers active: email, cleanup`);
  logger.info('Worker process ready');
}

const shutdown = async (signal: string) => {
  logger.info(`${signal} — shutting down workers`);
  await Promise.all([emailWorker.close(), cleanupWorker.close()]);
  await redis.quit();
  logger.info('Workers closed');
  process.exit(0);
};

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

main().catch((err) => {
  logger.error('Worker startup failed', { err });
  process.exit(1);
});
