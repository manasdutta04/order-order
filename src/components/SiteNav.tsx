"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { rupees } from "@/lib/court/format";
import { getCourt, totalSaved, useCourt, useNow } from "@/lib/court/store";
import { resetTrial } from "@/lib/court/trial";
import { CasesIcon, CloseIcon, HomeIcon, MicIcon, RupeeIcon, SettingsIcon } from "./Icons";

const LINKS = [
  { href: "/cases", label: "Cases" },
  { href: "/savings", label: "Savings" },
  { href: "/settings", label: "Settings" },
];

/** Opens an empty trial, dropping any that is under way. */
export function NewCaseLink({ className, children, label }: { className: string; children: ReactNode; label?: string }) {
  return (
    <Link href="/trial" onClick={resetTrial} className={className} aria-label={label}>
      {children}
    </Link>
  );
}

function onScroll(listener: () => void) {
  window.addEventListener("scroll", listener, { passive: true });
  return () => window.removeEventListener("scroll", listener);
}

function Logo({ dark }: { dark: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Order! Order! home">
      <svg width="32" height="32" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="18" fill={dark ? "var(--accent)" : "var(--ink)"} />
        <g fill={dark ? "var(--ink)" : "var(--accent)"}>
          <path d="M17 12h12l-2 27h-8z" />
          <circle cx="23" cy="48" r="5" />
          <path d="M35 12h12l-2 27h-8z" />
          <circle cx="41" cy="48" r="5" />
        </g>
      </svg>
      <span className="title pt-1 text-2xl whitespace-nowrap">Order! Order!</span>
    </Link>
  );
}

/** Stays at the top of every page. Takes on the hero's colour until you scroll. */
export function SiteHeader() {
  const path = usePathname();
  const { records, judge } = useCourt();
  const ready = useNow() !== null;
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > 12, () => false);
  const saved = totalSaved(records);
  const trial = path === "/trial";
  const gold = (path === "/" || path === "/savings") && !scrolled;
  const skin = trial
    ? "on-dark border-white/15 bg-ink text-white"
    : gold
      ? "border-transparent bg-accent"
      : "border-line bg-white";

  // The page wears the judge's colours. The script in layout.tsx does the first paint.
  useEffect(() => {
    document.documentElement.dataset.judge = getCourt().judge;
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent-target");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", accent || "#ffb800");
  }, [judge]);

  return (
    <header className={`fixed inset-x-0 top-0 z-30 border-b transition-colors duration-200 ${skin}`}>
      <div className="wrap flex h-[calc(4rem-1px)] items-center justify-between gap-4 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Logo dark={trial} />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => {
            const on = path.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={on ? "page" : undefined}
                className={`flex h-10 items-center rounded-full px-4 pt-0.5 font-semibold transition-colors ${
                  on ? "bg-ink text-white" : trial ? "hover:bg-white/15" : "hover:bg-ink/10"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center justify-end gap-4">
          {ready && saved > 0 && !trial && (
            <Link href="/savings" className="hidden pt-1 font-semibold whitespace-nowrap tabular-nums min-[360px]:block md:hidden lg:block">
              {rupees(saved)} saved
            </Link>
          )}
          {trial ? (
            <Link
              href="/"
              onClick={resetTrial}
              aria-label="Leave the trial"
              className="grid size-11 place-items-center rounded-full bg-white/12 hover:bg-white/25"
            >
              <CloseIcon />
            </Link>
          ) : (
            <NewCaseLink className="btn btn-ink !hidden !min-h-10 md:!inline-flex">New case</NewCaseLink>
          )}
        </div>
      </div>
    </header>
  );
}

const TABS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/cases", label: "Cases", Icon: CasesIcon },
  null,
  { href: "/savings", label: "Savings", Icon: RupeeIcon },
  { href: "/settings", label: "Settings", Icon: SettingsIcon },
];

/** Thumb-reach navigation on phones. Steps aside during a trial, where the reply box takes its place. */
export function TabBar() {
  const path = usePathname();
  if (path === "/trial") return null;
  return (
    <>
      <div aria-hidden="true" className="h-[calc(4.5rem+env(safe-area-inset-bottom))] shrink-0 md:hidden" />
      <nav
        aria-label="Main, phone"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {TABS.map((t) => {
          if (!t) {
            return (
              <NewCaseLink
                key="new"
                label="New case"
                className="-mt-5 grid size-16 place-items-center place-self-center rounded-full bg-ink text-accent ring-[5px] ring-white transition-transform active:scale-90"
              >
                <MicIcon size={27} />
              </NewCaseLink>
            );
          }
          const on = t.href === "/" ? path === "/" : path.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={on ? "page" : undefined}
              className={`flex h-[4.5rem] flex-col items-center justify-center gap-0.5 text-[0.8125rem] font-semibold transition-transform active:scale-90 ${
                on ? "text-ink" : "text-mute"
              }`}
            >
              <span className={`grid h-8 w-14 place-items-center rounded-full transition-colors ${on ? "bg-accent" : ""}`}>
                <t.Icon />
              </span>
              {t.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
