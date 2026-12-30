/** POST /api/hear: the buyer's recording in, their words out. Saaras v4 speech to text. */
import { LANGUAGES } from "@/lib/court/bench";
import { asLang, guard } from "@/lib/guard";
import { CourtError, errorResponse, MODELS, sarvamFor } from "@/lib/sarvam";

export const maxDuration = 30;

/** Saaras' REST endpoint takes clips up to 30 seconds. The recorder stops at 25. */
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;

function extensionFor(mime: string): string {
  if (mime.includes("mp4") || mime.includes("m4a") || mime.includes("aac")) return "m4a";
  if (mime.includes("ogg")) return "ogg";
  if (mime.includes("wav")) return "wav";
  if (mime.includes("mpeg")) return "mp3";
  return "webm";
}

export async function POST(req: Request) {
  try {
    guard(req, "hear");
    const client = sarvamFor(req);

    const form = await req.formData();
    const audio = form.get("audio");
    const lang = asLang(form.get("lang"));

    if (!(audio instanceof File) || audio.size === 0) {
      throw new CourtError("no_audio", "The court heard nothing. Please record again.", 400);
    }
    if (audio.size > MAX_AUDIO_BYTES) {
      throw new CourtError("too_long", "That was too long. Keep it under 25 seconds.", 413);
    }

    // Browsers label recordings like "audio/webm;codecs=opus". Send the bare type.
    const mime = audio.type.split(";")[0].trim() || "audio/webm";
    const file = new File([await audio.arrayBuffer()], `statement.${extensionFor(mime)}`, { type: mime });

    const res = await client.speechToText.transcribe({
      file,
      model: MODELS.hear,
      // codemix keeps English words in Latin script and Indian-language words
      // in their own script, which is how people actually talk about shopping.
      mode: "codemix",
      language_code: LANGUAGES[lang].stt,
    });

    const transcript = res.transcript?.trim() ?? "";
    if (!transcript) {
      throw new CourtError("no_speech", "The court could not make out any words. Speak up and try again.", 422);
    }

    return Response.json({ transcript, language: res.language_code ?? null });
  } catch (e) {
    return errorResponse(e);
  }
}
