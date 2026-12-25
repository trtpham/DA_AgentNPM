import { db, type Tx } from './db';

/** Mọi thay đổi điểm đều đi qua đây để số dư và lịch sử luôn khớp nhau. */
export async function changePoints(userId: string, delta: number, reason: string, tx: Tx = db) {
  if (!delta) return;
  await tx.user.update({ where: { id: userId }, data: { points: { increment: delta } } });
  await tx.pointEntry.create({ data: { userId, delta, reason } });
}
