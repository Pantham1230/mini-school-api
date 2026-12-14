import { Injectable } from '@nestjs/common';
import { EmailMessage, EmailProvider } from './email-provider.interface';
import { HttpEmailProvider } from './http-email-provider';

@Injectable()
export class EmailService {
  private readonly provider: EmailProvider;

  constructor(provider: HttpEmailProvider) {
    this.provider = provider;
  }

  send(message: EmailMessage): Promise<void> {
    return this.provider.send(message);
  }
}
