"use client";

import { LANGUAGES, THE_QUESTION } from "@/lib/court/bench";
import { setLang, useCourt } from "@/lib/court/store";
import { LANG_CODES } from "@/lib/court/types";
import type { LangCode } from "@/lib/court/types";
import { hush } from "@/lib/court/voice";
import { HearButton } from "./Pickers";

const htmlLang = (code: LangCode) => (code === "hinglish" ? "hi" : code === "od-IN" ? "or" : code);

/** Tap a language and the question changes with it. It becomes your trial language too. */
export function Tongues() {
  const { lang, judge } = useCourt();
  return (
    <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-20">
      <div>
        <p
          key={lang}
          lang={htmlLang(lang)}
          aria-live="polite"
          className="enter flex min-h-[2.5em] items-end text-[clamp(2.75rem,7vw,5.5rem)] leading-[1.2] font-bold text-marigold"
        >
          {THE_QUESTION[lang]}
        </p>
        <div className="mt-8">
          <HearButton line={THE_QUESTION[lang]} lang={lang} judge={judge} label="Hear it asked" className="btn-gold" />
        </div>
      </div>
      <LanguageGrid dark />
    </div>
  );
}

export function LanguageGrid({ dark = false }: { dark?: boolean }) {
  const { lang } = useCourt();
  const off = dark ? "bg-white/10 hover:bg-white/20" : "bg-mist hover:bg-line";
  const on = dark ? "bg-white text-ink" : "bg-ink text-white";
  return (
    <div role="group" aria-label="Language" className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3">
      {LANG_CODES.map((code) => (
        <button
          key={code}
          type="button"
          lang={htmlLang(code)}
          title={LANGUAGES[code].label}
          aria-label={LANGUAGES[code].label}
          aria-pressed={code === lang}
          onClick={() => {
            hush();
            setLang(code);
          }}
          className={`h-14 rounded-2xl pt-0.5 text-lg font-semibold transition-colors active:scale-95 ${code === lang ? on : off}`}
        >
          {LANGUAGES[code].native}
        </button>
      ))}
    </div>
  );
}
