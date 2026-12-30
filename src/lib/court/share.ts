/** Draws a verdict as a 1080 x 1080 image and shares or downloads it. */
import { CourtError } from "./errors";
import { JUDGES } from "./bench";
import { percent, rupees } from "./format";
import type { CourtRecord } from "./store";
import type { Ruling } from "./types";

const LOOK: Record<Ruling, { title: string; bg: string; fg: string }> = {
  buy: { title: "Buy it.", bg: "#0b7a4b", fg: "#ffffff" },
  wait: { title: "Not today.", bg: "#ffb800", fg: "#3a0a22" },
  skip: { title: "Skip it.", bg: "#c92a1a", fg: "#ffffff" },
};

const SIZE = 1080;
const PAD = 84;

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= width || !line) line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] += "…";
  return kept;
}

export async function shareVerdict(record: CourtRecord): Promise<void> {
  const { facts, jury, verdict, judge } = record;
  const look = LOOK[verdict.ruling];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new CourtError("no_image", "This browser cannot draw the image.");

  const family = getComputedStyle(document.body).fontFamily;
  const font = (weight: number, px: number) => (ctx.font = `${weight} ${px}px ${family}`);
  await document.fonts.ready;

  ctx.fillStyle = look.bg;
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.fillStyle = look.fg;
  ctx.textBaseline = "alphabetic";

  font(700, 40);
  ctx.fillText("Order! Order!", PAD, PAD + 34);

  font(600, 52);
  const item = facts.item.charAt(0).toUpperCase() + facts.item.slice(1);
  const lines = wrap(ctx, facts.price === null ? item : `${item}, ${rupees(facts.price)}`, SIZE - PAD * 2, 2);
  lines.forEach((l, i) => ctx.fillText(l, PAD, 290 + i * 62));

  font(800, 200);
  ctx.fillText(look.title, PAD - 8, 580);

  font(800, 150);
  const odds = percent(jury.regret);
  ctx.fillText(odds, PAD - 4, 860);
  const oddsWidth = ctx.measureText(odds).width;
  font(600, 42);
  ctx.fillText("chance of regret", PAD + oddsWidth + 28, 806);
  ctx.fillText("within 30 days", PAD + oddsWidth + 28, 858);

  font(600, 34);
  ctx.fillText(`Ruling by ${JUDGES[judge].title}`, PAD, SIZE - PAD);

  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  if (!blob) throw new CourtError("no_image", "This browser cannot save the image.");
  const file = new File([blob], "my-verdict.png", { type: "image/png" });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      // Sharing failed for another reason: fall through to a download.
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
