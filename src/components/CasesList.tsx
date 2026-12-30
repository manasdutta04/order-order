"use client";

import Link from "next/link";
import { hearingTime, percent, rupees } from "@/lib/court/format";
import { useCourt, useNow } from "@/lib/court/store";
import type { CourtRecord } from "@/lib/court/store";
import { MiniDial } from "./Dial";
import { JudgePortrait } from "./JudgePortrait";
import { RULING } from "./ruling";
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
    <main className="wrap flex-1 py-9 md:py-16">
      <h1 className="display text-7xl md:text-9xl">Cases</h1>
      {records.length === 0 ? (
        <div className="mt-6 max-w-[44ch]">
          <JudgePortrait judge="ca" className="mb-6 w-56" />
          <p className="text-xl">
            Nothing has come before the court yet. Your verdicts, and the purchases you are waiting on, will be listed
            here.
          </p>
          <NewCaseLink className="btn btn-gold mt-8">Start your first case</NewCaseLink>
        </div>
      ) : (
        <div className="mt-9 space-y-12 md:mt-12">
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
      <h2 className="title text-2xl">
        {title} <span className="text-mute tabular-nums">{rows.length}</span>
      </h2>
      <ul className="mt-2 divide-y divide-line">
        {rows.map((r) => (
          <li key={r.id}>
            <Link
              href={`/cases/verdict?id=${r.id}`}
              className="-mx-3 flex items-center gap-4 rounded-2xl px-3 py-4 transition-colors hover:bg-mist active:bg-mist md:gap-6"
            >
              <MiniDial value={r.jury.regret} colour={RULING[r.verdict.ruling].hex} label={percent(r.jury.regret)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate pt-1 text-xl leading-tight font-semibold first-letter:uppercase">{r.facts.item}</span>
                <span className="block truncate text-mute">
                  {RULING[r.verdict.ruling].title.replace(".", "")} · {status(r, now)}
                </span>
              </span>
              <span className="title shrink-0 text-2xl tabular-nums md:text-3xl">{r.facts.price === null ? "" : rupees(r.facts.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
