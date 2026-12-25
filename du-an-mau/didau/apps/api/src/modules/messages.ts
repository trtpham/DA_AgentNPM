import { Injectable, Logger } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import { config } from '../common/config';
import { Db } from '../db/db.module';
import type { Id } from '../db/types';

/** Báo cho khách qua email và mục thông báo. Gửi thư hỏng không được làm hỏng việc đặt tour. */
@Injectable()
export class Messages {
  private readonly transport = createTransport(config.smtp);
  private readonly logger = new Logger('Thư');

  constructor(private readonly db: Db) {}

  async mail(to: string, subject: string, lines: string[], attachments: { filename: string; content: Buffer }[] = []) {
    try {
      await this.transport.sendMail({ from: '"Đi Đâu" <chao@didau.example>', to, subject, text: [...lines, '', 'Đi Đâu'].join('\n\n'), attachments });
    } catch (error) {
      this.logger.warn(`Không gửi được thư "${subject}": ${(error as Error).message}`);
    }
  }

  async tell(userId: Id | string, title: string, body: string, link = '', attachments: { filename: string; content: Buffer }[] = []) {
    const user = await this.db.users.findById(userId).lean();
    if (!user || user.disabled) return;
    await this.db.notices.create({ user: user._id, title, body, link });
    await this.mail(user.email, title, [`Chào ${user.name},`, body, ...(link ? [`${config.site}${link}`] : [])], attachments);
  }
}
