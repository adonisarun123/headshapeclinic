"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { isGroup, type NavItem } from "@/lib/nav";

function isActive(pathname: string, item: NavItem) {
  if (isGroup(item)) return item.children.some((c) => c.href === pathname);
  return item.href === pathname || (item.href !== "/" && pathname.startsWith(item.href + "/"));
}

function Dropdown({ item, pathname, side }: { item: Extract<NavItem, { children: unknown }>; pathname: string; side: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); btn.current?.focus(); }
    };
    const onClick = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onClick); };
  }, [open]);

  return (
    <div
      ref={wrap}
      className="relative"
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}
    >
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`flex min-h-11 items-center gap-1 whitespace-nowrap px-1.5 text-[0.9rem] font-semibold tracking-wide hover:text-mint xl:px-2 xl:text-[0.95rem] ${isActive(pathname, item) ? "text-mint" : ""}`}
      >
        {item.label}
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className={`transition-transform ${open ? "rotate-180" : ""}`}><path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
      </button>
      <ul
        id={id}
        hidden={!open}
        // Menus open away from the centre so they never cover the logo.
        className={`absolute top-full z-50 mt-1 w-80 rounded-md border border-white/10 bg-ink p-2 shadow-xl ${side === "left" ? "right-0" : "left-0"}`}
      >
        {item.children.map((c) => (
          <li key={c.href}>
            <Link
              href={c.href}
              aria-current={pathname === c.href ? "page" : undefined}
              onClick={() => setOpen(false)}
              className="block rounded px-3 py-2 hover:bg-white/10 aria-[current=page]:bg-white/10"
            >
              <span className="block font-semibold">{c.label}</span>
              {c.description && <span className="block text-sm text-white/75">{c.description}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DesktopLinks({ items, pathname, side }: { items: NavItem[]; pathname: string; side: "left" | "right" }) {
  return (
    <ul className="flex items-center gap-0.5 xl:gap-3">
      {items.map((item) => (
        <li key={item.label}>
          {isGroup(item) ? (
            <Dropdown item={item} pathname={pathname} side={side} />
          ) : (
            <Link
              href={item.href}
              aria-current={isActive(pathname, item) ? "page" : undefined}
              className="flex min-h-11 items-center whitespace-nowrap px-1.5 text-[0.9rem] font-semibold tracking-wide hover:text-mint aria-[current=page]:text-mint aria-[current=page]:underline xl:px-2 xl:text-[0.95rem]"
            >
              {/* A shorter label where the bar is narrow (e.g. "International" at 1024px). */}
              {item.shortLabel ? (
                <>
                  <span className="xl:hidden">{item.shortLabel}</span>
                  <span className="hidden xl:inline">{item.label}</span>
                </>
              ) : (
                item.label
              )}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SiteHeader({ left, right, phoneE164, phoneDisplay }: { left: NavItem[]; right: NavItem[]; phoneE164: string; phoneDisplay: string }) {
  const pathname = usePathname() || "/";
  const [compact, setCompact] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > (isHome ? 120 : 8));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const closeDrawer = useCallback(() => {
    setDrawer(false);
    menuBtn.current?.focus();
  }, []);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeDrawer(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [drawer, closeDrawer]);

  // Close the drawer on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) { setLastPath(pathname); setDrawer(false); }

  const all = [...left, ...right];
  const big = isHome && !compact;

  return (
    <header className="on-dark sticky top-0 z-40 bg-charcoal text-white shadow-[0_1px_0_rgba(255,255,255,0.08)]">
      <div className="mx-auto flex max-w-site items-center justify-between gap-4 px-4 md:px-5" style={{ minHeight: "var(--header-h)" }}>
        <nav aria-label="Main" className="hidden flex-1 justify-end lg:flex">
          <DesktopLinks items={left} pathname={pathname} side="left" />
        </nav>

        {/*
          Logo tile, as on the old site (Dr Vybhav, 17 Dec 2026: "so that our logo is seen prominently").
          The square artwork hangs below the bar onto the page, framed by a light edge and a shadow so it
          never reads as dark on dark. It is largest at the top of the home page and shrinks on scroll.
        */}
        {/* Phones: the tile fits inside the bar (it overhung the hero photo and looked odd, 17 Dec 2026). */}
        <div className={`relative z-10 shrink-0 self-stretch transition-[width] duration-200 ${big ? "w-[4.5rem] lg:w-36" : "w-[4.5rem] lg:w-[5.5rem]"}`}>
          <Link href="/" aria-label="The Head Shape Clinic, home" className="brand-tile absolute inset-x-0 top-0 block">
            <Image src="/brand/logo-512.jpg" alt="" width={512} height={512} sizes="144px" priority className="block h-auto w-full" />
          </Link>
        </div>

        <nav aria-label="Main, continued" className="hidden flex-1 lg:flex">
          <DesktopLinks items={right} pathname={pathname} side="right" />
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <a href={`tel:${phoneE164}`} className="btn btn-outline !min-h-11 !px-3 text-sm" aria-label={`Call the clinic on ${phoneDisplay}`}>Call</a>
          <button
            ref={menuBtn}
            type="button"
            aria-expanded={drawer}
            aria-controls="mobile-menu"
            onClick={() => setDrawer((d) => !d)}
            className="btn btn-outline !min-h-11 !px-3 text-sm"
          >
            {drawer ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        ref={drawerRef}
        hidden={!drawer}
        className="h-[calc(100dvh-var(--header-h))] overflow-y-auto overscroll-contain border-t border-white/10 bg-charcoal px-4 pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <nav aria-label="Mobile">
          <ul className="divide-y divide-white/10">
            <li><Link href="/" className="flex min-h-12 items-center font-semibold">Home</Link></li>
            {all.map((item) =>
              isGroup(item) ? (
                <li key={item.label}>
                  <button
                    type="button"
                    aria-expanded={openGroup === item.label}
                    aria-controls={`m-${item.label}`}
                    onClick={() => setOpenGroup((g) => (g === item.label ? null : item.label))}
                    className="flex min-h-12 w-full items-center justify-between font-semibold"
                  >
                    {item.label}
                    <span aria-hidden="true">{openGroup === item.label ? "−" : "+"}</span>
                  </button>
                  <ul id={`m-${item.label}`} hidden={openGroup !== item.label} className="pb-3 pl-3">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} aria-current={pathname === c.href ? "page" : undefined} className="block py-2.5 aria-[current=page]:text-mint">
                          {c.label}
                          {c.description && <span className="block text-sm text-white/70">{c.description}</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.href}>
                  <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} className="flex min-h-12 items-center font-semibold aria-[current=page]:text-mint">
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
          <Link href="/contact-us" className="btn btn-primary mt-6 w-full">Request a consultation</Link>
        </nav>
      </div>
    </header>
  );
}
