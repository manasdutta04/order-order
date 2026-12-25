"use client";

import { JUDGES, LANGUAGES, SAMPLE } from "@/lib/court/bench";
import { setJudge, setLang, useCourt } from "@/lib/court/store";
import { JUDGE_IDS, LANG_CODES } from "@/lib/court/types";
import type { JudgeId, LangCode } from "@/lib/court/types";
import { hush, say, unlockVoice, useVoice } from "@/lib/court/voice";
import { JudgePortrait } from "./JudgePortrait";

/** Colour behind each judge. */
export const BACKDROP: Record<JudgeId, string> = {
  mummy: "bg-[#ffd98a]",
  ca: "bg-[#c4dbe0]",
  dost: "bg-[#d5d2f5]",
};

export function LanguageSelect({ compact = false }: { compact?: boolean }) {
  const { lang } = useCourt();
  return (
    <label className="relative inline-flex min-w-0 items-center">
      <span className="sr-only">Language</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as LangCode)}
        className={`h-12 max-w-full appearance-none rounded-full pt-0.5 pr-9 pl-4 font-semibold text-ellipsis transition-colors ${
          compact ? "bg-mist hover:bg-line" : "bg-white/12 hover:bg-white/20"
        }`}
      >
        {LANG_CODES.map((code) => (
          <option key={code} value={code} className="bg-white text-ink">
            {LANGUAGES[code].native}
          </option>
        ))}
      </select>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="pointer-events-none absolute right-4">
        <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}

/** Three faces in a row. The pressed one hears your case. */
export function JudgeTabs({ onPick }: { onPick?: () => void }) {
  const { judge } = useCourt();
  return (
    <div role="group" aria-label="Judge" className="grid grid-cols-3 gap-2">
      {JUDGE_IDS.map((id) => {
        const on = id === judge;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            onClick={() => {
              setJudge(id);
              onPick?.();
            }}
            className={`flex min-w-0 flex-col items-center gap-2 rounded-3xl p-2 pb-2.5 text-[0.9375rem] leading-tight font-semibold transition-colors sm:flex-row sm:rounded-full sm:p-1.5 sm:pr-4 ${
              on ? "bg-white text-ink" : "bg-white/12 text-white hover:bg-white/22"
            }`}
          >
            <JudgeFace judge={id} className="size-12" />
            <span className="sm:pt-0.5 sm:text-left">{JUDGES[id].title}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Head-and-collar crop in a circle. */
export function JudgeFace({ judge, className }: { judge: JudgeId; className: string }) {
  return (
    <span className={`block shrink-0 overflow-hidden rounded-full ${BACKDROP[judge]} ${className}`}>
      <JudgePortrait judge={judge} className="mt-[2%] w-full scale-110" />
    </span>
  );
}

/** Plays a line, or stops it if it is the one playing. */
export function HearButton({
  line,
  lang,
  judge,
  label,
  className = "btn-ink",
}: {
  line: string;
  lang: LangCode;
  judge: JudgeId;
  label: string;
  className?: string;
}) {
  const voice = useVoice();
  const mine = voice.line === line;
  const speaking = mine && voice.status === "speaking";
  const loading = mine && voice.status === "loading";
  return (
    <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-2">
      <button
        type="button"
        className={`btn ${className}`}
        disabled={loading}
        onClick={() => {
          if (speaking) return hush();
          unlockVoice();
          void say(line, lang, judge);
        }}
      >
        <VoiceBars on={speaking} />
        {speaking ? "Stop" : loading ? "Loading voice" : label}
      </button>
      {mine && voice.failed && (
        <span role="alert" className="font-semibold">
          The voice did not play. Try again.
        </span>
      )}
    </span>
  );
}

/** Pick a judge, and hear them first. */
export function JudgeCards() {
  const { judge } = useCourt();
  const voice = useVoice();
  return (
    <div className="no-bar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:px-0">
      {JUDGE_IDS.map((id) => {
        const j = JUDGES[id];
        const on = id === judge;
        const talking = voice.line === SAMPLE[id] && voice.status === "speaking";
        return (
          <article key={id} className={`flex w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-[1.75rem] md:w-auto ${BACKDROP[id]}`}>
            <JudgePortrait judge={id} talking={talking} className="mx-auto mt-6 -mb-1 w-[78%]" />
            <div className="flex grow flex-col bg-ink p-6 text-white on-dark">
              <h3 className="title text-3xl">{j.title}</h3>
              <p className="mt-1.5 text-white/75">{j.blurb}</p>
              <p lang="hi" className="spoken mt-5 mb-6 text-xl font-semibold">
                {SAMPLE[id]}
              </p>
              <div className="mt-auto flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={on}
                  className={`btn ${on ? "btn-gold" : "bg-white text-ink hover:bg-mist"}`}
                  onClick={() => setJudge(id)}
                >
                  {on ? "Your judge" : "Choose"}
                </button>
                <HearButton line={SAMPLE[id]} lang="hinglish" judge={id} label="Hear" className="bg-white/12 hover:bg-white/22" />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function VoiceBars({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className={`voice-bars -mt-1 ${on ? "on" : ""}`}>
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
