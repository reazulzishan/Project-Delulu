import type { Metadata } from "next";
import { ForLawFirmsSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "The economics of a junior's afternoon",
};

export default function Page() {
  return <ForLawFirmsSubpage />;
}
