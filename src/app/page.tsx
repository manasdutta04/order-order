import { JuryPanel } from "@/components/JuryPanel";
import { JudgeCards } from "@/components/Pickers";
import { NewCaseLink } from "@/components/SiteNav";
import { StartCase } from "@/components/StartCase";
import { LANGUAGES } from "@/lib/court/bench";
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

const RULES = [
  { colour: "bg-buy", ruling: "Buy it", when: "A real need you can afford, or a purchase you are unlikely to regret." },
  { colour: "bg-wait", ruling: "Wait", when: "Anything in between. 24 hours for small things, up to 30 days for big ones." },
  { colour: "bg-skip", ruling: "Skip it", when: "Regret is 85% or more, or 70% when it also strains your money or repeats something you own." },
];

export default function Home() {
  return (
    <main className="flex-1">
      <section className="bg-marigold">
        <div className="wrap grid gap-10 pt-10 pb-16 md:pt-16 lg:grid-cols-[1.35fr_1fr] lg:gap-12 lg:pb-24">
          <div>
            <h1 className="display text-[clamp(3.5rem,8vw,6.5rem)]">Put your cart on trial.</h1>
            <p className="mt-7 max-w-[34ch] text-xl md:text-2xl md:leading-snug">
              Say what you want to buy. A judge questions you out loud, shows your odds of regret, and rules: buy it,
              wait, or skip it.
            </p>
          </div>
          <div className="lg:pt-3">
            <StartCase />
          </div>
        </div>
      </section>

      <section className="wrap py-20 md:py-28">
        <div className="max-w-3xl">
          <h2 className="display text-5xl md:text-6xl">One real case</h2>
          <p className="mt-5 text-xl">{REAL_CASE.item}</p>
          <blockquote lang="hi" className="spoken mt-6 text-2xl font-semibold">
            {REAL_CASE.judgment}
          </blockquote>
          <p className="mt-4 text-mute">Justice Mummy. Ruling: wait 7 days.</p>
        </div>
        <div className="mt-14">
          <JuryPanel jury={REAL_CASE.jury} />
        </div>
      </section>

      <section className="bg-mist py-20 md:py-28">
        <div className="wrap">
          <h2 className="display text-5xl md:text-6xl">Choose who judges you</h2>
          <div className="mt-10">
            <JudgeCards />
          </div>
        </div>
      </section>

      <section className="wrap grid gap-12 py-20 md:py-28 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div>
          <h2 className="display text-5xl md:text-6xl">The judge can’t cheat</h2>
          <p className="mt-6 max-w-[46ch] text-lg">
            Sarvam Prism returns a probability for each question about your purchase. Fixed rules turn those numbers into
            a ruling. The judge only gets to explain it, and has no way to change it.
          </p>
        </div>
        <dl className="divide-y divide-line border-y border-line">
          {RULES.map((r) => (
            <div key={r.ruling} className="grid grid-cols-[1.25rem_1fr] gap-x-4 py-6 sm:grid-cols-[1.25rem_8rem_1fr]">
              <span aria-hidden="true" className={`mt-1 size-5 rounded-full ${r.colour}`} />
              <dt className="title text-2xl">{r.ruling}</dt>
              <dd className="col-start-2 mt-1 sm:col-start-3 sm:mt-0">{r.when}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="on-dark bg-ink py-20 text-white md:py-28">
        <div className="wrap">
          <h2 className="display text-5xl md:text-6xl">Argue in your own language</h2>
          <ul className="spoken mt-10 flex flex-wrap gap-x-7 gap-y-2 text-3xl font-semibold text-marigold md:text-5xl">
            {Object.values(LANGUAGES).map((l) => (
              <li key={l.code} lang={l.code === "hinglish" ? "en" : l.code}>
                {l.native}
              </li>
            ))}
          </ul>
          <NewCaseLink className="btn btn-gold mt-12">Start a case</NewCaseLink>
        </div>
      </section>

      <footer className="wrap flex flex-col gap-2 py-8 text-sm text-mute md:flex-row md:justify-between md:gap-10">
        <p>Runs on Sarvam Prism, Sarvam 105B, Saaras v4 and Bulbul.</p>
        <p>Your cases stay in this browser. This is not financial advice.</p>
      </footer>
    </main>
  );
}
