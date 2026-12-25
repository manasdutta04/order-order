import { HeroPanel, HeroPortrait } from "@/components/HeroBench";
import { MicIcon } from "@/components/Icons";
import { JudgePortrait } from "@/components/JudgePortrait";
import { JuryPanel, RegretDial } from "@/components/JuryPanel";
import { JudgeFace } from "@/components/Pickers";
import { RuleBook } from "@/components/RuleBook";
import { NewCaseLink } from "@/components/SiteNav";
import { StartCase } from "@/components/StartCase";
import { Tongues } from "@/components/Tongues";
import { JUDGE_IDS } from "@/lib/court/types";
import type { JuryFindings } from "@/lib/court/types";

/** Output of a real run of the app on 25 December 2026. Nothing here is made up. */
const REAL_CASE = {
  item: "Jordans, ₹12,000, bought on EMI because a sale is on. Two pairs at home already.",
  judgment:
    "बेटा, तुम्हारे पास पहले से ही दो जोड़ी जूते हैं, और अब क्रेडिट card से इन limited edition Jordans पर 12 हज़ार रुपये खर्च करना, जबकि 54% chance है कि तुम्हें 30 दिनों में पछतावा होगा।",
  jury: {
    regret: 0.535,
    affordable: 0.706,
    duplicate: 0.934,
    kind: "impulse",
    kindProbabilities: { need: 0.008, upgrade: 0.042, want: 0.293, impulse: 0.566, status: 0.091 },
    urgency: 1.02,
    urgencyLabel: "It can wait a few months",
  } satisfies JuryFindings,
};

export default function Home() {
  return (
    <main className="flex-1">
      <section className="overflow-hidden bg-accent">
        {/* Phone: headline, judge, reply box, then the bench. Desktop: words left, judge right. */}
        <div className="wrap grid grid-cols-1 pt-4 lg:min-h-[min(calc(100dvh-4rem),58rem)] lg:grid-cols-[1.12fr_1fr] lg:grid-rows-[auto_1fr_auto] lg:gap-x-16 lg:pt-0">
          <div className="enter lg:self-end lg:pt-[max(2.5rem,11svh)]">
            <h1 className="display text-[min(22.5vw,11.5rem)] lg:text-[min(10.6vw,9.6rem)]">
              <span className="block whitespace-nowrap">Put your</span>
              <span className="block whitespace-nowrap">cart on trial.</span>
            </h1>
            <p className="mt-4 max-w-[38ch] text-lg leading-snug md:text-2xl md:leading-snug lg:mt-6">
              Say what you want to buy. A judge questions you out loud, then rules: buy it, wait, or skip it.
            </p>
          </div>
          <HeroPortrait className="lg:col-start-2 lg:row-span-2 lg:row-start-1" />
          <div className="relative -mt-6 min-w-0 lg:row-span-2 lg:mt-8 lg:pb-12">
            <StartCase />
          </div>
          <HeroPanel className="mt-7 lg:col-start-2 lg:row-start-3 lg:mt-0" />
        </div>
      </section>

      <section className="wrap py-20 md:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <RegretDial regret={REAL_CASE.jury.regret} className="mx-auto w-full max-w-[26rem]" />
          <div>
            <h2 className="display text-6xl md:text-7xl">One real case</h2>
            <p className="mt-4 text-xl">{REAL_CASE.item}</p>
            <blockquote lang="hi" className="spoken mt-7 text-2xl font-semibold">
              {REAL_CASE.judgment}
            </blockquote>
            <div className="mt-6 flex items-center gap-3">
              <JudgeFace judge="mummy" className="size-14" />
              <p className="leading-snug">
                <span className="block font-bold">Justice Mummy</span>
                Ruling: wait 7 days
              </p>
            </div>
          </div>
        </div>
        <div className="mt-16 border-t border-line pt-12 md:mt-20 md:pt-16">
          <JuryPanel jury={REAL_CASE.jury} />
        </div>
      </section>

      <section className="bg-mist py-20 md:py-28">
        <div className="wrap">
          <div className="mb-10 grid gap-5 md:mb-14 lg:grid-cols-2 lg:items-end lg:gap-20">
            <h2 className="display text-6xl md:text-8xl">The judge can’t cheat</h2>
            <p className="max-w-[50ch] text-lg">
              Sarvam Prism gives the odds. Fixed rules turn them into a ruling, and the judge can only explain it. These
              are the real rules, so move things and see what you’d get.
            </p>
          </div>
          <RuleBook />
        </div>
      </section>

      <section className="on-dark bg-ink py-20 text-white md:py-28">
        <div className="wrap">
          <h2 className="display text-6xl md:text-8xl">Argue in your own language</h2>
          <div className="mt-10 md:mt-14">
            <Tongues />
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-accent">
        <div className="wrap flex flex-col items-start gap-7 pt-20 md:flex-row md:items-end md:justify-between md:pt-28">
          <h2 className="display max-w-[8ch] text-[min(21vw,10rem)] lg:text-[10rem]">So, what’s in the cart?</h2>
          <NewCaseLink className="btn btn-ink !min-h-16 !px-9 text-xl md:mb-4">
            <MicIcon size={24} />
            Start a case
          </NewCaseLink>
        </div>
        {/* The full bench, standing behind the footer */}
        <div aria-hidden="true" className="mx-auto mt-10 -mb-px flex max-w-[88rem] items-end justify-center md:mt-14">
          {JUDGE_IDS.map((id) => (
            <JudgePortrait key={id} judge={id} className="-mx-[3.5%] w-[34%] min-w-0 shrink-0 max-md:nth-[n+4]:hidden md:-mx-[1.4%] md:w-[19%]" />
          ))}
        </div>
      </section>
    </main>
  );
}
