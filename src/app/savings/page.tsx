import type { Metadata } from "next";
import { SavingsView } from "@/components/SavingsView";

export const metadata: Metadata = { title: "Savings" };

export default function SavingsPage() {
  return <SavingsView />;
}
