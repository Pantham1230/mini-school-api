import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { StudentsModule } from './students/students.module';
import { validateEnvironment } from './config/env.validation';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { QueuesModule } from './queues/queues.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentEntity } from './students/student.entity';
import { BetterSqlite3DataSourceOptions } from 'typeorm/driver/better-sqlite3/BetterSqlite3DataSourceOptions';
import { AuthModule } from './auth/auth.module';
import { UserEntity } from './auth/user.entity';
import { FileEntity } from './files/file.entity';
import { FilesModule } from './files/files.module';
import { WebhookEventEntity } from './webhooks/webhook-event.entity';
import { WebhooksModule } from './webhooks/webhooks.module';
import { IntegrationsModule } from './integrations/integrations.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV ?? 'development'}.local`,
        `.env.${process.env.NODE_ENV ?? 'development'}`,
        '.env',
      ],
      validate: validateEnvironment,
      cache: true,
    }),
    TypeOrmModule.forRootAsync({
      inject: [],
      useFactory: (): BetterSqlite3DataSourceOptions => ({
        type: 'better-sqlite3',
        database:
          process.env.NODE_ENV === 'test'
            ? ':memory:'
            : process.env.DATABASE_PATH ?? 'mini-school.sqlite',
        entities: [
          StudentEntity,
          UserEntity,
          FileEntity,
          WebhookEventEntity,
        ],
        synchronize: process.env.NODE_ENV !== 'production',
        migrationsRun: false,
        logging: process.env.NODE_ENV === 'development',
      }),
    }),
    QueuesModule.forRoot(process.env.REDIS_ENABLED === 'true'),
    AuthModule,
    FilesModule,
    WebhooksModule,
    IntegrationsModule,
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'mini-school-api',
    }),
    StudentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
