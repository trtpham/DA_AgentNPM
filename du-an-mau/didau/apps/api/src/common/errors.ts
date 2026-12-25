import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { Error as MongooseError } from 'mongoose';

/** Mọi lỗi trả về cùng một dạng { error }. Lỗi lạ chỉ ghi log, không lộ chi tiết ra ngoài. */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('Lỗi');

  catch(error: unknown, host: ArgumentsHost) {
    const reply = host.switchToHttp().getResponse<FastifyReply>();
    if (error instanceof HttpException) {
      const body = error.getResponse();
      const message = typeof body === 'string' ? body : (body as { message?: string | string[] }).message;
      return reply.status(error.getStatus()).send({ error: Array.isArray(message) ? message[0] : message });
    }
    if (error instanceof RangeError) return reply.status(400).send({ error: error.message });
    if (error instanceof MongooseError.CastError) return reply.status(404).send({ error: 'Không tìm thấy dữ liệu' });
    if (error instanceof MongooseError.ValidationError) return reply.status(400).send({ error: 'Dữ liệu không hợp lệ' });
    if ((error as { code?: number }).code === 11000) return reply.status(409).send({ error: 'Dữ liệu đã tồn tại' });
    this.logger.error(error instanceof Error ? error.stack : String(error));
    return reply.status(500).send({ error: 'Máy chủ gặp lỗi, vui lòng thử lại' });
  }
}
