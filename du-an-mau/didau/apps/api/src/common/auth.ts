import { can, type Role } from '@didau/rules';
import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException, createParamDecorator } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { FastifyRequest } from 'fastify';
import { Db } from '../db/db.module';

export interface Session {
  id: string;
  email: string;
  name: string;
  role: Role;
}

const NEED = 'need';
/** Yêu cầu đăng nhập; truyền tên quyền nếu cần quyền cụ thể. Đường dẫn không gắn nhãn này là công khai. */
export const Need = (permission = '') => SetMetadata(NEED, permission);

/** Trang công khai nhưng nếu khách đã đăng nhập thì biết là ai. */
export const MAYBE = '?';

export const Me = createParamDecorator((_: unknown, context: ExecutionContext): Session => context.switchToHttp().getRequest().session);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly db: Db,
  ) {}

  async canActivate(context: ExecutionContext) {
    const need = this.reflector.getAllAndOverride<string | undefined>(NEED, [context.getHandler(), context.getClass()]);
    if (need === undefined) return true;
    const request = context.switchToHttp().getRequest<FastifyRequest & { session: Session }>();
    const token = request.headers.authorization?.replace(/^Bearer /, '');
    const soft = need === MAYBE;
    if (!token && soft) return true;
    if (!token) throw new UnauthorizedException('Bạn chưa đăng nhập');
    const claims = await this.jwt.verifyAsync<{ sub: string; iat: number }>(token).catch(() => null);
    const user = claims && (await this.db.users.findById(claims.sub).lean());
    // đổi mật khẩu thì mọi phiên cấp trước đó hết hiệu lực; iat chỉ chính xác tới giây
    if (soft && (!user || user.disabled || (claims.iat + 1) * 1_000 < user.passwordAt.getTime())) return true;
    if (!user || user.disabled || (claims.iat + 1) * 1_000 < user.passwordAt.getTime()) throw new UnauthorizedException('Phiên đăng nhập đã hết hạn');
    if (need && !soft && !can(user.role, need)) throw new ForbiddenException('Bạn không có quyền làm việc này');
    request.session = { id: String(user._id), email: user.email, name: user.name, role: user.role };
    return true;
  }
}
