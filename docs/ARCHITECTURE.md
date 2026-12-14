# Architecture

The project remains a NestJS modular backend:

```text
HTTP request
  -> middleware
  -> controller
  -> service
  -> repository or external adapter
  -> response

HTTP exceptions
  -> exception filter
  -> consistent JSON error response
```

## Existing modules

- `AppModule` configures the application and imports feature modules.
- `StudentsModule` groups the student controller and service.
- `StudentsController` translates HTTP requests into service calls.
- `StudentsService` contains student business behavior.
- `CreateStudentDto` validates incoming student data.

Student storage is intentionally still in memory until database persistence is
implemented. Data is therefore reset whenever the process restarts.

## Cross-cutting infrastructure

- `RequestIdMiddleware` adds request tracing context.
- `LoggingInterceptor` records request lifecycle data.
- `HttpExceptionFilter` creates consistent error responses.
- `@nestjs/config` centrally loads and validates environment variables.
- `@nestjs/swagger` provides API documentation.
