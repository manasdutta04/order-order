/** POST /api/speak: the judge's words in, the judge's voice out. Bulbul text to speech. */
import type { SarvamAI } from "sarvamai";
import { LANGUAGES, voiceFor } from "@/lib/court/bench";
import { asJudge, asLang, asText, guard, readJson } from "@/lib/guard";
import { CourtError, errorResponse, sarvamFor } from "@/lib/sarvam";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    guard(req, "speak");
    const client = sarvamFor(req);

    const body = await readJson(req);
    const lang = asLang(body.lang);
    const judge = asJudge(body.judge);
    const text = asText(body.text, "something for the judge to say", 900);

    const voice = voiceFor(lang, judge);
    const res = await client.textToSpeech.convert({
      text,
      language_code: LANGUAGES[lang].tts,
      model: voice.model,
      // The SDK's speaker type lags behind the newest voices, so the ID is cast.
      speaker: voice.speaker as SarvamAI.TextToSpeechSpeaker,
      output_audio_codec: "mp3",
      enable_preprocessing: true,
    });

    const audio = res.audios[0];
    if (!audio) throw new CourtError("no_voice", "The judge lost their voice. Please try again.", 502);

    return new Response(Buffer.from(audio, "base64"), {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
