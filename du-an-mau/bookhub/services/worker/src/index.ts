import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import cron from 'node-cron';
import winston from 'winston';
import { api } from './api';
import { type CoverJob, renderCover } from './jobs/cover';
import { closeBrowser, renderInvoice } from './jobs/invoice';
import { sendMail } from './jobs/mail';

const STORAGE = process.env.STORAGE_DIR ?? 'storage';
const connection = new Redis(process.env.REDIS_URL ?? 'redis://redis:6379', { maxRetriesPerRequest: null });
const logger = winston.createLogger({
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()],
});

const workers = [
  new Worker<{ orderId: string }>('invoice', ({ data }) => renderInvoice(data.orderId, STORAGE), { connection, concurrency: 2 }),
  new Worker<CoverJob>('cover', ({ data }) => renderCover(data, STORAGE), { connection, concurrency: 4 }),
  new Worker<Parameters<typeof sendMail>[0]>('mail', ({ data }) => sendMail(data), { connection, concurrency: 5 }),
];

for (const worker of workers) {
  worker.on('completed', (job) => logger.info('job done', { queue: worker.name, id: job.id }));
  worker.on('failed', (job, error) => logger.error('job failed', { queue: worker.name, id: job?.id, attempt: job?.attemptsMade, error: error.message }));
}

const morning = cron.schedule(
  '0 7 * * *',
  async () => {
    try {
      const books = await api<{ title: string; stock: number }[]>('/low-stock');
      if (books.length) logger.warn('low stock', { count: books.length, first: books.slice(0, 5) });
    } catch (error) {
      logger.error('low stock check failed', { error: String(error) });
    }
  },
  { timezone: 'Asia/Ho_Chi_Minh' },
);

logger.info('worker ready', { queues: workers.map((worker) => worker.name) });

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, async () => {
    morning.stop();
    await Promise.all(workers.map((worker) => worker.close()));
    await closeBrowser();
    connection.disconnect();
    process.exit(0);
  });
}
