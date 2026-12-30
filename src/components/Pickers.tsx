"use client";

import { JUDGES, LANGUAGES, SAMPLE } from "@/lib/court/bench";
import { withKey } from "@/lib/court/key";
import { setJudge, setLang, useCourt } from "@/lib/court/store";
import { JUDGE_IDS, LANG_CODES } from "@/lib/court/types";
import type { JudgeId, LangCode } from "@/lib/court/types";
import { hush, say, unlockVoice, useVoice } from "@/lib/court/voice";
import { JudgePortrait } from "./JudgePortrait";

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

/** Six faces. The pressed one hears your case. */
export function JudgeTabs({ onPick }: { onPick?: () => void }) {
  const { judge } = useCourt();
  return (
    <div role="group" aria-label="Judge" className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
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
            className={`flex min-w-0 flex-col items-center gap-1.5 rounded-2xl px-1 pt-2 pb-1.5 text-sm leading-tight font-semibold transition-colors active:scale-95 ${
              on ? "bg-white text-ink" : "bg-white/8 text-white hover:bg-white/18"
            }`}
          >
            <JudgeFace judge={id} className="size-13" />
            <span className="sm:max-w-[7ch]">{JUDGES[id].title}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Head-and-collar crop in a circle. */
export function JudgeFace({ judge, className }: { judge: JudgeId; className: string }) {
  return (
    <span data-judge={judge} className={`block shrink-0 overflow-hidden rounded-full bg-accent ${className}`}>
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
          withKey(() => void say(line, lang, judge));
        }}
      >
        <VoiceBars on={speaking} />
        {speaking ? "Stop" : loading ? "Loading voice" : label}
      </button>
      {mine && voice.failed && (
        <span role="alert" className="font-semibold">
          {voice.failed}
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
          <article key={id} data-judge={id} className="flex w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-[1.75rem] bg-accent md:w-auto">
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
