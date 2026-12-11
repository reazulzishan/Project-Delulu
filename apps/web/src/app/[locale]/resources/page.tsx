import type { Metadata } from "next";
import { ResourcesSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "Templates and notes on Bangladeshi practice",
};

export default function Page() {
  return <ResourcesSubpage />;
}
