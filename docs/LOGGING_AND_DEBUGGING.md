# Logging and Debugging

The application adds a request ID to every request and includes the same value
in the response header.

## Request flow

1. `RequestIdMiddleware` reads `x-request-id` or creates a UUID.
2. The middleware stores the ID on the request and response.
3. `LoggingInterceptor` logs request completion and duration.
4. `HttpExceptionFilter` converts errors to a consistent response and logs
   handled or unexpected failures.

To correlate manually, send:

```http
x-request-id: learning-request-123
```

The response contains the same ID in `x-request-id` and the JSON error body.
Sensitive keys such as passwords, tokens, secrets and API keys are redacted
from logged request data.
