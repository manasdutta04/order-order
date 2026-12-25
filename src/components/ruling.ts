import type { Ruling } from "@/lib/court/types";

export const RULING: Record<Ruling, { title: string; band: string; dot: string; hex: string }> = {
  buy: { title: "Buy it.", band: "bg-buy text-white on-dark", dot: "bg-buy", hex: "#0b7a4b" },
  wait: { title: "Not today.", band: "bg-wait text-ink", dot: "bg-wait", hex: "#ffb800" },
  skip: { title: "Skip it.", band: "bg-skip text-white on-dark", dot: "bg-skip", hex: "#c92a1a" },
};
