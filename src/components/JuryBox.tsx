import type { CSSProperties } from "react";
import { percent } from "@/lib/court/format";
import { PURCHASE_KINDS } from "@/lib/court/types";
import type { JuryFindings, PurchaseKind } from "@/lib/court/types";

const KIND_LABEL: Record<PurchaseKind, string> = {
  need: "Need",
  upgrade: "Upgrade",
  want: "Want",
  impulse: "Impulse",
  status: "Show-off",
};

const URGENCY_SHORT = ["Can wait a year", "Can wait months", "Can wait weeks", "Needed this week", "Needed today"];

/** The jury's findings: probabilities from Sarvam Prism, shown as they came back. */
export function JuryBox({ jury }: { jury: JuryFindings }) {
  const regret = Math.round(jury.regret * 100);
  const dialColor =
    regret >= 70 ? "var(--color-stamp)" : regret >= 40 ? "var(--color-brass-dark)" : "var(--color-seal)";

  return (
    <section aria-label="What the jury found" className="rise">
      <h3 className="label">
        The jury finds <span className="tracking-normal normal-case">(Sarvam Prism)</span>
      </h3>

      <div className="mt-4 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="flex flex-col items-center">
          <div
            className="dial"
            style={{ "--p": regret, "--dial-color": dialColor } as CSSProperties}
            role="img"
            aria-label={`${regret} percent chance you regret this within 30 days`}
          >
            <span className="font-display text-4xl">{regret}%</span>
          </div>
          <p className="mt-2 max-w-44 text-center font-type text-xs text-ink-soft">
            chance you regret this within 30 days
          </p>
        </div>

        <div>
          <ul className="space-y-1.5" aria-label="Kind of purchase">
            {PURCHASE_KINDS.map((kind) => {
              const p = jury.kindProbabilities[kind];
              const top = kind === jury.kind;
              return (
                <li key={kind} className="grid grid-cols-[5.25rem_1fr_2.75rem] items-center gap-2 font-type text-xs">
                  <span className={top ? "font-bold text-ink" : "text-ink-soft"}>{KIND_LABEL[kind]}</span>
                  <span className="h-2.5 bg-ink/10" aria-hidden="true">
                    <span
                      className={`block h-full ${top ? "bg-ink" : "bg-ink/35"}`}
                      style={{ width: `${Math.round(p * 100)}%` }}
                    />
                  </span>
                  <span className={`text-right tabular-nums ${top ? "font-bold" : "text-ink-soft"}`}>
                    {percent(p)}
                  </span>
                </li>
              );
            })}
          </ul>

          <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-dashed border-ink/30 pt-3 text-center">
            <Finding term="Urgency" value={URGENCY_SHORT[Math.round(jury.urgency)] ?? jury.urgencyLabel} small />
            <Finding term="Can afford it" value={percent(jury.affordable)} />
            <Finding term="Already own one" value={percent(jury.duplicate)} />
          </dl>
        </div>
      </div>
    </section>
  );
}

function Finding({ term, value, small }: { term: string; value: string; small?: boolean }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="mt-1 font-type text-[0.65rem] tracking-wider text-ink-soft uppercase">{term}</dt>
      <dd className={`font-display leading-tight ${small ? "text-base" : "text-2xl"}`}>{value}</dd>
    </div>
  );
}
