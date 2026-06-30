# Canvas Sync Lambda Worker

This folder contains a local Lambda-style worker for running Canvas sync jobs outside the Next.js UI. It is not deployed to AWS yet; it mirrors the shape of an AWS Lambda handler so the sync workflow can be tested locally first.

The worker reuses the existing mock and real Canvas sync services. Mock mode remains the default safe path for local development, while real mode uses `CANVAS_BASE_URL` and `CANVAS_ACCESS_TOKEN` when configured.

## Files

- `types.ts` defines the event and result contracts.
- `handler.ts` exports the Lambda-style `handler(event)` function.
- `local-test.ts` invokes the handler with a mock full sync event.
- `README.md` documents local usage.

## Event Format

```ts
{
  syncType: "COURSES" | "USERS" | "ENROLLMENTS" | "FULL";
  source: "mock" | "real";
  requestedBy?: string;
  requestId?: string;
}
```

Example:

```ts
await handler({ syncType: "FULL", source: "mock" });
```

## Result Format

```ts
{
  success: boolean;
  syncType: "COURSES" | "USERS" | "ENROLLMENTS" | "FULL";
  source: "mock" | "real";
  recordsSynced: number;
  message: string;
  startedAt: string;
  finishedAt: string;
}
```

## Local Test

Run the local Lambda-style test:

```bash
npm run lambda:test
```

The test calls:

```ts
handler({ syncType: "FULL", source: "mock" })
```

It writes a worker SyncLog and delegates the actual sync to the existing mock sync service.

## Real Canvas Mode

Real mode requires these environment variables:

```bash
CANVAS_BASE_URL="https://your-school.instructure.com"
CANVAS_ACCESS_TOKEN="your_canvas_access_token"
```

Do not commit `.env`. The worker never logs Canvas access tokens and only stores friendly sync messages in `SyncLog`.

## Notes

- SQLite remains the local database provider.
- Mock mode is retained as a fallback.
- Existing Next.js sync API routes continue to work independently of this worker.
- AWS deployment packaging is intentionally deferred.
