import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

function url() {
  const u = process.env.DATABASE_URL;
  if (!u) throw new Error("DATABASE_URL is not set");
  return u;
}

/** Public content database (pooled connection, TLS). */
export const db = drizzle(neon(url()), { schema });

/**
 * Private intake database. Defaults to DATABASE_URL until the clinic approves a
 * separate (India-hosted) environment; set INTAKE_DATABASE_URL to move it.
 */
export const intakeDb = drizzle(neon(process.env.INTAKE_DATABASE_URL || url()), { schema });

export { schema };
