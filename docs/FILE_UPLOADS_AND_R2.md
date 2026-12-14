# File Uploads and Cloudflare R2

File endpoints require a JWT:

```http
POST /files
Authorization: Bearer <access-token>
Content-Type: multipart/form-data

file=<binary>
```

The upload is limited to 5 MB. The server checks PDF, PNG and JPEG magic bytes
and rejects unsupported content even if the supplied MIME type is allowed.
Storage keys are random and contain only the authenticated owner ID:

```text
student-files/{ownerId}/{uuid}.{extension}
```

Configure R2 with:

- `R2_ENABLED=true`
- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET`

Download URLs are short-lived pre-signed URLs:

```http
GET /files/{file-id}/download
```

Deletion is restricted to the owner or an administrator:

```http
DELETE /files/{file-id}
```

File metadata is stored in SQLite/TypeORM. R2 credentials are never stored in
the database or returned by the API.
