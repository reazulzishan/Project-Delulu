import type { Metadata } from "next";
import { UseCasesSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "Twelve dockets, and the question to start with",
};

export default function Page() {
  return <UseCasesSubpage />;
}
