"use client";

import { JUDGES, LANGUAGES } from "@/lib/court/bench";
import { setJudge, setLang, setMonthlyIncome } from "@/lib/court/store";
import { JUDGE_IDS, LANG_CODES } from "@/lib/court/types";
import type { JudgeId, LangCode } from "@/lib/court/types";

/** Pick who presides and which language the court speaks. Locked while a case is being heard. */
export function Bench({
  judge,
  lang,
  monthlyIncome,
  locked,
}: {
  judge: JudgeId;
  lang: LangCode;
  monthlyIncome: number | null;
  locked: boolean;
}) {
  return (
    <section aria-label="The bench" className="mt-10">
      <h2 className="label text-brass">Who presides</h2>
      <div role="radiogroup" aria-label="Judge" className="mt-3 grid gap-3 sm:grid-cols-3">
        {JUDGE_IDS.map((id) => {
          const j = JUDGES[id];
          const on = id === judge;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={locked}
              onClick={() => setJudge(id)}
              className={`flex items-center gap-3 rounded-md border px-3 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                on
                  ? "border-brass bg-brass text-wood-950 shadow-[inset_0_1px_0_rgb(255_255_255/0.45)]"
                  : "border-brass/35 bg-wood-800/70 text-paper hover:border-brass"
              }`}
            >
              <span
                aria-hidden="true"
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 font-type text-sm ${
                  on ? "border-wood-950/70" : "border-brass/60 text-brass"
                }`}
              >
                {j.seal}
              </span>
              <span className="min-w-0">
                <span className="block font-display text-xl leading-tight">{j.title}</span>
                <span className={`block font-type text-xs ${on ? "text-wood-900" : "text-paper/60"}`}>
                  &ldquo;{j.motto}&rdquo;
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 font-type text-xs text-paper/60">{JUDGES[judge].blurb}</p>

      <h2 className="label mt-7 text-brass">The court speaks</h2>
      <div role="radiogroup" aria-label="Language" className="mt-3 flex flex-wrap gap-2">
        {LANG_CODES.map((code) => {
          const l = LANGUAGES[code];
          const on = code === lang;
          return (
            <button
              key={code}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={l.label}
              disabled={locked}
              onClick={() => setLang(code)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                on
                  ? "border-paper bg-paper text-ink"
                  : "border-paper/30 text-paper/85 hover:border-paper/70"
              }`}
            >
              {l.native}
            </button>
          );
        })}
      </div>

      <details className="mt-5 font-type text-xs text-paper/70">
        <summary className="cursor-pointer select-none hover:text-paper">
          Want a sharper verdict? Tell the court your monthly income (optional)
        </summary>
        <label className="mt-3 flex items-center gap-2">
          <span>₹</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            placeholder="50000"
            disabled={locked}
            value={monthlyIncome ?? ""}
            onChange={(e) => {
              const amount = Number(e.target.value);
              setMonthlyIncome(Number.isFinite(amount) && amount > 0 ? Math.round(amount) : null);
            }}
            className="w-32 border-b border-paper/40 bg-transparent px-1 py-1 text-sm text-paper placeholder:text-paper/30"
          />
          <span>a month</span>
        </label>
        <p className="mt-2 max-w-prose text-paper/50">
          It is saved only in this browser, and sent with your case so the jury can judge what you can
          afford and the court can say how many days of work the price costs.
        </p>
      </details>
    </section>
  );
}
