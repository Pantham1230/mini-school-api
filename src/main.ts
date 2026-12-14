import { NestFactory, HttpAdapterHost } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule, ObserveInstrument } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
    rawBody: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const adapterHost = app.get(HttpAdapterHost);
  app.useGlobalFilters(new HttpExceptionFilter(adapterHost.httpAdapter));
  app.useGlobalInterceptors(new LoggingInterceptor());

  const config = app.get(ConfigService);
  if (config.get<boolean>('SWAGGER_ENABLED') !== false) {
    const documentConfig = new DocumentBuilder()
      .setTitle('Mini School API')
      .setDescription('Backend API for managing mini-school resources')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const swaggerPath = config.get<string>('SWAGGER_PATH') ?? 'docs';
    SwaggerModule.setup(swaggerPath, app, SwaggerModule.createDocument(app, documentConfig));
  }

  await app.listen(config.get<number>('PORT') ?? 3000);
}
void bootstrap();
