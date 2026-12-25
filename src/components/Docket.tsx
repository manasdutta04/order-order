"use client";

import { hearingTime, rupees } from "@/lib/court/format";
import { closeRecord } from "@/lib/court/store";
import type { CourtRecord } from "@/lib/court/store";

/**
 * The cause list: adjourned cases waiting for their next hearing,
 * and the last few cases the court closed.
 */
export function Docket({ records, now }: { records: CourtRecord[]; now: number | null }) {
  if (records.length === 0) return null;

  const pending = records.filter((r) => r.outcome === "pending");
  const closed = records.filter((r) => r.outcome !== "pending").slice(0, 6);

  return (
    <section aria-label="Cause list" className="mt-14">
      <h2 className="font-display text-4xl text-paper">Agli tareekh</h2>
      <p className="font-type text-xs tracking-widest text-brass uppercase">
        The cause list: purchases waiting for their next hearing
      </p>

      {pending.length === 0 ? (
        <p className="mt-4 font-type text-sm text-paper/60">Nothing is waiting for a hearing.</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {pending.map((record) => (
            <PendingCase
              key={record.id}
              record={record}
              due={now !== null && record.hearingAt !== null && now >= record.hearingAt}
            />
          ))}
        </ul>
      )}

      {closed.length > 0 && (
        <>
          <h3 className="label mt-9 text-brass">Recently closed</h3>
          <ul className="mt-3 divide-y divide-paper/10 border-y border-paper/10">
            {closed.map((record) => (
              <li key={record.id} className="flex items-baseline justify-between gap-4 py-2.5 font-type text-sm">
                <span className="min-w-0 truncate text-paper/90">
                  {record.facts.item}
                  {record.facts.price !== null && (
                    <span className="text-paper/50"> · {rupees(record.facts.price)}</span>
                  )}
                </span>
                {record.outcome === "dropped" ? (
                  <span className="shrink-0 text-[#7fd1ae]">
                    {record.facts.price !== null ? `saved ${rupees(record.facts.price)}` : "not bought"}
                  </span>
                ) : (
                  <span className="shrink-0 text-paper/50">bought</span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function PendingCase({ record, due }: { record: CourtRecord; due: boolean }) {
  const { facts } = record;
  return (
    <li className="paper px-5 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-display text-2xl leading-tight">
          {facts.item}
          {facts.price !== null && <span className="text-ink-soft"> · {rupees(facts.price)}</span>}
        </p>
        <p className={`font-type text-xs tracking-wider uppercase ${due ? "text-stamp" : "text-adjourn"}`}>
          {due
            ? "Hearing due today"
            : record.hearingAt !== null
              ? `Next hearing ${hearingTime(record.hearingAt)}`
              : "Adjourned"}
        </p>
      </div>
      <p className="mt-1 font-type text-sm text-ink-soft">
        {due
          ? "The wait is over. Do you still want it?"
          : "No buying until the hearing. If the urge passes first, drop the case."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => closeRecord(record.id, "dropped")}
          className="border-2 border-seal bg-seal px-3 py-1.5 font-type text-xs tracking-wider text-paper uppercase transition-opacity hover:opacity-85"
        >
          I don&apos;t want it{facts.price !== null ? `: save ${rupees(facts.price)}` : ""}
        </button>
        <button
          type="button"
          onClick={() => closeRecord(record.id, "bought")}
          className="border-2 border-ink/50 px-3 py-1.5 font-type text-xs tracking-wider text-ink uppercase transition-colors hover:border-ink"
        >
          I bought it
        </button>
      </div>
    </li>
  );
}
