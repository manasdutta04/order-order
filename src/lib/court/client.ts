/**
 * The way in to the court for the pages. The Sarvam SDK is fetched on first use,
 * so it does not slow down the first page load.
 */
import { CourtError } from "./errors";

type Clerk = typeof import("./clerk");

async function ask<T>(job: (clerk: Clerk) => Promise<T>): Promise<T> {
  let clerk: Clerk;
  try {
    clerk = await import("./clerk");
  } catch {
    throw new CourtError("offline", "The court could not load. Check your connection and try again.");
  }
  try {
    return await job(clerk);
  } catch (e) {
    throw clerk.toCourtError(e);
  }
}

/** Throws unless Sarvam accepts the key and it has credits. */
export const checkKey: Clerk["checkKey"] = (key) => ask((c) => c.checkKey(key));
export const hear: Clerk["hear"] = (recording, lang) => ask((c) => c.hear(recording, lang));
export const examine: Clerk["examine"] = (hearing) => ask((c) => c.examine(hearing));
export const deliver: Clerk["deliver"] = (hearing) => ask((c) => c.deliver(hearing));
export const speak: Clerk["speak"] = (line, lang, judge) => ask((c) => c.speak(line, lang, judge));
