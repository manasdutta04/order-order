import type { Metadata } from "next";
import { TrialRoom } from "@/components/TrialRoom";

export const metadata: Metadata = { title: "Trial" };

export default function TrialPage() {
  return <TrialRoom />;
}
