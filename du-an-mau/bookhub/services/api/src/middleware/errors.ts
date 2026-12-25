import { Prisma } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { HttpError } from '../lib/http';
import { logger } from '../lib/logger';

export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    const { fieldErrors, formErrors } = error.flatten();
    const first = [...formErrors, ...Object.values(fieldErrors).flat()].find(Boolean);
    return void res.status(400).json({ error: first ?? 'Dữ liệu không hợp lệ', fields: fieldErrors });
  }
  if (error instanceof HttpError) return void res.status(error.status).json({ error: error.message });
  if (error instanceof RangeError) return void res.status(400).json({ error: error.message });
  if (error instanceof multer.MulterError) return void res.status(400).json({ error: 'Tệp tải lên quá lớn hoặc không hợp lệ' });
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') return void res.status(409).json({ error: 'Dữ liệu đã tồn tại' });
    if (error.code === 'P2003') return void res.status(409).json({ error: 'Mục này đang được dùng ở nơi khác' });
    if (error.code === 'P2025') return void res.status(404).json({ error: 'Không tìm thấy dữ liệu' });
  }
  logger.error('unhandled', { method: req.method, path: req.path, error: error instanceof Error ? error.stack : String(error) });
  res.status(500).json({ error: 'Máy chủ gặp lỗi, vui lòng thử lại' });
}
