import type { Metadata } from "next";
import { ContactSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "Contact & Book a Demo",
};

export default function ContactPage() {
  return <ContactSubpage />;
}
