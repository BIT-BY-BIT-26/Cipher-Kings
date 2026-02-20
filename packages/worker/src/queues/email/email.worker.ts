import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import nodemailer from 'nodemailer';
import { QUEUES } from '@cipher-kings/shared';
import type { SendEmailJob } from './email.types';
import { logger } from '../../infrastructure/logger';
import { env } from '../../config/env';

const connection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  auth: env.SMTP_USER !== undefined ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
});

export const emailWorker = new Worker<SendEmailJob>(
  QUEUES.EMAIL,
  async (job) => {
    const { to, subject, html, text } = job.data;

    logger.info(`Processing email job ${job.id}`, { to, subject });

    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      html,
      text,
    });

    logger.info(`Email sent to ${to}`);
  },
  {
    connection,
    concurrency: env.WORKER_CONCURRENCY,
  },
);

emailWorker.on('failed', (job, err) => {
  logger.error(`Email job ${job?.id ?? 'unknown'} failed`, { err });
});
