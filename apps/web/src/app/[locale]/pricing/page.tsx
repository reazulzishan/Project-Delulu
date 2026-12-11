import type { Metadata } from "next";
import { PricingSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "In taka, per seat, with a pilot first",
};

export default function Page() {
  return <PricingSubpage />;
}
