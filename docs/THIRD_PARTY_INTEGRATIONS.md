# Third-Party Integrations

External providers are isolated behind interfaces and adapter classes.

The example email adapter:

- Uses environment-based credentials.
- Sets a five-second timeout.
- Retries transient HTTP failures three times.
- Logs provider failures without API keys or message content.
- Performs no real HTTP call unless provider environment variables exist.

`HttpEmailProvider` is the provider adapter. `EmailService` is the
application-facing boundary. Business code should depend on `EmailService`,
not provider SDK details.

Automated tests mock `EmailProvider` implementations and must not make real
network calls.
