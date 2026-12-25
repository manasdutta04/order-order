"use client";

import { JUDGES, LANGUAGES } from "@/lib/court/bench";
import { setJudge, setLang, useCourt } from "@/lib/court/store";
import { JUDGE_IDS, LANG_CODES } from "@/lib/court/types";
import type { JudgeId, LangCode } from "@/lib/court/types";
import { say, unlockVoice, useVoice } from "@/lib/court/voice";

export function LanguageSelect({ className = "" }: { className?: string }) {
  const { lang } = useCourt();
  return (
    <label className={`inline-flex items-center gap-2 font-semibold ${className}`}>
      <span className="pt-1">Language</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as LangCode)}
        className="h-11 rounded-lg border-[1.5px] border-current bg-transparent px-3 pt-1 font-semibold"
      >
        {LANG_CODES.map((code) => {
          const l = LANGUAGES[code];
          return (
            <option key={code} value={code} className="bg-white text-ink">
              {l.native === l.label ? l.label : `${l.native} (${l.label})`}
            </option>
          );
        })}
      </select>
    </label>
  );
}

export function JudgeSelect({ className = "" }: { className?: string }) {
  const { judge } = useCourt();
  return (
    <label className={`inline-flex items-center gap-2 font-semibold ${className}`}>
      <span className="pt-1">Judge</span>
      <select
        value={judge}
        onChange={(e) => setJudge(e.target.value as JudgeId)}
        className="h-11 rounded-lg border-[1.5px] border-current bg-transparent px-3 pt-1 font-semibold"
      >
        {JUDGE_IDS.map((id) => (
          <option key={id} value={id} className="bg-white text-ink">
            {JUDGES[id].title}
          </option>
        ))}
      </select>
    </label>
  );
}

/** What each judge says when you ask to hear them. */
const SAMPLE: Record<JudgeId, string> = {
  mummy: "बेटा, घर पे पहले से है ना? फिर नया क्यों चाहिए?",
  ca: "पहले यह बताओ, EMI कितने महीने की है? Resale value सोची है?",
  dost: "भाई, सच बोल। दो हफ्ते बाद यह अलमारी में पड़ा मिलेगा।",
};

/** Pick a judge, and hear them first. */
export function JudgeCards() {
  const { judge } = useCourt();
  const voice = useVoice();
  return (
    <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
      {JUDGE_IDS.map((id) => {
        const j = JUDGES[id];
        const on = id === judge;
        const mine = voice.line === SAMPLE[id];
        const speaking = mine && voice.status === "speaking";
        return (
          <article key={id} className={`flex flex-col p-6 transition-colors ${on ? "bg-marigold" : "bg-white"}`}>
            <h3 className="title text-3xl">{j.title}</h3>
            <p className="mt-2">{j.blurb}</p>
            <p lang="hi" className="spoken mt-6 mb-8 text-xl font-semibold">
              {SAMPLE[id]}
            </p>
            <div className="mt-auto flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-ink"
                disabled={mine && voice.status === "loading"}
                onClick={() => {
                  unlockVoice();
                  void say(SAMPLE[id], "hinglish", id);
                }}
              >
                <VoiceBars on={speaking} />
                {mine && voice.status === "loading" ? "Clearing throat" : "Hear"}
              </button>
              <button type="button" aria-pressed={on} className="btn btn-line" onClick={() => setJudge(id)}>
                {on ? "Your judge" : "Choose"}
              </button>
            </div>
            {mine && voice.failed && (
              <p role="alert" className="mt-3 text-sm font-semibold">
                The voice did not load. Try again.
              </p>
            )}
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
