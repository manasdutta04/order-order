"use client";

import { JUDGES, SAMPLE } from "@/lib/court/bench";
import { useCourt } from "@/lib/court/store";
import { hush, useVoice } from "@/lib/court/voice";
import { Ring } from "./Dial";
import { JudgePortrait } from "./JudgePortrait";
import { HearButton, JudgeTabs } from "./Pickers";

function useHeroVoice() {
  const { judge } = useCourt();
  const voice = useVoice();
  const line = SAMPLE[judge];
  return { judge, line, talking: voice.line === line && voice.status === "speaking" };
}

/** The judge who will hear you, standing over the reply box on phones and beside it on desktop. */
export function HeroPortrait({ className = "" }: { className?: string }) {
  const { judge, talking } = useHeroVoice();
  return (
    <div className={`relative mx-auto mt-3 w-[max(9rem,min(74vw,34svh,100svh-30rem))] self-end sm:w-[min(60vw,40svh)] lg:mt-0 lg:w-[min(100%,33rem,62svh)] ${className}`}>
      <Ring mode={talking ? "live" : "still"} className="absolute inset-x-[7%] top-0 w-[86%] text-ink" />
      <JudgePortrait key={judge} judge={judge} talking={talking} className="enter relative mx-auto block w-[88%] pt-[12%]" />
    </div>
  );
}

/** Their opening line, and the rest of the bench. Tap a face to swap judge and colours. */
export function HeroPanel({ className = "" }: { className?: string }) {
  const { judge, line } = useHeroVoice();
  return (
    <div className={`on-dark relative -mx-5 rounded-t-[2rem] bg-ink p-5 text-white sm:mx-0 ${className}`}>
      <div className="flex min-h-22 items-center justify-between gap-4 pb-4">
        <div>
          <p className="font-semibold text-accent">{JUDGES[judge].title}</p>
          <p lang="hi" className="spoken text-lg font-semibold">
            {line}
          </p>
        </div>
        <HearButton line={line} lang="hinglish" judge={judge} label="Hear" className="btn-gold !px-5" />
      </div>
      <JudgeTabs onPick={hush} />
    </div>
  );
}
