/**
 * Dr Vybhav, 17 Dec 2026: the Bengaluru clinic address starts with "Suite 7, Docube Clinic".
 * The address lives on the venue row (footer, contact page, home, map link and JSON-LD all read it).
 * The previous value is kept in the audit log. Re-running is safe.
 *
 *   npm run db:update-clinic-address -- --dry-run
 *   npm run db:update-clinic-address
 */
import "dotenv/config";
import { eq } from "drizzle-orm";
import { db, schema } from "../src/db";

const DRY = process.argv.includes("--dry-run");
const SLUG = "docube-koramangala";
const STREET = "Suite 7, Docube Clinic, 1st Cross Road, 3rd Block, Koramangala";

async function main() {
  console.log(`Database host: ${new URL(process.env.DATABASE_URL ?? "postgres://unset").hostname}`);
  const [venue] = await db.select().from(schema.venues).where(eq(schema.venues.slug, SLUG));
  if (!venue) throw new Error(`Venue ${SLUG} not found`);
  console.log(`Current: ${venue.streetAddress}`);
  if (venue.streetAddress === STREET) { console.log("Already up to date."); return; }
  console.log(`${DRY ? "Would set" : "Setting"}: ${STREET}`);
  if (DRY) return;
  await db.update(schema.venues).set({ streetAddress: STREET }).where(eq(schema.venues.id, venue.id));
  await db.insert(schema.auditLog).values({
    actorId: null, action: "content_tidy", entity: "venue", entityId: venue.id,
    detail: { slug: SLUG, previousStreetAddress: venue.streetAddress },
  });
  console.log("Done. The live site refreshes within 5 minutes.");
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
