import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Repository } from 'typeorm';
import { WebhookEventEntity } from './webhook-event.entity';

interface PaymentWebhookPayload {
  id?: string;
  eventId?: string;
  type?: string;
  eventType?: string;
  data?: unknown;
}

@Injectable()
export class WebhooksService {
  constructor(
    @InjectRepository(WebhookEventEntity)
    private readonly events: Repository<WebhookEventEntity>,
    private readonly config: ConfigService,
  ) {}

  async receive(
    rawBody: Buffer,
    signatureHeader: string | undefined,
  ): Promise<{ received: boolean; duplicate: boolean }> {
    const secret = this.config.get<string>('PAYMENT_WEBHOOK_SECRET');
    if (!secret) {
      throw new ServiceUnavailableException(
        'Webhook signing secret is not configured',
      );
    }

    let payload: PaymentWebhookPayload;
    try {
      payload = JSON.parse(rawBody.toString('utf8')) as PaymentWebhookPayload;
    } catch {
      throw new BadRequestException('Webhook payload must be valid JSON');
    }

    const eventId = payload.id ?? payload.eventId;
    if (!eventId) {
      throw new BadRequestException('Webhook event ID is required');
    }

    const provided = (signatureHeader ?? '').replace(/^sha256=/i, '').trim();
    if (!/^[a-f0-9]{64}$/i.test(provided)) {
      throw new BadRequestException('Webhook signature is missing or invalid');
    }

    const expected = createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');
    const providedBuffer = Buffer.from(provided, 'hex');
    const expectedBuffer = Buffer.from(expected, 'hex');

    if (
      providedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(providedBuffer, expectedBuffer)
    ) {
      throw new BadRequestException('Webhook signature verification failed');
    }

    const existing = await this.events.findOne({
      where: { eventId },
    });
    if (existing) {
      return { received: true, duplicate: true };
    }

    await this.events.save(
      this.events.create({
        eventId,
        provider: 'payment-provider-test',
        eventType: payload.type ?? payload.eventType ?? 'unknown',
        payloadJson: JSON.stringify(payload),
      }),
    );

    return { received: true, duplicate: false };
  }
}
