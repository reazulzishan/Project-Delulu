import type { Metadata } from "next";
import { InteractiveDashboardPreviewPage } from "@/components/reference/ReferenceSubpages";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function Page() {
  return <InteractiveDashboardPreviewPage />;
}
