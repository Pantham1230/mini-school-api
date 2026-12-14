# Testing

## Commands

```bash
npm test
npm run test:watch
npm run test:cov
npm run test:e2e
npm run lint
npm run build
```

## Unit tests

Unit tests live beside source files with a `.spec.ts` suffix.

- `StudentsService` tests business behavior and not-found errors.
- `StudentsController` tests delegation and error propagation.
- `AppController` tests the root endpoint.

## HTTP tests

The e2e suite creates an isolated Nest application and sends real HTTP requests
with Supertest.

The current suite verifies:

- Successful root and student responses
- Student creation
- Validation failures
- Not-found responses
- Request-ID propagation

Future authentication tests will cover 401 and 403 responses. Database tests
will use a test database or repository mocks to ensure they never modify
production data.
