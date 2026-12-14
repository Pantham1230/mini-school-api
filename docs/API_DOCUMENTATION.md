# API Documentation

Swagger is configured in `src/main.ts` through `@nestjs/swagger`.

With `SWAGGER_ENABLED=true`, open:

```text
http://localhost:3000/docs
```

The route can be changed with `SWAGGER_PATH`.

Swagger documents:

- Existing student endpoints
- DTO fields and validation constraints
- Success and error status responses
- Bearer authentication declarations for future authenticated endpoints

Swagger is documentation only. Authentication must not be considered enabled
until the corresponding auth guards are implemented.
