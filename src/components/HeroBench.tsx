"use client";

import { SAMPLE } from "@/lib/court/bench";
import { useCourt } from "@/lib/court/store";
import { hush, useVoice } from "@/lib/court/voice";
import { Ring } from "./Dial";
import { JudgePortrait } from "./JudgePortrait";
import { HearButton, JudgeTabs } from "./Pickers";

/** The judge who will hear you, live on the landing page. Tap another to swap them. */
export function HeroBench() {
  const { judge } = useCourt();
  const voice = useVoice();
  const line = SAMPLE[judge];
  const talking = voice.line === line && voice.status === "speaking";

  return (
    <div className="relative mx-auto flex w-full max-w-[34rem] flex-col">
      <div className="relative">
        <Ring mode={talking ? "live" : "still"} className="absolute inset-x-[7%] top-0 w-[86%] text-ink" />
        <JudgePortrait key={judge} judge={judge} talking={talking} className="enter relative mx-auto block w-[88%] pt-[13%]" />
      </div>
      <div className="on-dark relative -mt-3 rounded-t-[2rem] bg-ink p-4 text-white sm:p-5">
        <div className="flex min-h-24 items-center justify-between gap-4 px-1 pb-4">
          <p lang="hi" className="spoken text-lg font-semibold sm:text-xl">
            {line}
          </p>
          <HearButton line={line} lang="hinglish" judge={judge} label="Hear" className="btn-gold !px-5" />
        </div>
        <JudgeTabs onPick={hush} />
      </div>
    </div>
  );
}
