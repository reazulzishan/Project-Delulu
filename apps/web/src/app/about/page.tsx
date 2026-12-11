import type { Metadata } from "next";
import { AboutSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "About Nothighor",
};

export default function AboutPage() {
  return <AboutSubpage />;
}
