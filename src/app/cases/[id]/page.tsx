import type { Metadata } from "next";
import { Suspense } from "react";
import { CaseReport } from "@/components/CaseReport";

export const metadata: Metadata = { title: "Verdict" };

export default function CasePage() {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <CaseReport />
    </Suspense>
  );
}
