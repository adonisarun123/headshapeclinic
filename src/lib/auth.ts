import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";

export const ROLES = ["editor", "reviewer", "publisher", "front_desk", "admin"] as const;
export type Role = (typeof ROLES)[number];
export type Staff = { id: string; email: string; name: string; roles: Role[] };

const COOKIE = "hsc_staff";
const TTL_SECONDS = 8 * 3600;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ characters)");
  return new TextEncoder().encode(s);
}

export async function createSession(user: { id: string }) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${TTL_SECONDS}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** Reads the session and re-checks the account on every call, so a deactivated user loses access at once. */
export async function getStaff(): Promise<Staff | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    const rows = await db
      .select({ id: schema.staffUsers.id, email: schema.staffUsers.email, name: schema.staffUsers.name, roles: schema.staffUsers.roles })
      .from(schema.staffUsers)
      .where(and(eq(schema.staffUsers.id, payload.sub), eq(schema.staffUsers.active, true)))
      .limit(1);
    const u = rows[0];
    return u ? { ...u, roles: u.roles.filter((r): r is Role => (ROLES as readonly string[]).includes(r)) } : null;
  } catch {
    return null;
  }
}

export function hasRole(staff: Staff, ...roles: Role[]) {
  return roles.some((r) => staff.roles.includes(r));
}

/** Server-side permission check for every admin read and write. */
export async function requireStaff(...roles: Role[]): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  if (roles.length && !hasRole(staff, ...roles)) {
    await audit(staff.id, "access_denied", "route", null, { required: roles });
    redirect("/admin?denied=1");
  }
  return staff;
}

export async function audit(actorId: string | null, action: string, entity: string, entityId: string | null, detail?: Record<string, unknown>) {
  try {
    await db.insert(schema.auditLog).values({ actorId, action, entity, entityId, detail: detail ?? null });
  } catch {
    console.error("audit_write_failed", action);
  }
}
