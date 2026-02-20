import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { QUEUES } from '@cipher-kings/shared';
import { logger } from '../../infrastructure/logger';
import { env } from '../../config/env';

const connection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });

export const cleanupWorker = new Worker(
  QUEUES.CLEANUP,
  async (job) => {
    logger.info(`Processing cleanup job ${job.id}`, { name: job.name });
    // Add cleanup logic here (e.g., purge old records, temp files)
    switch (job.name) {
      case 'purge-expired-tokens':
        logger.info('Purging expired tokens...');
        break;
      default:
        logger.warn(`Unknown cleanup job: ${job.name}`);
    }
  },
  { connection, concurrency: 1 },
);

cleanupWorker.on('failed', (job, err) => {
  logger.error(`Cleanup job ${job?.id ?? 'unknown'} failed`, { err });
});
