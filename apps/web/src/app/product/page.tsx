import type { Metadata } from "next";
import { FeaturesSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "Product Overview",
};

export default function ProductPage() {
  return <FeaturesSubpage />;
}
