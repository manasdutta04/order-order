import type { Metadata, Viewport } from "next";
import { Martel, Rozha_One, Special_Elite } from "next/font/google";
import "./globals.css";

/** Display face: a heavy Indian didone that covers Latin and Devanagari. */
const rozha = Rozha_One({
  variable: "--font-rozha",
  weight: "400",
  subsets: ["latin", "devanagari"],
});

/** Typewriter face for court labels and case numbers. */
const elite = Special_Elite({
  variable: "--font-elite",
  weight: "400",
  subsets: ["latin"],
});

/** Reading face for statements and judgments, in Latin and Devanagari. */
const martel = Martel({
  variable: "--font-martel",
  weight: ["400", "700", "900"],
  subsets: ["latin", "devanagari"],
});

export const metadata: Metadata = {
  title: "Order! Order! Before you order, your cart goes on trial",
  description:
    "Tell the court what you are about to buy, in your own language. A desi judge cross-examines you, a jury gives your regret odds, and you get a verdict: buy, skip, or agli tareekh.",
  applicationName: "Order! Order!",
};

export const viewport: Viewport = {
  themeColor: "#26120b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${rozha.variable} ${elite.variable} ${martel.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
