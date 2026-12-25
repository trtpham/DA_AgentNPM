import type { Prisma } from '@prisma/client';
import { db, type Tx } from './db';

/** Ghi lại thao tác của nhân viên. Gọi trong cùng giao dịch với thay đổi khi có thể. */
export const audit = (actor: string, action: string, target: string, detail?: Prisma.InputJsonValue, tx: Tx = db) =>
  tx.auditLog.create({ data: { actor, action, target, detail } });
