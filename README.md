# Order! Order!

> Before you place the order, your cart goes on trial.

**Order! Order!** is a voice-first courtroom for impulse purchases. You tell the court, in your own language, what you are about to buy. A desi judge cross-examines you, a jury gives the odds that you will regret it, and you get a verdict you can hear: buy it, skip it, or *agli tareekh* (come back after a cooling-off period).

Built for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon), **Resolution 03: Save More Money**.

Status: work in progress, being built during hackathon week (25 to 29 December 2026).

## How a trial works

1. **Bayan (statement).** Tap the seal and say what you want to buy, what it costs and why. Hinglish, Hindi, English, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil or Telugu. You can also type.
2. **Jirah (cross-examination).** The judge asks up to two short, pointed questions, out loud, in your language. Pick who presides: Justice Mummy, CA Uncle or Savage Dost.
3. **The jury.** The jury answers five questions about your case and returns a probability for each: will you regret it within 30 days, what kind of purchase it is (need, upgrade, want, impulse, show-off), how long it can wait, whether you can afford it, and whether you already own something that does the job.
4. **Faisla (verdict).** A small rule book turns those probabilities into a ruling, stamped on your case file:
   - **Ba-izzat bari**: acquitted, go buy it.
   - **Agli tareekh**: adjourned. The purchase goes on the cause list and comes up for hearing again later. Bigger purchases wait longer.
   - **Case dismissed**: skip it. The price is added to your savings.
5. **The judgment.** The judge explains the ruling in two or three sentences and reads it to you, along with what the price really costs: days of your work, and what the money could become if invested instead.

## Sarvam AI products used

| Product | Model | Where | What it does here |
| --- | --- | --- | --- |
| Saaras | `saaras:v4` | [`src/app/api/hear/route.ts`](src/app/api/hear/route.ts) | Speech to text in `codemix` mode, so "naye Jordans, 12 hazaar ke" comes out the way it was said |
| Sarvam 105B | `sarvam-105b-conversations`, `sarvam-105b` | [`src/app/api/examine/route.ts`](src/app/api/examine/route.ts), [`src/app/api/verdict/route.ts`](src/app/api/verdict/route.ts) | Extracts the facts of the case as JSON, asks the cross-examination questions, writes the judgment in the judge's persona |
| Sarvam Prism | `sarvam-prism` | [`src/lib/court/jury.ts`](src/lib/court/jury.ts) | The jury. One Decisions API call answers five typed questions with a probability for every option |
| Bulbul | `bulbul:v4-flash` | [`src/app/api/speak/route.ts`](src/app/api/speak/route.ts) | The judge's voice: a different persona voice per judge per language |

All Sarvam calls go through [`src/lib/sarvam.ts`](src/lib/sarvam.ts) using the official `sarvamai` SDK.

### Why Prism is the jury

Prism does not write text. It returns a probability for every option of every question, so the regret percentage on screen is the model's own number, not a figure an LLM made up in a sentence. The ruling is then decided by plain arithmetic in [`src/lib/court/verdict.ts`](src/lib/court/verdict.ts). Sarvam 105B only explains the ruling. It is told the ruling and cannot change it.

### The rule book

| If the jury finds | The court rules |
| --- | --- |
| A real need (50% or more), fairly urgent, affordable | Ba-izzat bari |
| Regret 30% or less, affordable 60% or more, not a duplicate | Ba-izzat bari |
| Regret 85% or more | Case dismissed |
| Regret 70% or more, and it strains your money or duplicates something you own | Case dismissed |
| Anything else | Agli tareekh |

Cooling-off period: 24 hours under ₹1,000, 48 hours under ₹10,000, 7 days under ₹50,000, 30 days above that.

## Run it locally

You need Node.js 20.9 or newer and a Sarvam API key from [Indus](https://indus.sarvam.ai/key-management).

```bash
git clone https://github.com/manasdutta04/order-order.git
cd order-order
npm install
cp .env.example .env.local
```

Open `.env.local`, set `SARVAM_API_KEY` to your key, then:

```bash
npm run dev
```

Open http://localhost:3000 and allow the microphone when asked.

Other commands: `npm run build` for a production build, `npm run lint` to lint.

## Project layout

```
src/
  app/
    page.tsx              The one page
    api/hear              Saaras v4: recording in, words out
    api/examine           Sarvam 105B: facts of the case and the next question
    api/verdict           Sarvam Prism, the rule book, then Sarvam 105B's judgment
    api/speak             Bulbul v4 Flash: words in, the judge's voice out
  components/             Courtroom, bench, jury box, stamp, cause list
  hooks/                  Microphone recording and voice playback
  lib/
    sarvam.ts             The Sarvam client, model IDs and error handling
    guard.ts              Rate limit and input validation
    court/                Judges, languages, voices, prompts, jury, rule book, local records
```

## Privacy

There is no account and no database. Your cases, your savings total and the optional monthly income are stored only in your browser's local storage. What you say or type is sent to Sarvam AI to be transcribed, judged and spoken, and is not stored by this app's server.

## A note on the numbers

The court is for fun and second thoughts. It is not financial advice. "If invested instead" assumes 12% a year for 10 years, which is an assumption, not a promise.

## Licence

[Apache 2.0](LICENSE)
