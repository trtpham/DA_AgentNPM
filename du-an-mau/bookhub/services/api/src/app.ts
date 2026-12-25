import { join } from 'node:path';
import express from 'express';
import helmet from 'helmet';
import { config } from './lib/config';
import { db } from './lib/db';
import { route } from './lib/http';
import { logger } from './lib/logger';
import { errorHandler } from './middleware/errors';
import { account } from './modules/account';
import { auth } from './modules/auth';
import { adminBooks, books } from './modules/books';
import { adminChat, chat } from './modules/chat';
import { adminCollections, collections } from './modules/collections';
import { adminCoupons, coupons } from './modules/coupons';
import { dashboard, people } from './modules/dashboard';
import { adminEvents, events } from './modules/events';
import { internal } from './modules/internal';
import { inventory } from './modules/inventory';
import { adminOrders, adminReturns, orders } from './modules/orders';
import { purchases, suppliers } from './modules/purchasing';
import { adminQuestions, questions } from './modules/questions';
import { reports } from './modules/reports';
import { adminReviews, reviews } from './modules/reviews';
import { shelf } from './modules/shelf';
import { adminSite, site } from './modules/site';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json({ limit: '200kb' }));
  app.use((req, res, next) => {
    const started = performance.now();
    res.on('finish', () => logger.info('request', { method: req.method, path: req.originalUrl.split('?')[0], status: res.statusCode, ms: Math.round(performance.now() - started) }));
    next();
  });

  app.get('/health', route(async (_req, res) => {
    await db.$queryRaw`SELECT 1`;
    res.json({ ok: true });
  }));
  app.use('/internal', internal);
  app.use('/covers', express.static(join(config.STORAGE_DIR, 'covers'), { maxAge: '30d', immutable: true }));

  app.use('/api/site', site);
  app.use('/api/auth', auth);
  app.use('/api/account/shelf', shelf);
  app.use('/api/account', account);
  app.use('/api/books', books);
  app.use('/api/reviews', reviews);
  app.use('/api/collections', collections);
  app.use('/api/questions', questions);
  app.use('/api/events', events);
  app.use('/api/coupons', coupons);
  app.use('/api/orders', orders);
  app.use('/api/chat', chat);

  app.use('/api/admin/dashboard', dashboard);
  app.use('/api/admin/books', adminBooks);
  app.use('/api/admin/orders', adminOrders);
  app.use('/api/admin/returns', adminReturns);
  app.use('/api/admin/reviews', adminReviews);
  app.use('/api/admin/questions', adminQuestions);
  app.use('/api/admin/collections', adminCollections);
  app.use('/api/admin/events', adminEvents);
  app.use('/api/admin/coupons', adminCoupons);
  app.use('/api/admin/inventory', inventory);
  app.use('/api/admin/people', people);
  app.use('/api/admin/suppliers', suppliers);
  app.use('/api/admin/purchases', purchases);
  app.use('/api/admin/reports', reports);
  app.use('/api/admin/site', adminSite);
  app.use('/api/admin/chat', adminChat);

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Không có đường dẫn này' }));
  app.use(errorHandler);
  return app;
}
