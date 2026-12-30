"use client";

import { useState } from "react";
import { askForKey, maskKey, setKey, useKey } from "@/lib/court/key";
import { clearRecords, setMonthlyIncome, useCourt } from "@/lib/court/store";
import { JudgeCards } from "./Pickers";
import { LanguageGrid } from "./Tongues";

export function SettingsView() {
  const { monthlyIncome, records } = useCourt();
  const key = useKey();
  const [confirming, setConfirming] = useState(false);

  return (
    <main className="wrap flex-1 space-y-16 py-9 md:space-y-20 md:py-16">
      <h1 className="display text-7xl md:text-9xl">Settings</h1>

      <section>
        <h2 className="display text-5xl">Sarvam key</h2>
        <p className="mt-3 mb-5 max-w-[60ch] text-lg">
          Trials use your own Sarvam key and credits. It is saved in this browser and passes through this app’s server
          only on its way to Sarvam.
        </p>
        {key ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-12 items-center rounded-full bg-mist px-5 pt-0.5 font-semibold tabular-nums">{maskKey(key)}</span>
            <button type="button" className="btn btn-ink" onClick={() => askForKey()}>
              Change key
            </button>
            <button type="button" className="btn bg-mist hover:bg-line" onClick={() => setKey(null)}>
              Remove key
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-gold" onClick={() => askForKey()}>
            Add your key
          </button>
        )}
      </section>

      <section>
        <h2 className="display text-5xl">Judge</h2>
        <p className="mt-3 mb-6 max-w-[60ch] text-lg">Each one has their own voice and temper. The whole app wears your judge’s colours.</p>
        <JudgeCards />
      </section>

      <section>
        <h2 className="display text-5xl">Language</h2>
        <p className="mt-3 mb-5 max-w-[60ch] text-lg">The judge asks, listens and rules in this language.</p>
        <LanguageGrid />
      </section>

      <section>
        <h2 className="display text-5xl">Monthly income</h2>
        <p className="mt-3 mb-5 max-w-[60ch] text-lg">
          Optional. It helps the jury judge what you can afford, and shows prices in days of your work. It is saved in
          this browser and sent to Sarvam AI only with a case you start.
        </p>
        <label className="flex h-16 w-full max-w-sm items-center gap-2 rounded-2xl bg-mist px-5 text-xl font-semibold ring-ink focus-within:ring-2">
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
            className="h-full min-w-0 flex-1 appearance-none bg-transparent pt-1 tabular-nums outline-none [appearance:textfield] placeholder:text-mute"
          />
          <span className="shrink-0 pt-1 text-base text-mute">a month</span>
        </label>
      </section>

      <section>
        <h2 className="display text-5xl">Your data</h2>
        <p className="mt-3 mb-5 max-w-[60ch] text-lg">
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
              <button type="button" className="btn bg-mist hover:bg-line" onClick={() => setConfirming(false)}>
                Keep them
              </button>
            </div>
          ) : (
            <button type="button" className="btn bg-mist hover:bg-line" onClick={() => setConfirming(true)}>
              Delete all cases
            </button>
          ))}
      </section>
    </main>
  );
}
