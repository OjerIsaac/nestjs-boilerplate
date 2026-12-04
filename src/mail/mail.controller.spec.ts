import { HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MailController } from './mail.controller';
import { MailService } from './mail.service';

describe('MailController', () => {
  let controller: MailController;
  let mailService: { sendTestEmail: jest.Mock };

  beforeEach(async () => {
    mailService = { sendTestEmail: jest.fn().mockResolvedValue(undefined) };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MailController],
      providers: [{ provide: MailService, useValue: mailService }],
    }).compile();

    controller = module.get<MailController>(MailController);
  });

  it('should send a test email and return a standardized response', async () => {
    const result = await controller.sendTestEmail({
      email: 'test@example.com',
      name: 'Isaac',
    });

    expect(mailService.sendTestEmail).toHaveBeenCalledWith('test@example.com', 'Isaac');
    expect(result).toEqual({
      message: 'Test email sent successfully',
      statusCode: HttpStatus.OK,
    });
  });
});
