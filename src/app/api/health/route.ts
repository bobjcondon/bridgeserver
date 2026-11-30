// Liveness check used by deploy smoke tests. Does not touch the database.
export function GET() {
  return Response.json({ status: "ok" });
}
