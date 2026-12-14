import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { extname } from 'node:path';
import { FileEntity } from './file.entity';
import { R2StorageService } from './r2-storage.service';
import { AuthUser } from '../auth/auth.service';
import { UserRole } from '../auth/user.entity';

@Injectable()
export class FilesService {
  constructor(
    @InjectRepository(FileEntity)
    private readonly files: Repository<FileEntity>,
    private readonly storage: R2StorageService,
  ) {}

  async upload(
    file: Express.Multer.File,
    user: AuthUser,
  ): Promise<FileEntity> {
    if (!file?.buffer || file.size <= 0) {
      throw new BadRequestException('A non-empty file is required');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new BadRequestException('File size exceeds 5 MB');
    }

    const detected = FilesService.detectType(file.buffer);
    if (!detected) {
      throw new BadRequestException('File type is not allowed');
    }

    const extension = extname(file.originalname).toLowerCase();
    if (
      extension &&
      !['.jpg', '.jpeg', '.png', '.pdf'].includes(extension)
    ) {
      throw new BadRequestException('File extension is not allowed');
    }

    const key = this.storage.createKey(user.id, detected.extension);
    await this.storage.upload(key, file.buffer, detected.mimeType);

    const metadata = this.files.create({
      originalName: file.originalname,
      storageKey: key,
      mimeType: detected.mimeType,
      size: file.size,
      ownerId: user.id,
    });

    try {
      return await this.files.save(metadata);
    } catch (error) {
      await this.storage.delete(key);
      throw error;
    }
  }

  async createDownloadUrl(id: string, user: AuthUser): Promise<{ url: string }> {
    const file = await this.findOwnedFile(id, user);
    return {
      url: await this.storage.createDownloadUrl(file.storageKey, file.mimeType),
    };
  }

  async delete(id: string, user: AuthUser): Promise<{ deleted: true }> {
    const file = await this.findOwnedFile(id, user);
    await this.storage.delete(file.storageKey);
    await this.files.remove(file);
    return { deleted: true };
  }

  private async findOwnedFile(
    id: string,
    user: AuthUser,
  ): Promise<FileEntity> {
    const file = await this.files.findOne({ where: { id } });
    if (!file) {
      throw new NotFoundException('File was not found');
    }
    if (file.ownerId !== user.id && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('You cannot access this file');
    }
    return file;
  }

  private static detectType(buffer: Buffer):
    | { mimeType: string; extension: string }
    | null {
    if (
      buffer.length >= 8 &&
      buffer.subarray(0, 8).toString('hex') ===
        '89504e470d0a1a0a'
    ) {
      return { mimeType: 'image/png', extension: '.png' };
    }
    if (
      buffer.length >= 3 &&
      buffer.subarray(0, 3).toString('hex') === 'ffd8ff'
    ) {
      return { mimeType: 'image/jpeg', extension: '.jpg' };
    }
    if (buffer.subarray(0, 4).toString('ascii').startsWith('%PDF')) {
      return { mimeType: 'application/pdf', extension: '.pdf' };
    }
    return null;
  }
}
