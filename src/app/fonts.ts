/**
 * Anek, by Ek Type: one family drawn for Latin and nine Indian scripts, so a
 * judgment in Tamil carries the same weight as one in English. Only Latin is
 * preloaded. The browser fetches another script when the page first needs it.
 */
import {
  Anek_Bangla,
  Anek_Devanagari,
  Anek_Gujarati,
  Anek_Gurmukhi,
  Anek_Kannada,
  Anek_Latin,
  Anek_Malayalam,
  Anek_Odia,
  Anek_Tamil,
  Anek_Telugu,
} from "next/font/google";

const latin = Anek_Latin({ variable: "--anek-latin", subsets: ["latin", "latin-ext"], axes: ["wdth"] });
const deva = Anek_Devanagari({ variable: "--anek-deva", subsets: ["devanagari"], preload: false, adjustFontFallback: false });
const beng = Anek_Bangla({ variable: "--anek-beng", subsets: ["bengali"], preload: false, adjustFontFallback: false });
const gujr = Anek_Gujarati({ variable: "--anek-gujr", subsets: ["gujarati"], preload: false, adjustFontFallback: false });
const guru = Anek_Gurmukhi({ variable: "--anek-guru", subsets: ["gurmukhi"], preload: false, adjustFontFallback: false });
const knda = Anek_Kannada({ variable: "--anek-knda", subsets: ["kannada"], preload: false, adjustFontFallback: false });
const mlym = Anek_Malayalam({ variable: "--anek-mlym", subsets: ["malayalam"], preload: false, adjustFontFallback: false });
const orya = Anek_Odia({ variable: "--anek-orya", subsets: ["oriya"], preload: false, adjustFontFallback: false });
const taml = Anek_Tamil({ variable: "--anek-taml", subsets: ["tamil"], preload: false, adjustFontFallback: false });
const telu = Anek_Telugu({ variable: "--anek-telu", subsets: ["telugu"], preload: false, adjustFontFallback: false });

export const fontVariables = [latin, deva, beng, gujr, guru, knda, mlym, orya, taml, telu]
  .map((font) => font.variable)
  .join(" ");
