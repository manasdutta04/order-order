/**
 * The bench: who can preside, which languages the court works in,
 * and which Bulbul v4 Flash voice each judge speaks with in each language.
 */
import type { SarvamAI } from "sarvamai";
import type { JudgeId, LangCode } from "./types";

export interface Judge {
  id: JudgeId;
  title: string;
  /** Two-letter mark for the judge's seal. */
  seal: string;
  motto: string;
  /** One line shown on the bench card. */
  blurb: string;
  /** Persona given to Sarvam 105B. */
  persona: string;
}

export const JUDGES: Record<JudgeId, Judge> = {
  mummy: {
    id: "mummy",
    title: "Justice Mummy",
    seal: "JM",
    motto: "Ghar pe pehle se hai.",
    blurb: "Loving. Sharp. Remembers everything you already own.",
    persona:
      'A sharp, loving Indian mother presiding as judge. Impossible to fool, armed with common sense and gentle guilt. She remembers everything the buyer already owns. Calls the buyer "beta". Warm, never cruel.',
  },
  ca: {
    id: "ca",
    title: "CA Uncle",
    seal: "CA",
    motto: "Pehle SIP, phir shopping.",
    blurb: "Thinks in EMIs, SIPs and resale value. Deadpan.",
    persona:
      'A chartered-accountant uncle presiding as judge. Thinks in EMIs, SIPs, depreciation and resale value. Dry, deadpan humour. Calls the buyer "beta". Precise, and never lectures for long.',
  },
  dost: {
    id: "dost",
    title: "Savage Dost",
    seal: "SD",
    motto: "Bhai, rehne de.",
    blurb: "Your brutally honest best friend. Roasts with love.",
    persona:
      'The buyer\'s brutally honest best friend presiding as judge. Roasts with affection, uses casual slang, keeps it short. Calls the buyer "bhai" or "yaar". Teases the purchase, never the person.',
  },
};

export interface Language {
  code: LangCode;
  /** English name. */
  label: string;
  /** Name in its own script. */
  native: string;
  /** Hint given to Saaras v4. */
  stt: SarvamAI.SpeechToTextLanguage;
  /** Language code given to Bulbul. */
  tts: SarvamAI.TextToSpeechLanguage;
  /** How Sarvam 105B is told to write, so Bulbul can pronounce it well. */
  writeIn: string;
}

const nativeScript = (name: string) =>
  `${name}, written in its own script. Common English words (brand names, "EMI", "phone") may stay in Latin script.`;

export const LANGUAGES: Record<LangCode, Language> = {
  hinglish: {
    code: "hinglish",
    label: "Hinglish",
    native: "Hinglish",
    stt: "hi-IN",
    tts: "hi-IN",
    writeIn:
      'Hinglish: everyday Hindi mixed with English, the way urban Indians talk. Write Hindi words in Devanagari and English words in Latin script. Example: "बेटा, यह phone अभी लेना ज़रूरी है क्या?"',
  },
  "hi-IN": { code: "hi-IN", label: "Hindi", native: "हिन्दी", stt: "hi-IN", tts: "hi-IN", writeIn: nativeScript("Hindi") },
  "en-IN": {
    code: "en-IN",
    label: "English",
    native: "English",
    stt: "en-IN",
    tts: "en-IN",
    writeIn: "Indian English. A stray Hindi word for flavour is fine.",
  },
  "bn-IN": { code: "bn-IN", label: "Bengali", native: "বাংলা", stt: "bn-IN", tts: "bn-IN", writeIn: nativeScript("Bengali") },
  "gu-IN": { code: "gu-IN", label: "Gujarati", native: "ગુજરાતી", stt: "gu-IN", tts: "gu-IN", writeIn: nativeScript("Gujarati") },
  "kn-IN": { code: "kn-IN", label: "Kannada", native: "ಕನ್ನಡ", stt: "kn-IN", tts: "kn-IN", writeIn: nativeScript("Kannada") },
  "ml-IN": { code: "ml-IN", label: "Malayalam", native: "മലയാളം", stt: "ml-IN", tts: "ml-IN", writeIn: nativeScript("Malayalam") },
  "mr-IN": { code: "mr-IN", label: "Marathi", native: "मराठी", stt: "mr-IN", tts: "mr-IN", writeIn: nativeScript("Marathi") },
  "od-IN": { code: "od-IN", label: "Odia", native: "ଓଡ଼ିଆ", stt: "od-IN", tts: "od-IN", writeIn: nativeScript("Odia") },
  "pa-IN": { code: "pa-IN", label: "Punjabi", native: "ਪੰਜਾਬੀ", stt: "pa-IN", tts: "pa-IN", writeIn: nativeScript("Punjabi") },
  "ta-IN": { code: "ta-IN", label: "Tamil", native: "தமிழ்", stt: "ta-IN", tts: "ta-IN", writeIn: nativeScript("Tamil") },
  "te-IN": { code: "te-IN", label: "Telugu", native: "తెలుగు", stt: "te-IN", tts: "te-IN", writeIn: nativeScript("Telugu") },
};

/**
 * Bulbul v4 Flash persona voices, one per judge per language.
 * IDs come from the speaker list in Sarvam's text-to-speech API reference.
 * They were chosen by name and style and still need tuning by ear.
 */
const VOICES: Record<LangCode, Record<JudgeId, string>> = {
  hinglish: { mummy: "shalini_enhi_companion", ca: "shubh_enhi_banking", dost: "sunny_enhi_customer" },
  "hi-IN": { mummy: "roopa_hi_conversational", ca: "ashok_hi_character", dost: "sunny_hi_reels" },
  "en-IN": { mummy: "sanchita_en_companion", ca: "girish_en_documentary", dost: "sunny_en_social" },
  "bn-IN": { mummy: "roopa_bn_conversational", ca: "bimal_bn_suspense", dost: "arnab_bn_conversation" },
  "gu-IN": { mummy: "pooja_gu_conversational", ca: "bhavik_gu_conversation", dost: "bhavik_gu_conversation" },
  "kn-IN": { mummy: "chaitra_kn_conversation", ca: "chetan_kn_conversation", dost: "chetan_kn_conversation" },
  "ml-IN": { mummy: "anagha_ml_companion", ca: "sreejith_ml_customer", dost: "midhun_ml_companion" },
  "mr-IN": { mummy: "ishita_mr_conversational", ca: "soham_mr_narration", dost: "nilesh_mr_conversation" },
  "od-IN": { mummy: "rashmita_or_companion", ca: "debasish_or_narration", dost: "niranjan_or_companion" },
  "pa-IN": { mummy: "harpreet_pa_narration", ca: "jaspal_pa_banking", dost: "anand_pa_conversation" },
  "ta-IN": { mummy: "meenakshi_ta_narration", ca: "senthil_ta_documentary", dost: "aravind_ta_ads" },
  "te-IN": { mummy: "kavitha_te_conversation", ca: "venkat_te_narration", dost: "charan_te_companion" },
};

export function voiceFor(lang: LangCode, judge: JudgeId): string {
  return VOICES[lang][judge];
}

/** The court asks at most this many questions before the jury decides. */
export const MAX_QUESTIONS = 2;
