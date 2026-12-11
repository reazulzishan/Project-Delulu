import type { Metadata } from "next";
import { AboutSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "Why we are building this in Dhaka",
};

export default function Page() {
  return <AboutSubpage />;
}
