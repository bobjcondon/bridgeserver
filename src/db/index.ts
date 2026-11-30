import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { serverEnv } from "@/lib/env";
import * as schema from "./schema";

// HTTP driver: one round trip per query, no connection pool to manage.
// Switch to the WebSocket `Pool` driver if interactive transactions are needed.
export const db = drizzle(neon(serverEnv().DATABASE_URL), { schema });
