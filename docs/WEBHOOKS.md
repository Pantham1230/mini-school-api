# Webhooks

The payment webhook endpoint verifies an HMAC-SHA256 signature before
processing payloads.

```http
POST /webhooks/payments
Content-Type: application/json
x-webhook-signature: sha256=<hex digest>
```

Required payload fields:

- `id` or `eventId`
- `type` or `eventType`

The signing secret is `PAYMENT_WEBHOOK_SECRET`. The endpoint is disabled until
that environment variable is configured.

## Idempotency

Webhook event IDs are stored in the `webhook_events` table. Repeated events
return success and `duplicate: true` without creating another database row.

## Test setup

Create a test secret in local `.env`, then calculate HMAC-SHA256 over the exact
raw JSON request bytes. Send the hex digest with an optional `sha256=` prefix.

No real payment provider credentials are required for this test setup.
