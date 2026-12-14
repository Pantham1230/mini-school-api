# Background Jobs

## Technology

The project uses BullMQ with Redis behind `@nestjs/bullmq`.

Redis is disabled by default. Set `REDIS_ENABLED=true` and configure
`REDIS_HOST` and `REDIS_PORT` to enable it.

## Example flow

```text
POST /jobs/student-attendance
  -> AttendanceNotificationProducer
  -> BullMQ job
  -> AttendanceNotificationProcessor
  -> completion or retry
```

## Queue behavior

- Duplicate job IDs use `attendance:{studentId}:{date}`.
- Jobs attempt processing five times.
- Retries use exponential backoff.
- Completed and failed jobs are logged.
- Completed and failed job records are limited to 100 entries.

## Queue request

```http
POST /jobs/student-attendance
Content-Type: application/json

{
  "studentId": 1,
  "date": "2026-12-14",
  "requestId": "attendance-demo-1"
}
```

Response:

```json
{
  "jobId": "attendance:1:2026-12-14",
  "status": "waiting"
}
```

Read status:

```http
GET /jobs/student-attendance/attendance:1:2026-12-14
```

## Testing

Unit tests should mock `Queue` and verify IDs, retry options and status handling.
Do not start Redis or call external notification providers during tests.
