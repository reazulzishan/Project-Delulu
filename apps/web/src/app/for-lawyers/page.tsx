import type { Metadata } from "next";
import { UseCasesSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "For Advocates & Lawyers",
};

export default function ForLawyersPage() {
  return <UseCasesSubpage />;
}
