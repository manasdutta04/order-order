# Order! Order!

> Before you place the order, your cart goes on trial.

**Order! Order!** is a voice-first courtroom for impulse purchases. You tell the court, in your own language, what you are about to buy. A desi judge cross-examines you, a jury gives the odds that you will regret it, and you get a verdict you can hear: buy it, skip it, or *agli tareekh* (come back after a cooling-off period).

Built for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon), **Resolution 03: Save More Money**.

It runs on your own Sarvam key: paste it once in the app and every trial uses your credits. See [Your Sarvam key](#your-sarvam-key).

## How a trial works

1. **Say it.** Tell the court what you want to buy, what it costs and why, by voice or by typing, in Hinglish, Hindi, English, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil or Telugu.
2. **Get questioned.** The judge asks up to two pointed questions out loud. Six judges sit on the bench: Justice Mummy, CA Uncle, Savage Dost, Dadi Ji, Padosi Aunty and Filmy Vakil. Each has their own voice, and the whole app takes on the colours of the one you pick.
3. **The jury.** Sarvam Prism answers five questions about the purchase with a probability for each: regret within 30 days, what kind of purchase it is, how long it can wait, whether you can afford it, and whether you already own one that works.
4. **The verdict.** A fixed rule book turns those numbers into a ruling: **Buy it**, **Not today** (agli tareekh: wait 24 hours to 30 days, depending on the price) or **Skip it**. The judge explains it in your language and reads it to you.
5. **What you did.** Mark whether you bought it. Only money you say you did not spend counts as saved.

## Pages

| Page | What it is for |
| --- | --- |
| `/` | Start a case straight away, see a real one, hear the judges |
| `/trial` | The hearing: questions, answers and the case file filling in |
| `/cases/[id]` | The verdict, the jury's numbers, the reasons, and an image to share |
| `/cases` | Cases that need an answer, are waiting for a hearing, or are closed |
| `/savings` | Money not spent, how often you follow the ruling, and what tempts you |
| `/settings` | Your Sarvam key, judge, language, optional income, and deleting your data |

## Sarvam AI products used

| Product | Model | Where | What it does here |
| --- | --- | --- | --- |
| Saaras | `saaras:v4` | [`src/app/api/hear/route.ts`](src/app/api/hear/route.ts) | Speech to text in `codemix` mode, so "naye Jordans, 12 hazaar ke" comes out the way it was said |
| Sarvam 105B | `sarvam-105b-conversations` | [`src/app/api/examine/route.ts`](src/app/api/examine/route.ts), [`src/app/api/verdict/route.ts`](src/app/api/verdict/route.ts) | Extracts the facts of the case as JSON, asks the cross-examination questions, writes the judgment in the judge's persona |
| Sarvam Prism | `sarvam-prism` | [`src/lib/court/jury.ts`](src/lib/court/jury.ts) | The jury. One Decisions API call answers five typed questions with a probability for every option |
| Bulbul | `bulbul:v4-flash`, with `bulbul:v3` where v4 Flash has no fitting voice | [`src/app/api/speak/route.ts`](src/app/api/speak/route.ts) | The judge's voice: a persona voice for every judge in every language |

All Sarvam calls go through [`src/lib/sarvam.ts`](src/lib/sarvam.ts) using the official `sarvamai` SDK.

### Why Prism is the jury

Prism does not write text. It returns a probability for every option of every question, so the regret percentage on screen is the model's own number, not a figure an LLM made up in a sentence. The ruling is then decided by plain arithmetic in [`src/lib/court/verdict.ts`](src/lib/court/verdict.ts). Sarvam 105B only explains the ruling. It is told the ruling and cannot change it.

### The rule book

You can play with these rules on the landing page. The controls there run the same `decide()` function a real case does.

| If the jury finds | The court rules |
| --- | --- |
| A real need (50% or more), fairly urgent, affordable | Buy it |
| Regret 30% or less, affordable 60% or more, not a duplicate | Buy it |
| Regret 85% or more | Skip it |
| Regret 70% or more, and it strains your money or duplicates something you own | Skip it |
| Anything else | Not today (agli tareekh) |

Cooling-off period: 24 hours under ₹1,000, 48 hours under ₹10,000, 7 days under ₹50,000, 30 days above that.

## Your Sarvam key

The app has no key of its own. The first time you speak, send a case or play a judge's voice, it asks for yours.

1. Create a key on [Indus](https://indus.sarvam.ai/key-management). It needs credits.
2. Paste it in the app. Sarvam checks it with one tiny request before it is saved.
3. Change or remove it at any time in Settings.

The key is kept in your browser's local storage. It is sent with each request to this app's server, which uses it to call Sarvam and does not store or log it. If a key runs out of credits in the middle of a trial, you can enter another one and carry on from the same point.

## Run it locally

You need Node.js 20.9 or newer and a Sarvam API key from [Indus](https://indus.sarvam.ai/key-management).

```bash
git clone https://github.com/manasdutta04/order-order.git
cd order-order
npm install
npm run dev
```

Open http://localhost:3000, paste your key when the app asks for it, and allow the microphone. There is nothing to configure.

Other commands: `npm run build` for a production build, `npm run lint` to lint.

## Project layout

```
src/
  app/
    page.tsx              Landing page
    trial, cases, savings, settings
    api/hear              Saaras v4: recording in, words out
    api/examine           Sarvam 105B: facts of the case and the next question
    api/verdict           Sarvam Prism, the rule book, then Sarvam 105B's judgment
    api/speak             Bulbul: words in, the judge's voice out
    api/key               Checks a visitor's Sarvam key
  components/             Trial room, verdict report, judge portraits, regret dial, composer, navigation
  hooks/                  Microphone recording
  lib/
    sarvam.ts             The Sarvam client, model IDs and error handling
    guard.ts              Rate limit and input validation
    court/                Judges, voices, prompts, jury, rule book, trial flow, local records, your key
```

## Privacy

There is no account and no database. Your cases, your savings total and the optional monthly income are stored only in your browser's local storage. What you say or type is sent to Sarvam AI to be transcribed, judged and spoken, and is not stored by this app's server. Your Sarvam key is handled the same way.

## A note on the numbers

The court is for fun and second thoughts. It is not financial advice. "If invested instead" assumes 12% a year for 10 years, which is an assumption, not a promise.

## Credits

Developed by [Manas](https://github.com/manasdutta04).

## Licence

[Apache 2.0](LICENSE)

## Deploy

Import the repository in [Vercel](https://vercel.com/new), and deploy. There are no environment variables to set, because every visitor brings their own Sarvam key.
