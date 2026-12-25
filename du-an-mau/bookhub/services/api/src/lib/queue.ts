import { Queue } from 'bullmq';
import { Redis } from 'ioredis';
import { config } from './config';

const connection = new Redis(config.REDIS_URL, { maxRetriesPerRequest: null });
const retry = { attempts: 5, backoff: { type: 'exponential', delay: 2_000 }, removeOnComplete: 500, removeOnFail: 1_000 };

const invoices = new Queue('invoice', { connection });
const covers = new Queue('cover', { connection });
const mails = new Queue('mail', { connection });

export const requestInvoice = (orderId: string) => invoices.add('render', { orderId }, { ...retry, jobId: `invoice-${orderId}` });

export interface CoverJob {
  bookId: string;
  version: number;
  /** Ảnh nhân viên tải lên; không có thì worker vẽ bìa chữ. */
  file?: string;
  title: string;
  author: string;
  category?: string;
}

export const requestCover = (job: CoverJob) => covers.add('render', job, retry);

export type MailTemplate = 'order-created' | 'order-status' | 'return-approved' | 'return-rejected' | 'verify-email' | 'reset-password' | 'newsletter' | 'contact-reply' | 'back-in-stock' | 'price-drop';

export const requestMail = (template: MailTemplate, to: string, data: Record<string, string | number>) => mails.add(template, { template, to, data }, retry);

export async function queueCounts() {
  const all = await Promise.all([invoices, covers, mails].map(async (queue) => [queue.name, await queue.getJobCounts('waiting', 'active', 'failed')] as const));
  return Object.fromEntries(all);
}

export async function closeQueues() {
  await Promise.all([invoices.close(), covers.close(), mails.close()]);
  connection.disconnect();
}
