import { Controller, Get, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';
import { SkipThrottle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { AuthGuard } from './common/auth';
import { config } from './common/config';
import { DbModule } from './db/db.module';
import { AuthController } from './modules/auth.controller';
import { BookingsController } from './modules/bookings.controller';
import { Bookings } from './modules/bookings.service';
import { CatalogController } from './modules/catalog.controller';
import { ContentController } from './modules/content.controller';
import { Jobs } from './modules/jobs';
import { Messages } from './modules/messages';
import { TalksController } from './modules/talks.controller';
import { OperationsController, TripsController } from './modules/operations.controller';
import { Seats } from './modules/seats';
import { Vouchers } from './modules/vouchers';

@Controller('health')
@SkipThrottle()
class HealthController {
  @Get()
  check() {
    return { ok: true };
  }
}

@Module({
  imports: [
    LoggerModule.forRoot({ pinoHttp: { level: process.env.LOG_LEVEL ?? 'info', redact: ['req.headers.authorization', 'req.headers.cookie'], autoLogging: { ignore: (request) => request.url === '/api/health' } } }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 600 }]),
    ScheduleModule.forRoot(),
    JwtModule.register({ global: true, secret: config.secret, signOptions: { algorithm: 'HS256', expiresIn: '8h' }, verifyOptions: { algorithms: ['HS256'] } }),
    DbModule,
  ],
  controllers: [HealthController, AuthController, CatalogController, BookingsController, ContentController, OperationsController, TripsController, TalksController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }, { provide: APP_GUARD, useClass: AuthGuard }, Messages, Seats, Vouchers, Bookings, Jobs],
})
export class AppModule {}
