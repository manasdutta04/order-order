"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { coolingLabel, rupees } from "@/lib/court/format";
import type { JuryFindings } from "@/lib/court/types";
import { GROUND_TEXT, decide } from "@/lib/court/verdict";
import { RULING } from "./ruling";

const PRICES = [900, 12_000, 90_000];

/** The app's real rule book, wired to controls instead of a jury. */
export function RuleBook() {
  const [regret, setRegret] = useState(54);
  const [price, setPrice] = useState(12_000);
  const [need, setNeed] = useState(false);
  const [afford, setAfford] = useState(true);
  const [owned, setOwned] = useState(true);

  const jury: JuryFindings = {
    regret: regret / 100,
    affordable: afford ? 0.9 : 0.2,
    duplicate: owned ? 0.9 : 0.1,
    kind: need ? "need" : "want",
    kindProbabilities: { need: need ? 0.9 : 0.1, upgrade: 0, want: need ? 0.1 : 0.9, impulse: 0, status: 0 },
    urgency: need ? 4 : 1,
    urgencyLabel: "",
  };
  const verdict = decide(jury, price);
  const look = RULING[verdict.ruling];

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-line bg-white lg:grid lg:grid-cols-[1.15fr_1fr]">
      <div className="space-y-7 p-6 md:p-10">
        <label className="block">
          <span className="flex items-baseline justify-between gap-4 text-lg font-semibold">
            Odds of regret
            <output className="display text-5xl tabular-nums">{regret}%</output>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={regret}
            onChange={(e) => setRegret(Number(e.target.value))}
            className="slide mt-1"
            style={{ "--at": `${regret}%` } as CSSProperties}
          />
        </label>
        <div role="group" aria-label="Price" className="grid grid-cols-3 gap-1 rounded-full bg-mist p-1">
          {PRICES.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={p === price}
              onClick={() => setPrice(p)}
              className={`h-11 rounded-full pt-0.5 font-semibold tabular-nums transition-colors ${p === price ? "bg-ink text-white" : "hover:bg-line"}`}
            >
              {rupees(p)}
            </button>
          ))}
        </div>
        <div className="divide-y divide-line">
          <Switch label="It’s an urgent need" on={need} set={setNeed} />
          <Switch label="You can comfortably afford it" on={afford} set={setAfford} />
          <Switch label="You already own one that works" on={owned} set={setOwned} />
        </div>
      </div>
      <div aria-live="polite" className={`flex min-h-72 flex-col justify-between gap-8 p-6 transition-colors duration-300 md:p-10 ${look.band}`}>
        <p className="display text-[clamp(4.5rem,9vw,7.5rem)]">{look.title}</p>
        <div className="space-y-1 text-lg font-semibold">
          {verdict.coolingHours > 0 && <p>Come back in {coolingLabel(verdict.coolingHours)}.</p>}
          {verdict.grounds.map((g) => (
            <p key={g}>{GROUND_TEXT[g]}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

function Switch({ label, on, set }: { label: string; on: boolean; set: (on: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => set(!on)}
      className="flex min-h-15 w-full items-center justify-between gap-4 text-left text-lg"
    >
      <span className="pt-0.5">{label}</span>
      <span aria-hidden="true" className={`flex h-8 w-14 shrink-0 rounded-full p-1 transition-colors ${on ? "bg-ink" : "bg-ink/25"}`}>
        <span className={`size-6 rounded-full transition-transform duration-200 ${on ? "translate-x-6 bg-marigold" : "bg-white"}`} />
      </span>
    </button>
  );
}
