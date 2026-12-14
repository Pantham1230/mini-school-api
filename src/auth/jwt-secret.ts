import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';

const developmentSecret = randomUUID();

export function getJwtSecret(config: ConfigService): string {
  const configured = config.get<string>('JWT_SECRET');
  if (configured) {
    return configured;
  }

  if (config.get<string>('NODE_ENV') === 'production') {
    throw new Error('JWT_SECRET is required in production');
  }

  return developmentSecret;
}
