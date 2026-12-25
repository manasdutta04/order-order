"use client";

import Link from "next/link";
import { hearingTime, percent, rupees } from "@/lib/court/format";
import { useCourt, useNow } from "@/lib/court/store";
import type { CourtRecord } from "@/lib/court/store";
import { RULING } from "./CaseReport";
import { NewCaseLink } from "./SiteNav";

export function CasesList() {
  const { records } = useCourt();
  const now = useNow();
  if (now === null) return <main className="flex-1" />;

  const open = records.filter((r) => r.outcome === "pending");
  const waiting = open
    .filter((r) => r.hearingAt !== null && r.hearingAt > now)
    .sort((a, b) => (a.hearingAt ?? 0) - (b.hearingAt ?? 0));
  const due = open.filter((r) => r.hearingAt === null || r.hearingAt <= now);
  const closed = records.filter((r) => r.outcome !== "pending");

  return (
    <main className="wrap flex-1 py-12 md:py-20">
      <h1 className="display text-6xl md:text-8xl">Cases</h1>
      {records.length === 0 ? (
        <div className="mt-8 max-w-[44ch]">
          <p className="text-xl">
            Nothing has come before the court yet. Your verdicts, and the purchases you are waiting on, will be listed
            here.
          </p>
          <NewCaseLink className="btn btn-gold mt-8">Start your first case</NewCaseLink>
        </div>
      ) : (
        <div className="mt-12 space-y-16">
          <Group title="Needs your answer" rows={due} now={now} />
          <Group title="Waiting for a hearing" rows={waiting} now={now} />
          <Group title="Closed" rows={closed} now={now} />
        </div>
      )}
    </main>
  );
}

function status(r: CourtRecord, now: number): string {
  if (r.outcome === "dropped") return "Not bought";
  if (r.outcome === "bought") return "Bought";
  if (r.hearingAt !== null && r.hearingAt > now) return hearingTime(r.hearingAt);
  return "Did you buy it?";
}

function Group({ title, rows, now }: { title: string; rows: CourtRecord[]; now: number }) {
  if (rows.length === 0) return null;
  return (
    <section>
      <h2 className="title text-2xl">{title}</h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {rows.map((r) => (
          <li key={r.id}>
            <Link
              href={`/cases/${r.id}`}
              className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-0.5 pt-4 pb-3 hover:bg-mist md:grid-cols-[1fr_8rem_9rem_7rem_11rem]"
            >
              <span className="truncate text-xl font-semibold first-letter:uppercase">{r.facts.item}</span>
              <span className="text-right text-lg font-semibold tabular-nums">
                {r.facts.price === null ? "" : rupees(r.facts.price)}
              </span>
              <span className="flex items-baseline gap-2">
                <span aria-hidden="true" className={`size-3 rounded-full ${RULING[r.verdict.ruling].dot}`} />
                {RULING[r.verdict.ruling].title.replace(".", "")}
              </span>
              <span className="hidden text-mute tabular-nums md:block">{percent(r.jury.regret)} regret</span>
              <span className="text-right text-mute">{status(r, now)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
