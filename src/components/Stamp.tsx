import type { Ruling } from "@/lib/court/types";

const STAMPS: Record<Ruling, { title: string; sub: string; ink: string }> = {
  buy: { title: "Ba-izzat bari", sub: "Acquitted. Go buy it.", ink: "text-seal" },
  wait: { title: "Agli tareekh", sub: "Adjourned", ink: "text-adjourn" },
  skip: { title: "Case dismissed", sub: "Mukadma kharij", ink: "text-stamp" },
};

/** The verdict, slammed onto the case file as a rubber stamp. */
export function Stamp({ ruling, detail }: { ruling: Ruling; detail?: string }) {
  const stamp = STAMPS[ruling];
  const sub = detail ?? stamp.sub;
  return (
    <div className={`stamp stamp-slam ${stamp.ink}`} role="img" aria-label={`Verdict: ${stamp.title}. ${sub}`}>
      <span className="block text-3xl sm:text-5xl">{stamp.title}</span>
      <span className="mt-1.5 block font-type text-[0.7rem] tracking-[0.18em] sm:text-xs">{sub}</span>
    </div>
  );
}
