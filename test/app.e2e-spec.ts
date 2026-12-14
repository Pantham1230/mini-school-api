import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { HttpExceptionFilter } from './../src/common/filters/http-exception.filter';
import { LoggingInterceptor } from './../src/common/interceptors/logging.interceptor';
import { HttpAdapterHost } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserEntity, UserRole } from './../src/auth/user.entity';

jest.setTimeout(30000);

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  async function createAdminToken(): Promise<string> {
    const email = `admin-${Date.now()}@example.test`;
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'TestPassword123!' })
      .expect(201);

    const users = app.get(getRepositoryToken(UserEntity));
    await users.update({ email }, { role: UserRole.ADMIN });

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'TestPassword123!' })
      .expect(201);

    return login.body.accessToken;
  }

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(
      new HttpExceptionFilter(app.get(HttpAdapterHost).httpAdapter),
    );
    app.useGlobalInterceptors(new LoggingInterceptor());
    app.setGlobalPrefix('');
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('/students (GET) returns students', () => {
    return request(app.getHttpServer())
      .get('/students')
      .expect(200)
      .expect((response) => {
        expect(response.body).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ name: 'Asha', classLevel: 5 }),
          ]),
        );
      });
  });

  it('/students (POST) creates a valid student', () => {
    return createAdminToken().then((token) =>
      request(app.getHttpServer())
        .post('/students')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Test Student', classLevel: 7 })
        .expect(201)
        .expect((response) => {
          expect(response.body).toEqual(
            expect.objectContaining({
              name: 'Test Student',
              classLevel: 7,
            }),
          );
        }),
    );
  });

  it('/students (POST) rejects a duplicate student name', () => {
    return createAdminToken().then((token) =>
      request(app.getHttpServer())
        .post('/students')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Asha', classLevel: 5 })
        .expect(409),
    );
  });

  it('/students (POST) rejects unauthenticated requests', () => {
    return request(app.getHttpServer())
      .post('/students')
      .send({ name: 'Unauthorized', classLevel: 5 })
      .expect(401)
      .expect((response) => {
        expect(response.body.statusCode).toBe(401);
        expect(response.body.requestId).toBeDefined();
      });
  });

  it('/students (POST) rejects standard users with 403', async () => {
    const uniqueEmail = `learner-${Date.now()}@example.test`;
    const registration = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: uniqueEmail, password: 'TestPassword123!' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/students')
      .set('Authorization', `Bearer ${registration.body.accessToken}`)
      .send({ name: 'Forbidden', classLevel: 5 })
      .expect(403)
      .expect((response) => {
        expect(response.body.statusCode).toBe(403);
        expect(response.body.requestId).toBeDefined();
      });
  });

  it('/students (POST) rejects an invalid body', () => {
    return createAdminToken().then((token) =>
      request(app.getHttpServer())
        .post('/students')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: '', classLevel: 0 })
        .expect(400)
        .expect((response) => {
          expect(response.body.statusCode).toBe(400);
          expect(response.body.requestId).toBeDefined();
        }),
    );
  });

  it('/students/:id (GET) rejects an unknown student', () => {
    return request(app.getHttpServer())
      .get('/students/999999')
      .expect(404)
      .expect((response) => {
        expect(response.body.statusCode).toBe(404);
        expect(response.body.requestId).toBeDefined();
      });
  });

  it('propagates a supplied request ID', () => {
    return request(app.getHttpServer())
      .get('/students')
      .set('x-request-id', 'test-request-123')
      .expect(200)
      .expect('x-request-id', 'test-request-123');
  });

  afterEach(async () => {
    await app.close();
  });
});
