import { Redis } from 'ioredis';
import { Queue } from 'bullmq';
import { QUEUES } from '@cipher-kings/shared';
import { env } from '../config/env';

const connection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });

export const emailQueue = new Queue(QUEUES.EMAIL, { connection });
export const notificationsQueue = new Queue(QUEUES.NOTIFICATIONS, { connection });
export const dataExportQueue = new Queue(QUEUES.DATA_EXPORT, { connection });
export const cleanupQueue = new Queue(QUEUES.CLEANUP, { connection });
