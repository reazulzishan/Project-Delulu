import type { Metadata } from "next";
import { DemoSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "Bangla Legal Document Intelligence (BLDI)",
};

export default function AiDocumentIntelligencePage() {
  return <DemoSubpage />;
}
