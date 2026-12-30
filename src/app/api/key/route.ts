/**
 * POST /api/key: does the visitor's Sarvam key work, and does it have credits?
 * Asks Sarvam to name the language of one word, the smallest paid request there is.
 */
import { guard } from "@/lib/guard";
import { errorResponse, sarvamFor } from "@/lib/sarvam";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    guard(req, "key");
    await sarvamFor(req).text.identifyLanguage({ input: "namaste" });
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
