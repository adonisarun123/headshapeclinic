import Link from "next/link";
import { requireStaff, hasRole } from "@/lib/auth";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const links = [
    { href: "/admin", label: "Overview", show: true },
    { href: "/admin/requests", label: "Requests", show: hasRole(staff, "front_desk", "admin") },
    { href: "/admin/content", label: "Content", show: hasRole(staff, "editor", "reviewer", "publisher", "admin") },
    { href: "/admin/settings", label: "Settings", show: hasRole(staff, "admin", "publisher") },
  ].filter((l) => l.show);
  return (
    <>
      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/admin" className="font-semibold">Staff console</Link>
          <nav aria-label="Console">
            <ul className="flex flex-wrap gap-4 text-sm">
              {links.map((l) => (
                <li key={l.href}><Link href={l.href} className="underline-offset-4 hover:underline">{l.label}</Link></li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-muted">{staff.name} · {staff.roles.join(", ") || "no roles"}</span>
            <form action={logout}><button className="underline">Sign out</button></form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </>
  );
}
