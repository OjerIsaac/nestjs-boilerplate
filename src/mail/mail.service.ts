import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface SendMailOptions {
  to: string | string[];
  subject: string;
  template: string;
  context?: Record<string, any>;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly configService: ConfigService
  ) {}

  async sendMail(options: SendMailOptions): Promise<void> {
    await this.mailerService.sendMail({
      to: options.to,
      subject: options.subject,
      template: options.template,
      context: {
        appName: this.configService.get<string>('APP_NAME') || 'NestJS App',
        ...options.context,
      },
    });

    this.logger.log(
      `Email sent to ${Array.isArray(options.to) ? options.to.join(', ') : options.to}`
    );
  }

  async sendTestEmail(email: string, name = 'there'): Promise<void> {
    await this.sendMail({
      to: email,
      subject: 'Test Email',
      template: './test-email',
      context: { name },
    });
  }
}
