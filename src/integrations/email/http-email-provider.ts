import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { EmailMessage, EmailProvider } from './email-provider.interface';

@Injectable()
export class HttpEmailProvider implements EmailProvider {
  private readonly logger = new Logger(HttpEmailProvider.name);

  constructor(private readonly config: ConfigService) {}

  async send(message: EmailMessage): Promise<void> {
    const url = this.config.get<string>('EMAIL_PROVIDER_URL');
    const apiKey = this.config.get<string>('EMAIL_PROVIDER_API_KEY');
    const from = this.config.get<string>('EMAIL_FROM');

    if (!url || !apiKey || !from) {
      throw new ServiceUnavailableException(
        'Email provider is not configured',
      );
    }

    for (let attempt = 1; attempt <= 3; attempt += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ from, to: message.to, subject: message.subject, text: message.text }),
          signal: controller.signal,
        });

        if (!response.ok) {
          if ([502, 503, 504].includes(response.status) && attempt < 3) {
            await this.delay(attempt * 100);
            continue;
          }
          throw new Error(`Email provider returned HTTP ${response.status}`);
        }
        return;
      } catch (error) {
        if (attempt === 3) {
          this.logger.error({
            event: 'email.provider.failed',
            recipient: message.to,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
          throw error;
        }
        await this.delay(attempt * 100);
      } finally {
        clearTimeout(timeout);
      }
    }
  }

  private async delay(milliseconds: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, milliseconds));
  }
}
