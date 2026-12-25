import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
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
};

export const viewport: Viewport = { themeColor: "#ffb800", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-dvh flex-col pt-16">
        {/* The nav reads the URL, which case pages only know at request time. */}
        <Suspense>
          <SiteHeader />
        </Suspense>
        {children}
        <Suspense>
          <TabBar />
        </Suspense>
      </body>
    </html>
  );
}
