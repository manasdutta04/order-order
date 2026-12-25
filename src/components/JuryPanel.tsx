import { percent } from "@/lib/court/format";
import { PURCHASE_KINDS } from "@/lib/court/types";
import type { JuryFindings, PurchaseKind } from "@/lib/court/types";
import { Dial } from "./Dial";

export const KIND_LABEL: Record<PurchaseKind, string> = {
  need: "Need",
  upgrade: "Upgrade",
  want: "Want",
  impulse: "Impulse",
  status: "Showing off",
};

export function RegretDial({ regret, className }: { regret: number; className: string }) {
  return (
    <Dial value={regret} className={`[container-type:inline-size] ${className}`}>
      <span className="display block text-[34cqw] tabular-nums">{percent(regret)}</span>
      <span className="block text-[6.2cqw] leading-tight font-semibold">
        chance of regret
        <br />
        within 30 days
      </span>
    </Dial>
  );
}

/** Everything else Sarvam Prism returned, rounded to whole percents. */
export function JuryPanel({ jury }: { jury: JuryFindings }) {
  const kinds = [...PURCHASE_KINDS].sort((a, b) => jury.kindProbabilities[b] - jury.kindProbabilities[a]);
  const wait = jury.urgencyLabel.replace(/^It (can wait|is) /, "").replace(/^./, (c) => c.toUpperCase());
  return (
    <div className="grid gap-10 md:grid-cols-2 md:gap-16">
      <div>
        <h3 className="title text-2xl">What kind of purchase is this?</h3>
        <ul className="mt-5 space-y-3.5">
          {kinds.map((k, i) => (
            <li key={k} className={`grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3 text-lg ${i ? "text-mute" : "font-bold"}`}>
              <span className="pt-1">{KIND_LABEL[k]}</span>
              <span aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-ink/10">
                <span
                  className={`block h-full rounded-full ${i ? "bg-ink/35" : "bg-ink"}`}
                  style={{ width: `${Math.max(2, Math.round(jury.kindProbabilities[k] * 100))}%` }}
                />
              </span>
              <span className="pt-1 text-right tabular-nums">{percent(jury.kindProbabilities[k])}</span>
            </li>
          ))}
        </ul>
      </div>
      <dl className="divide-y divide-line self-center">
        <Row term="You already own one that works" value={percent(jury.duplicate)} />
        <Row term="You can comfortably afford it" value={percent(jury.affordable)} />
        <Row term="It can wait" value={wait} />
      </dl>
    </div>
  );
}

export function Row({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-6 py-4">
      <dt className="text-lg leading-snug">{term}</dt>
      <dd className="title text-right text-3xl tabular-nums">{value}</dd>
    </div>
  );
}
