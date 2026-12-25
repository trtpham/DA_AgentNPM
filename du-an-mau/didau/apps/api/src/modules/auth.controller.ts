import { BadRequestException, Body, ConflictException, Controller, Get, HttpCode, Patch, Post, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Throttle } from '@nestjs/throttler';
import * as argon2 from 'argon2';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, Matches, MaxLength, MinLength } from 'class-validator';
import { Me, Need, type Session } from '../common/auth';
import { config } from '../common/config';
import { Db } from '../db/db.module';
import type { User } from '../db/types';
import { Messages } from './messages';

const lower = () => Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value));
const trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

class LoginDto {
  @lower() @IsEmail({}, { message: 'Email không hợp lệ' }) email: string;
  @IsString() @MinLength(1, { message: 'Nhập mật khẩu' }) @MaxLength(100) password: string;
}
class RegisterDto {
  @lower() @IsEmail({}, { message: 'Email không hợp lệ' }) email: string;
  @IsString() @MinLength(8, { message: 'Mật khẩu cần ít nhất 8 ký tự' }) @MaxLength(100) password: string;
  @trim() @Length(2, 80, { message: 'Nhập họ tên' }) name: string;
  @Matches(/^0[35789]\d{8}$/, { message: 'Số điện thoại không hợp lệ' }) phone: string;
}
class ProfileDto {
  @trim() @Length(2, 80, { message: 'Nhập họ tên' }) name: string;
  @Matches(/^0[35789]\d{8}$/, { message: 'Số điện thoại không hợp lệ' }) phone: string;
}
class PasswordDto {
  @IsString() current: string;
  @IsString() @MinLength(8, { message: 'Mật khẩu cần ít nhất 8 ký tự' }) @MaxLength(100) next: string;
}
class ForgotDto {
  @lower() @IsEmail({}, { message: 'Email không hợp lệ' }) email: string;
}
class ResetDto {
  @IsString() token: string;
  @IsString() @MinLength(8, { message: 'Mật khẩu cần ít nhất 8 ký tự' }) @MaxLength(100) password: string;
}

const present = ({ _id, email, name, phone, role }: User) => ({ id: String(_id), email, name, phone, role });
const decoy = argon2.hash('khong-co-tai-khoan-nay');

/** Chống dò mật khẩu: mỗi địa chỉ thử được 40 lần trong 15 phút. */
const Guarded = () => Throttle({ default: { limit: 40, ttl: 15 * 60_000 } });

@Controller('auth')
export class AuthController {
  constructor(
    private readonly db: Db,
    private readonly jwt: JwtService,
    private readonly messages: Messages,
  ) {}

  private open(user: User) {
    return { token: this.jwt.sign({ sub: String(user._id) }), user: present(user) };
  }

  @Post('register')
  @Guarded()
  async register(@Body() { email, password, name, phone }: RegisterDto) {
    if (await this.db.users.exists({ email })) throw new ConflictException('Email này đã có tài khoản');
    const user = await this.db.users.create({ email, name, phone, passwordHash: await argon2.hash(password) });
    return this.open(user);
  }

  @Post('login')
  @Guarded()
  @HttpCode(200)
  async login(@Body() { email, password }: LoginDto) {
    const user = await this.db.users.findOne({ email }).lean();
    // vẫn băm khi không có tài khoản để thời gian trả lời không tiết lộ email nào tồn tại
    const matches = await argon2.verify(user?.passwordHash ?? (await decoy), password);
    if (!user || !matches || user.disabled) throw new UnauthorizedException('Sai email hoặc mật khẩu');
    return this.open(user);
  }

  @Get('me')
  @Need()
  async me(@Me() me: Session) {
    return present((await this.db.users.findById(me.id).lean())!);
  }

  @Patch('me')
  @Need()
  async update(@Me() me: Session, @Body() { name, phone }: ProfileDto) {
    return present((await this.db.users.findByIdAndUpdate(me.id, { name, phone }, { new: true }).lean())!);
  }

  @Post('password')
  @Guarded()
  @HttpCode(200)
  @Need()
  async password(@Me() me: Session, @Body() { current, next }: PasswordDto) {
    const user = (await this.db.users.findById(me.id))!;
    if (!(await argon2.verify(user.passwordHash, current))) throw new BadRequestException('Mật khẩu hiện tại không đúng');
    user.set({ passwordHash: await argon2.hash(next), passwordAt: new Date() });
    await user.save();
    return this.open(user);
  }

  @Post('forgot')
  @Guarded()
  @HttpCode(200)
  async forgot(@Body() { email }: ForgotDto) {
    const user = await this.db.users.findOne({ email, disabled: false }).lean();
    if (user) {
      const token = this.jwt.sign({ sub: String(user._id) }, { secret: config.secret + user.passwordHash, expiresIn: '1h' });
      await this.messages.mail(email, 'Đặt lại mật khẩu Đi Đâu', [`Chào ${user.name},`, 'Mở liên kết sau trong vòng 1 giờ để đặt mật khẩu mới:', `${config.site}/dat-lai-mat-khau?ma=${token}`, 'Nếu bạn không yêu cầu, hãy bỏ qua thư này.']);
    }
    return { message: 'Nếu email này có tài khoản, bạn sẽ nhận được liên kết trong vài phút.' };
  }

  @Post('reset')
  @Guarded()
  @HttpCode(200)
  async reset(@Body() { token, password }: ResetDto) {
    const claims = this.jwt.decode<{ sub?: string } | null>(token);
    const user = claims?.sub ? await this.db.users.findById(claims.sub).catch(() => null) : null;
    // khóa ký có trộn mã băm mật khẩu cũ nên liên kết chỉ dùng được một lần
    const valid = user && !user.disabled && (await this.jwt.verifyAsync(token, { secret: config.secret + user.passwordHash }).then(() => true, () => false));
    if (!valid) throw new BadRequestException('Liên kết đã hết hạn hoặc đã được dùng');
    user.set({ passwordHash: await argon2.hash(password), passwordAt: new Date() });
    await user.save();
    return { message: 'Đã đổi mật khẩu' };
  }
}
