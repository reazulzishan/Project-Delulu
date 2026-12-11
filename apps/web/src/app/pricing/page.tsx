import type { Metadata } from "next";
import { PricingSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "Pricing",
};

export default function PricingPage() {
  return <PricingSubpage />;
}
