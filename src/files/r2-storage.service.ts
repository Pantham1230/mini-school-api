import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';

@Injectable()
export class R2StorageService {
  private readonly client?: S3Client;
  private readonly bucket?: string;

  constructor(config: ConfigService) {
    const enabled = config.get<string>('R2_ENABLED') === 'true';
    const accountId = config.get<string>('R2_ACCOUNT_ID');
    const accessKeyId = config.get<string>('R2_ACCESS_KEY_ID');
    const secretAccessKey = config.get<string>('R2_SECRET_ACCESS_KEY');
    const bucket = config.get<string>('R2_BUCKET');

    if (enabled && accountId && accessKeyId && secretAccessKey && bucket) {
      this.bucket = bucket;
      this.client = new S3Client({
        region: 'auto',
        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
        credentials: { accessKeyId, secretAccessKey },
      });
    }
  }

  createKey(ownerId: number, extension: string): string {
    return `student-files/${ownerId}/${randomUUID()}${extension}`;
  }

  async upload(
    key: string,
    body: Buffer,
    contentType: string,
  ): Promise<void> {
    if (!this.client || !this.bucket) {
      throw new ServiceUnavailableException(
        'R2 file storage is not configured',
      );
    }

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
  }

  async delete(key: string): Promise<void> {
    if (!this.client || !this.bucket) {
      throw new ServiceUnavailableException(
        'R2 file storage is not configured',
      );
    }

    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }

  async createDownloadUrl(key: string, mimeType: string): Promise<string> {
    if (!this.client || !this.bucket) {
      throw new ServiceUnavailableException(
        'R2 file storage is not configured',
      );
    }

    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ResponseContentType: mimeType,
      }),
      { expiresIn: 300 },
    );
  }
}
