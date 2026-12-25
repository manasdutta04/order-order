import { percent } from "@/lib/court/format";
import { PURCHASE_KINDS } from "@/lib/court/types";
import type { JuryFindings, PurchaseKind } from "@/lib/court/types";

export const KIND_LABEL: Record<PurchaseKind, string> = {
  need: "Need",
  upgrade: "Upgrade",
  want: "Want",
  impulse: "Impulse",
  status: "Showing off",
};

/** The probabilities Sarvam Prism returned, unrounded beyond whole percents. */
export function JuryPanel({ jury }: { jury: JuryFindings }) {
  const kinds = [...PURCHASE_KINDS].sort((a, b) => jury.kindProbabilities[b] - jury.kindProbabilities[a]);
  return (
    <div className="grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
      <div>
        <p className="display text-[clamp(6rem,17vw,11rem)] tabular-nums">{percent(jury.regret)}</p>
        <p className="mt-1 text-xl font-semibold">chance of regret within 30 days</p>
        <Meter value={jury.regret} className="mt-5 h-3" />
      </div>
      <div className="space-y-8">
        <div>
          <h3 className="font-semibold">What kind of purchase is this?</h3>
          <ul className="mt-3 space-y-2.5">
            {kinds.map((k, i) => (
              <li key={k} className={`grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3 ${i ? "text-mute" : "font-bold"}`}>
                <span className="pt-1">{KIND_LABEL[k]}</span>
                <Meter value={jury.kindProbabilities[k]} className="h-2" faint={i > 0} />
                <span className="pt-1 text-right tabular-nums">{percent(jury.kindProbabilities[k])}</span>
              </li>
            ))}
          </ul>
        </div>
        <dl className="divide-y divide-line border-y border-line">
          <Row term="You already own one that works" value={percent(jury.duplicate)} />
          <Row term="You can comfortably afford it" value={percent(jury.affordable)} />
          <Row term="How long it can wait" value={jury.urgencyLabel.replace(/^It (can wait|is) /, "").replace(/^./, (c) => c.toUpperCase())} />
        </dl>
      </div>
    </div>
  );
}

function Meter({ value, className, faint }: { value: number; className: string; faint?: boolean }) {
  return (
    <span aria-hidden="true" className={`block overflow-hidden rounded-full bg-ink/10 ${className}`}>
      <span
        className={`block h-full rounded-full ${faint ? "bg-ink/40" : "bg-ink"}`}
        style={{ width: `${Math.max(1, Math.round(value * 100))}%` }}
      />
    </span>
  );
}

function Row({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 pt-3 pb-2">
      <dt>{term}</dt>
      <dd className="text-right font-bold tabular-nums">{value}</dd>
    </div>
  );
}
