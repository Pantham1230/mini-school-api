# Mini School API

A small NestJS practice project for learning API routes, services, DTO validation, and Postman testing. Student data is stored in memory and resets when the server restarts.

## Requirements

- Node.js 20+
- npm

## Run locally

```bash
npm install
npm run start:dev
```

The API runs at `http://localhost:3000`.

## Student endpoints

| Method | URL | Purpose |
|---|---|---|
| GET | `/students` | List students |
| GET | `/students?class=5` | List students in class 5 |
| GET | `/students/:id` | Get a student by ID |
| POST | `/students` | Add a student |

Example POST body:

```json
{
  "name": "Sam",
  "classLevel": 5
}
```

Request bodies are validated with `CreateStudentDto` and the global NestJS `ValidationPipe`.
