# Environment Configuration

The application uses `@nestjs/config` and validates supported environment
variables during startup.

## Setup

1. Copy `.env.example` to `.env`.
2. Change only the values needed for the features you run locally.
3. Never commit `.env` or provider credentials.

The repository already ignores `.env`, `.env.*`, and environment-specific local
files. `.env.example` is intentionally allowed and contains placeholders only.

## Core variables

| Variable | Purpose |
|---|---|
| `NODE_ENV` | `development`, `test`, or `production` |
| `PORT` | HTTP server port |
| `SWAGGER_ENABLED` | Enables or disables Swagger UI |
| `SWAGGER_PATH` | Documentation route |

Database, Redis, R2, webhook and email variables are reserved for later
features. They are documented in `.env.example` and do not need real values for
the existing in-memory student API.
