import { Body, Controller, HttpStatus, Post } from '@nestjs/common';
import { HttpResponse } from '../libs/utils';
import { SendTestEmailDto } from './dto';
import { MailService } from './mail.service';

@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Post('test')
  async sendTestEmail(@Body() dto: SendTestEmailDto) {
    await this.mailService.sendTestEmail(dto.email, dto.name);

    return HttpResponse.success({
      message: 'Test email sent successfully',
      statusCode: HttpStatus.OK,
    });
  }
}
