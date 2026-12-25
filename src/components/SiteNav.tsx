"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { rupees } from "@/lib/court/format";
import { totalSaved, useCourt } from "@/lib/court/store";
import { resetTrial } from "@/lib/court/trial";

const LINKS = [
  { href: "/cases", label: "Cases" },
  { href: "/savings", label: "Savings" },
  { href: "/settings", label: "Settings" },
];

/** Opens an empty trial, dropping any that is under way. */
export function NewCaseLink({ className, children }: { className: string; children: ReactNode }) {
  return (
    <Link href="/trial" onClick={resetTrial} className={className}>
      {children}
    </Link>
  );
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Order! Order! home">
      <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#14150f" />
        <g fill="#ffb800">
          <path d="M17 12h12l-2 27h-8z" />
          <circle cx="23" cy="48" r="5" />
          <path d="M35 12h12l-2 27h-8z" />
          <circle cx="41" cy="48" r="5" />
        </g>
      </svg>
      <span className="title pt-1 text-xl whitespace-nowrap">Order! Order!</span>
    </Link>
  );
}

export function SiteHeader() {
  const path = usePathname();
  const { records } = useCourt();
  const saved = totalSaved(records);
  const home = path === "/";

  return (
    <header className={home ? "bg-marigold" : "border-b border-line bg-white"}>
      <div className="wrap flex h-16 items-center gap-8">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-6 pt-1 md:flex">
          {LINKS.map((l) => {
            const on = path.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={on ? "page" : undefined}
                className={`font-semibold decoration-2 underline-offset-8 hover:underline ${on ? "underline" : ""}`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-5">
          {saved > 0 && (
            <Link href="/savings" className="hidden pt-1 font-semibold tabular-nums sm:block">
              {rupees(saved)} saved
            </Link>
          )}
          {!home && path !== "/trial" && <NewCaseLink className="btn btn-ink">New case</NewCaseLink>}
        </div>
      </div>
    </header>
  );
}

/** Thumb-reach navigation on phones. */
export function TabBar() {
  const path = usePathname();
  const tabs = [{ href: "/", label: "Home" }, ...LINKS];
  return (
    <nav
      aria-label="Main, phone"
      className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {tabs.map((t) => {
        const on = t.href === "/" ? path === "/" : path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={`grid h-14 place-items-center border-t-[3px] pt-1 text-sm font-semibold ${
              on ? "border-ink text-ink" : "border-transparent text-mute"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
