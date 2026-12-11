import type { Metadata } from "next";
import { FeaturesSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "Platform Modules",
};

export default function Page() {
  return <FeaturesSubpage />;
}
