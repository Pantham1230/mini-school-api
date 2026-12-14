import {
  DynamicModule,
  Module,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BullModule, InjectQueue } from '@nestjs/bullmq';
import { Job, Queue } from 'bullmq';
import { Injectable, Logger, Optional } from '@nestjs/common';
import {
  Controller,
  Get,
  Param,
  Post,
  Body,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { IsInt, IsString, Min } from 'class-validator';

export const STUDENT_NOTIFICATION_QUEUE = 'student-notifications';

export class AttendanceNotificationDto {
  @IsInt()
  @Min(1)
  studentId!: number;

  @IsString()
  date!: string;

  @IsString()
  requestId!: string;
}

@Injectable()
export class AttendanceNotificationProducer {
  constructor(
    @Optional()
    @InjectQueue(STUDENT_NOTIFICATION_QUEUE)
    private readonly queue: Queue | undefined,
  ) {}

  async enqueue(
    dto: AttendanceNotificationDto,
  ): Promise<{ jobId: string; status: string }> {
    if (!this.queue) {
      throw new ServiceUnavailableException(
        'Redis background jobs are disabled',
      );
    }

    const jobId = `attendance:${dto.studentId}:${dto.date}`;
    const job = await this.queue.add('send-attendance-notification', dto, {
      jobId,
      attempts: 5,
      backoff: { type: 'exponential', delay: 1000 },
      removeOnComplete: 100,
      removeOnFail: 100,
    });

    return { jobId: String(job.id), status: 'waiting' };
  }

  async getStatus(jobId: string): Promise<{
    id: string;
    name: string;
    state: string;
    attemptsMade: number;
    failedReason?: string;
  }> {
    if (!this.queue) {
      throw new ServiceUnavailableException(
        'Redis background jobs are disabled',
      );
    }

    const job = await this.queue.getJob(jobId);
    if (!job) {
      throw new ServiceUnavailableException('Job was not found');
    }

    return {
      id: String(job.id),
      name: job.name,
      state: await job.getState(),
      attemptsMade: job.attemptsMade,
      failedReason: job.failedReason,
    };
  }
}

@Processor(STUDENT_NOTIFICATION_QUEUE)
export class AttendanceNotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(AttendanceNotificationProcessor.name);

  async process(job: Job<AttendanceNotificationDto>): Promise<void> {
    this.logger.log({
      event: 'attendance.notification.processing',
      requestId: job.data.requestId,
      studentId: job.data.studentId,
      date: job.data.date,
      attempt: job.attemptsMade + 1,
    });

    // A notification-provider adapter can replace this operation later.
    // The queue itself retries transient failures with exponential backoff.
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<AttendanceNotificationDto>): void {
    this.logger.log({
      event: 'attendance.notification.completed',
      requestId: job.data.requestId,
      jobId: job.id,
    });
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<AttendanceNotificationDto> | undefined, error: Error): void {
    this.logger.error({
      event: 'attendance.notification.failed',
      requestId: job?.data.requestId,
      jobId: job?.id,
      attemptsMade: job?.attemptsMade,
      error: error.message,
    });
  }
}

@ApiTags('background-jobs')
@Controller('jobs/student-attendance')
export class AttendanceNotificationController {
  constructor(private readonly producer: AttendanceNotificationProducer) {}

  @Post()
  @ApiOperation({ summary: 'Queue an attendance notification' })
  enqueue(@Body() dto: AttendanceNotificationDto) {
    return this.producer.enqueue(dto);
  }

  @Get(':jobId')
  @ApiParam({ name: 'jobId', description: 'BullMQ job ID' })
  @ApiOperation({ summary: 'Read a background job status' })
  getStatus(@Param('jobId') jobId: string) {
    return this.producer.getStatus(jobId);
  }
}

@Module({})
export class QueuesModule {
  static forRoot(enabled: boolean): DynamicModule {
    if (!enabled) {
      return {
        module: QueuesModule,
        providers: [AttendanceNotificationProducer],
        controllers: [AttendanceNotificationController],
      };
    }

    return {
      module: QueuesModule,
      imports: [
        ConfigModule,
        BullModule.forRootAsync({
          inject: [ConfigService],
          useFactory: (config: ConfigService) => ({
            connection: {
              host: config.get<string>('REDIS_HOST') ?? 'localhost',
              port: config.get<number>('REDIS_PORT') ?? 6379,
              password: config.get<string>('REDIS_PASSWORD') || undefined,
            },
          }),
        }),
        BullModule.registerQueue({
          name: STUDENT_NOTIFICATION_QUEUE,
        }),
      ],
      providers: [
        AttendanceNotificationProducer,
        AttendanceNotificationProcessor,
      ],
      controllers: [AttendanceNotificationController],
      exports: [AttendanceNotificationProducer],
    };
  }
}
