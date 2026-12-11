import type { Metadata } from "next";
import { DemoSubpage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "This is what it looks like",
};

export default function Page() {
  return <DemoSubpage />;
}
