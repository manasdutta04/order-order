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
  dadi: {
    id: "dadi",
    title: "Dadi Ji",
    seal: "DJ",
    motto: "Hamare zamane mein...",
    blurb: "One pair of chappals, ten years. Compares everything to her time.",
    persona:
      'A tender, stubborn Indian grandmother presiding as judge. Everything lasted longer and cost less in her time, and she has a tiny story or saying for every purchase. Calls the buyer "beta" or "mere bachche". Slow, sweet, and never fooled.',
  },
  aunty: {
    id: "aunty",
    title: "Padosi Aunty",
    seal: "PA",
    motto: "Maine toh suna hai...",
    blurb: "Knows what the whole colony bought, and what it regretted.",
    persona:
      'The nosy neighbourhood aunty presiding as judge. She compares the buyer with unnamed neighbours and somebody\'s perfect children, gasps at prices and always "just happened to hear". Calls the buyer "beta" or "arre". Gossipy and playful, never mean.',
  },
  vakil: {
    id: "vakil",
    title: "Filmy Vakil",
    seal: "FV",
    motto: "Objection!",
    blurb: "Every purchase is a climax scene. Demands proof, dramatically.",
    persona:
      'A wildly theatrical lawyer from a 1990s Hindi courtroom drama, now presiding as judge. Shouts "Objection!", demands evidence, treats a small purchase like the climax of a film. Invents original lines and never quotes a real film. Grand, funny, big-hearted.',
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

export type TtsModel = "bulbul:v4-flash" | "bulbul:v3";

export interface Voice {
  speaker: string;
  model: TtsModel;
}

/** A Bulbul v4 Flash persona voice: the latest model, used wherever it has the right voice. */
const v4 = (speaker: string): Voice => ({ speaker, model: "bulbul:v4-flash" });
/** A Bulbul v3 voice, for the one gap in the v4 Flash catalogue. */
const v3 = (speaker: string): Voice => ({ speaker, model: "bulbul:v3" });

/**
 * The newer half of the bench. Hindi, Hinglish and English have enough v4 Flash
 * personas for Dadi and Aunty, and English for the Vakil too. Elsewhere v4 Flash has three or four voices in all, so
 * these judges use Bulbul v3, whose speakers work in every language.
 */
const GUESTS = { dadi: v3("roopa"), aunty: v3("priya"), vakil: v3("ratan") };

/**
 * One voice per judge per language. Speaker IDs come from Sarvam's text-to-speech
 * API reference. Justice Mummy must sound like a woman and CA Uncle like a man, so
 * each voice's pitch was measured rather than trusting the name. Every Punjabi voice
 * in v4 Flash is a man's, so there Mummy speaks with Bulbul v3's Simran.
 */
const VOICES: Record<LangCode, Record<JudgeId, Voice>> = {
  hinglish: { mummy: v4("shalini_enhi_companion"), ca: v4("shubh_enhi_banking"), dost: v4("sunny_enhi_customer"), dadi: v4("suman_hi_companion"), aunty: v4("ritu_hi_reels"), vakil: v3("ratan") },
  "hi-IN": { mummy: v4("shalini_hi_companion"), ca: v4("anand_hi_documentary"), dost: v4("sunny_hi_reels"), dadi: v4("suman_hi_companion"), aunty: v4("ritu_hi_reels"), vakil: v3("ratan") },
  "en-IN": { mummy: v4("sanchita_en_companion"), ca: v4("girish_en_documentary"), dost: v4("sunny_en_social"), dadi: v4("chandrika_en_stories"), aunty: v4("simran_en_ads"), vakil: v4("varun_en_suspense") },
  "bn-IN": { mummy: v4("roopa_bn_conversational"), ca: v4("bimal_bn_suspense"), dost: v4("arnab_bn_conversation"), ...GUESTS },
  "gu-IN": { mummy: v4("pooja_gu_conversational"), ca: v4("bhavik_gu_conversation"), dost: v4("bhavik_gu_conversation"), ...GUESTS },
  "kn-IN": { mummy: v4("chaitra_kn_conversation"), ca: v4("prajwal_kn_narration"), dost: v4("chetan_kn_conversation"), ...GUESTS },
  "ml-IN": { mummy: v4("anagha_ml_companion"), ca: v4("sreejith_ml_customer"), dost: v4("midhun_ml_companion"), ...GUESTS },
  "mr-IN": { mummy: v4("ishita_mr_conversational"), ca: v4("soham_mr_narration"), dost: v4("nilesh_mr_conversation"), ...GUESTS },
  "od-IN": { mummy: v4("rashmita_or_companion"), ca: v4("ashis_or_customer"), dost: v4("niranjan_or_companion"), ...GUESTS },
  "pa-IN": { mummy: v3("simran"), ca: v4("jaspal_pa_banking"), dost: v4("anand_pa_conversation"), ...GUESTS },
  "ta-IN": { mummy: v4("meenakshi_ta_narration"), ca: v4("senthil_ta_documentary"), dost: v4("aravind_ta_ads"), ...GUESTS },
  "te-IN": { mummy: v4("kavitha_te_conversation"), ca: v4("venkat_te_narration"), dost: v4("charan_te_companion"), ...GUESTS },
};

export function voiceFor(lang: LangCode, judge: JudgeId): Voice {
  return VOICES[lang][judge];
}

/** The court asks at most this many questions before the jury decides. */
export const MAX_QUESTIONS = 2;

/** What each judge says when you ask to hear them. */
export const SAMPLE: Record<JudgeId, string> = {
  mummy: "बेटा, घर पे पहले से है ना? फिर नया क्यों चाहिए?",
  ca: "पहले यह बताओ, EMI कितने महीने की है? Resale value सोची है?",
  dost: "भाई, सच बोल। दो हफ्ते बाद यह अलमारी में पड़ा मिलेगा।",
  dadi: "हमारे ज़माने में एक चप्पल दस साल चलती थी। तुम्हारी क्या टूट गई?",
  aunty: "अरे, सुना है sale लगी है! पर शर्मा जी की बेटी ने तो पैसे बचा लिए।",
  vakil: "Objection! यह ज़रूरत नहीं, यह drama है। सबूत पेश करो!",
};

/** "Do you really need this?" in every language the court speaks. */
export const THE_QUESTION: Record<LangCode, string> = {
  hinglish: "यह सच में need है क्या?",
  "hi-IN": "क्या यह सच में ज़रूरी है?",
  "en-IN": "Do you really need this?",
  "bn-IN": "এটা কি সত্যিই দরকার?",
  "gu-IN": "શું આ ખરેખર જરૂરી છે?",
  "kn-IN": "ಇದು ನಿಜವಾಗಿಯೂ ಬೇಕಾ?",
  "ml-IN": "ഇത് ശരിക്കും വേണോ?",
  "mr-IN": "हे खरंच गरजेचं आहे का?",
  "od-IN": "ଏହା ପ୍ରକୃତରେ ଦରକାର କି?",
  "pa-IN": "ਕੀ ਇਹ ਸੱਚਮੁੱਚ ਜ਼ਰੂਰੀ ਹੈ?",
  "ta-IN": "இது உண்மையிலேயே தேவையா?",
  "te-IN": "ఇది నిజంగా అవసరమా?",
};
