import type { Metadata } from "next";
import { CasesList } from "@/components/CasesList";

export const metadata: Metadata = { title: "Cases" };

export default function CasesPage() {
  return <CasesList />;
}
