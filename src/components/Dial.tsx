import type { ReactNode } from "react";

const TICKS = 60;
/** The dial is open at the bottom, like a speedometer. */
const SWEEP = 270;

function spoke(degrees: number, inner: number, outer: number) {
  const a = ((degrees - 90) * Math.PI) / 180;
  const at = (r: number) => [(100 + r * Math.cos(a)).toFixed(2), (100 + r * Math.sin(a)).toFixed(2)];
  const [x1, y1] = at(inner);
  const [x2, y2] = at(outer);
  return { x1, y1, x2, y2 };
}

/** Odds of regret as a ring of ticks. Drawn in the current text colour. */
export function Dial({ value, className = "", children }: { value: number; className?: string; children?: ReactNode }) {
  const lit = Math.round(Math.min(1, Math.max(0, value)) * TICKS);
  return (
    <div className={`relative aspect-square ${className}`}>
      <svg viewBox="0 0 200 200" aria-hidden="true" className="size-full" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round">
        {Array.from({ length: TICKS }, (_, i) => {
          const on = i < lit;
          return (
            <line
              key={i}
              {...spoke(-SWEEP / 2 + (SWEEP * i) / (TICKS - 1), on ? 76 : 84, 96)}
              opacity={on ? 1 : 0.22}
              className={on ? "tick-on" : undefined}
              style={on ? { animationDelay: `${200 + i * 14}ms` } : undefined}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">{children}</div>
    </div>
  );
}

/** The same ticks as a full circle, around a judge or while the jury is out. */
export function Ring({ mode = "still", className = "" }: { mode?: "still" | "live" | "search"; className?: string }) {
  const count = 72;
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      className={`${mode === "live" ? "ring-live" : mode === "search" ? "ring-search" : ""} ${className}`}
    >
      {Array.from({ length: count }, (_, i) => (
        <line
          key={i}
          {...spoke((360 * i) / count, i % 6 ? 90 : 85, 97)}
          className="tick"
          style={mode === "still" ? undefined : { animationDelay: `${mode === "search" ? (i / count) * 1.6 - 1.6 : -((i * 37) % 90) / 100}s` }}
        />
      ))}
    </svg>
  );
}

/** Small round dial for lists. */
export function MiniDial({ value, colour, label }: { value: number; colour: string; label: string }) {
  const round = 2 * Math.PI * 20;
  return (
    <span className="relative grid size-14 shrink-0 place-items-center">
      <svg viewBox="0 0 48 48" aria-hidden="true" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="5">
        <circle cx="24" cy="24" r="20" stroke="var(--ink)" strokeOpacity="0.1" />
        <circle cx="24" cy="24" r="20" stroke={colour} strokeLinecap="round" strokeDasharray={`${(value * round).toFixed(1)} ${round.toFixed(1)}`} />
      </svg>
      <span className="title pt-0.5 text-base tabular-nums">{label}</span>
    </span>
  );
}
