"use client";

import { useState } from "react";
import { clearRecords, setMonthlyIncome, useCourt } from "@/lib/court/store";
import { JudgeCards, LanguageSelect } from "./Pickers";

export function SettingsView() {
  const { monthlyIncome, records } = useCourt();
  const [confirming, setConfirming] = useState(false);

  return (
    <main className="wrap flex-1 space-y-14 py-12 md:py-20">
      <h1 className="display text-6xl md:text-8xl">Settings</h1>

      <section>
        <h2 className="title mb-5 text-3xl">Judge</h2>
        <JudgeCards />
      </section>

      <section>
        <h2 className="title text-3xl">Language</h2>
        <p className="mt-2 mb-4 max-w-[60ch]">The judge asks, listens and rules in this language.</p>
        <LanguageSelect />
      </section>

      <section>
        <h2 className="title text-3xl">Monthly income</h2>
        <p className="mt-2 mb-4 max-w-[60ch]">
          Optional. It helps the jury judge what you can afford, and shows prices in days of your work. It is saved in
          this browser and sent to Sarvam AI only with a case you start.
        </p>
        <label className="inline-flex items-center gap-2 font-semibold">
          <span className="pt-1">₹</span>
          <span className="sr-only">Monthly income in rupees</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            placeholder="50000"
            value={monthlyIncome ?? ""}
            onChange={(e) => {
              const n = Number(e.target.value);
              setMonthlyIncome(Number.isFinite(n) && n > 0 ? Math.round(n) : null);
            }}
            className="h-11 w-40 rounded-lg border-[1.5px] border-ink px-3 pt-1 tabular-nums placeholder:text-mute"
          />
          <span className="pt-1">a month</span>
        </label>
      </section>

      <section>
        <h2 className="title text-3xl">Your data</h2>
        <p className="mt-2 mb-4 max-w-[60ch]">
          {records.length === 0
            ? "No cases are stored in this browser."
            : `${records.length} ${records.length === 1 ? "case is" : "cases are"} stored in this browser and nowhere else.`}
        </p>
        {records.length > 0 &&
          (confirming ? (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="btn bg-skip text-white"
                onClick={() => {
                  clearRecords();
                  setConfirming(false);
                }}
              >
                Delete them for good
              </button>
              <button type="button" className="btn btn-line" onClick={() => setConfirming(false)}>
                Keep them
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-line" onClick={() => setConfirming(true)}>
              Delete all cases
            </button>
          ))}
      </section>
    </main>
  );
}
