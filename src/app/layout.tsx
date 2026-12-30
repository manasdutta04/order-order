import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { KeyDialog } from "@/components/KeyDialog";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader, TabBar } from "@/components/SiteNav";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Order! Order! Put your cart on trial",
    template: "%s · Order! Order!",
  },
  description:
    "Say what you are about to buy, in your own language. A judge questions you, shows your odds of regret, and rules: buy it, wait, or skip it.",
  applicationName: "Order! Order!",
  authors: [{ name: "Manas", url: "https://github.com/manasdutta04" }],
  creator: "Manas",
};

export const viewport: Viewport = { themeColor: "#ffb800", viewportFit: "cover" };

/** Puts the saved judge's colours on the page before it is first painted. */
const WEAR_COLOURS = `try{document.documentElement.dataset.judge=JSON.parse(localStorage.getItem("order-order:v1")).judge||"mummy"}catch{}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fontVariables} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: WEAR_COLOURS }} />
      </head>
      <body className="flex min-h-dvh flex-col pt-16">
        {/* The nav reads the URL, which case pages only know at request time. */}
        <Suspense>
          <SiteHeader />
        </Suspense>
        {children}
        <KeyDialog />
        <Suspense>
          <SiteFooter />
          <TabBar />
        </Suspense>
      </body>
    </html>
  );
}
