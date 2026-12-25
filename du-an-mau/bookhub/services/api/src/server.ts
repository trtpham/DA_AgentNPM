import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { createApp } from './app';
import { config } from './lib/config';
import { db } from './lib/db';
import { logger } from './lib/logger';
import { closeQueues } from './lib/queue';
import { attachRealtime } from './realtime';

await mkdir(join(config.STORAGE_DIR, 'tmp'), { recursive: true });

const http = createServer(createApp());
attachRealtime(http);
http.listen(config.PORT, () => logger.info('listening', { port: config.PORT }));

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    http.close(async () => {
      await closeQueues();
      await db.$disconnect();
      process.exit(0);
    });
  });
}
