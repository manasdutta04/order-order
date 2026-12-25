"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NewCaseLink } from "./SiteNav";

const PAGES = [
  { href: "/", label: "Home" },
  { href: "/cases", label: "Cases" },
  { href: "/savings", label: "Savings" },
  { href: "/settings", label: "Settings" },
];

const link = "inline-flex min-h-11 items-center decoration-2 underline-offset-4 hover:underline";

/** On every page except the trial, which needs the whole screen. */
export function SiteFooter() {
  if (usePathname() === "/trial") return null;
  return (
    <footer className="on-dark overflow-hidden bg-ink text-white">
      <div className="wrap grid gap-10 pt-14 pb-10 md:grid-cols-[1fr_auto] md:gap-20 md:pt-20">
        <div>
          <p className="title text-4xl md:text-5xl">
            Developed by{" "}
            <a href="https://github.com/manasdutta04" className="text-accent decoration-[3px] underline-offset-8 hover:underline">
              Manas
            </a>
          </p>
          <p className="mt-4 max-w-[44ch] text-lg text-white/75">
            Built for the Sarvam Year-End Hackathon. It runs on Sarvam Prism, Sarvam 105B, Saaras v4 and Bulbul.
          </p>
        </div>
        <div className="grid text-lg font-semibold md:grid-cols-[auto_auto] md:gap-20">
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 md:block">
            {PAGES.map((p) => (
              <Link key={p.href} href={p.href} className={`${link} md:flex`}>
                {p.label}
              </Link>
            ))}
          </nav>
          <div className="grid grid-cols-2 content-start gap-x-8 md:block">
            <NewCaseLink className={`${link} md:flex`}>New case</NewCaseLink>
            <a href="https://github.com/manasdutta04/order-order" className={`${link} md:flex`}>
              Source code
            </a>
          </div>
        </div>
      </div>
      <div className="wrap">
        <p aria-hidden="true" className="display text-[min(21.5vw,17.8rem)] whitespace-nowrap text-accent select-none">
          Order! Order!
        </p>
        <p className="mt-6 border-t border-white/20 py-6 text-sm text-white/70">
          Your cases stay in this browser. This is not financial advice.
        </p>
      </div>
    </footer>
  );
}
