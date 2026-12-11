import type { Metadata } from "next";
import { ContactSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "Book a demo, or ask us something hard",
};

export default function Page() {
  return <ContactSubpage />;
}
