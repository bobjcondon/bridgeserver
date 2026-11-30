import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { appMeta } from "./schema";

// Sample data for local development and preview branches. Must be idempotent.
async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const db = drizzle(neon(url));

  await db
    .insert(appMeta)
    .values({ key: "seeded_at", value: new Date().toISOString() })
    .onConflictDoUpdate({
      target: appMeta.key,
      set: { value: new Date().toISOString(), updatedAt: new Date() },
    });

  console.log("Seed complete");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
