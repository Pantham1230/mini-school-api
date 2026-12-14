import { Module } from '@nestjs/common';
import { EmailService } from './email/email.service';
import { HttpEmailProvider } from './email/http-email-provider';

@Module({
  providers: [HttpEmailProvider, EmailService],
  exports: [EmailService],
})
export class IntegrationsModule {}
